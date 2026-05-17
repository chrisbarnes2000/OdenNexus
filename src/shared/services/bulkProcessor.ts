
import pLimit from 'p-limit';
import { ProjectData, DocumentData, PendingImport } from '../types';
import { SmartImportResult } from './geminiService';
import { ODENAI } from './ai/ODENAI';
import { applySmartImport } from './projectActions';
import { parseMARCXML, parseCSV, parseJSON, ParsedRecord } from '../utils/parsers';
import { executeTransaction } from '../lib/transactionUtils';

export interface ProcessingStatus {
  total: number;
  completed: number;
  failed: number;
  skipped: number;
  currentFile?: string;
}

const generateHash = async (text: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const bulkProcessFiles = async (
  project: ProjectData,
  files: { name: string, data: string, mimeType: string, blob?: Blob | File }[],
  onProgress: (status: ProcessingStatus) => void,
  onResult: (pending: PendingImport) => void,
  updateProject: (update: (prev: ProjectData) => ProjectData) => void,
  signal?: AbortSignal
) => {
  const isDiagnostics = project.settings.diagnosticsEnabled;
  if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Starting bulk processing for ${files.length} files.`);

  const limit = pLimit(project.settings.bulkUploadConcurrency || 3);
  const hashes = new Set(project.settings.processedHashes || []);
  
  let completed = 0;
  let failed = 0;
  let skipped = 0;

  const records: { record: ParsedRecord, fileName: string, blob?: Blob | File, mimeType: string }[] = [];

  // 1. Initial Parsing
  for (const file of files) {
    if (signal?.aborted) {
      if (isDiagnostics) console.log("[NEXUS DIAGNOSTIC] Bulk processing aborted during parsing.");
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    let fileRecords: ParsedRecord[] = [];
    
    try {
      if (ext === 'xml' || ext === 'mrc' || ext === 'marc') {
         fileRecords = parseMARCXML(file.data);
      } else if (ext === 'csv') {
         fileRecords = parseCSV(file.data);
      } else if (ext === 'json') {
         fileRecords = parseJSON(file.data);
      } else {
         fileRecords = [{
           title: file.name,
           description: file.data,
           raw: file.data
         }];
      }
    } catch (parseError) {
      if (isDiagnostics) console.error(`[NEXUS DIAGNOSTIC] Parse failed for ${file.name}`, parseError);
      failed++;
      continue;
    }
    
    fileRecords.forEach(r => records.push({ record: r, fileName: file.name, blob: file.blob, mimeType: file.mimeType }));
  }

  if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Parsed ${records.length} total records.`);
  onProgress({ total: records.length, completed: 0, failed, skipped: 0 });

  // 2. Processing with Gemini
  const tasks = records.map((item, index) => limit(async () => {
    if (signal?.aborted) return;

    const contentToHash = `${item.record.title}|${item.record.description}`;
    const hash = await generateHash(contentToHash);

    if (hashes.has(hash)) {
      skipped++;
      onProgress({ total: records.length, completed, failed, skipped, currentFile: item.record.title });
      return;
    }

    try {
      onProgress({ total: records.length, completed, failed, skipped, currentFile: item.record.title });
      
      const ai = new ODENAI(project, updateProject);

      const timeoutPromise = new Promise<never>((_, reject) => {
        const timer = setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), 180000); // 3 minutes
        if (signal) {
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('AbortError'));
          }, { once: true });
        }
      });

      const result = await Promise.race([
        ai.extraction.extractEntitiesFromText(
          item.record.description || item.record.title,
          project.settings.aiExtractionLimit,
          signal
        ),
        timeoutPromise
      ]) as SmartImportResult;

      if (signal?.aborted) return;

      const pending: PendingImport = {
        id: crypto.randomUUID(),
        title: item.record.title,
        result,
        text: item.record.description || item.record.title,
        file: {
          name: item.fileName,
          mimeType: item.mimeType,
          data: item.record.raw || '',
          blob: item.blob
        },
        options: { targetType: 'doc' },
        status: 'pending'
      };

      onResult(pending);
      
      completed++;
      onProgress({ total: records.length, completed, failed, skipped, currentFile: `Processed: ${item.record.title}` });
    } catch (e) {
      if (isDiagnostics) console.error(`[NEXUS DIAGNOSTIC] Failure processing record "${item.record.title}":`, e);
      failed++;
    }
  }));

  await Promise.all(tasks);
};
