
import pLimit from 'p-limit';
import { ProjectData, DocumentData } from '../types';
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
  files: { name: string, data: string, mimeType: string }[],
  onProgress: (status: ProcessingStatus) => void,
  updateProject: (project: ProjectData) => void,
  signal?: AbortSignal
) => {
  const isDiagnostics = project.settings.diagnosticsEnabled;
  if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Starting bulk processing for ${files.length} files.`);

  const limit = pLimit(project.settings.bulkUploadConcurrency || 3);
  const hashes = new Set(project.settings.processedHashes || []);
  
  let completed = 0;
  let failed = 0;
  let skipped = 0;
  let currentProject = project;

  const records: { record: ParsedRecord, fileName: string }[] = [];

  // 1. Initial Parsing
  for (const file of files) {
    if (signal?.aborted) {
      if (isDiagnostics) console.log("[NEXUS DIAGNOSTIC] Bulk processing aborted during parsing.");
      return currentProject;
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
    
    fileRecords.forEach(r => records.push({ record: r, fileName: file.name }));
  }

  if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Parsed ${records.length} total records.`);
  onProgress({ total: records.length, completed: 0, failed, skipped: 0 });

  // 2. Processing with Gemini
  const tasks = records.map((item, index) => limit(async () => {
    if (signal?.aborted) {
      if (isDiagnostics && index === 0) console.log("[NEXUS DIAGNOSTIC] Bulk processing aborted during AI extraction.");
      return;
    }

    const contentToHash = `${item.record.title}|${item.record.description}`;
    const hash = await generateHash(contentToHash);

    if (hashes.has(hash)) {
      skipped++;
      if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Skipping already processed record: ${item.record.title}`);
      onProgress({ total: records.length, completed, failed, skipped, currentFile: item.record.title });
      return;
    }

    try {
      if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Beginning extraction for: ${item.record.title} (${index + 1}/${records.length})`);
      onProgress({ total: records.length, completed, failed, skipped, currentFile: item.record.title });
      
      const ai = new ODENAI(currentProject, (update) => {
        currentProject = update(currentProject);
        updateProject(currentProject);
      });

      // Implement a 3-minute timeout and AbortSignal support for individual record extraction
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
          currentProject.settings.aiExtractionLimit,
          signal
        ),
        timeoutPromise
      ]) as SmartImportResult;

      if (signal?.aborted) {
        if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Task aborted after AI call: ${item.record.title}`);
        return;
      }

      if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] AI response received for: ${item.record.title}. Summary length: ${result.context.length}`);
      
      // We must use the absolute latest version of currentProject to apply the new changes
      currentProject = executeTransaction(
        currentProject,
        proj => applySmartImport(
          proj,
          result,
          item.record.description || item.record.title,
          { name: item.record.title, mimeType: 'text/plain', data: '' }
        ),
        'import',
        `Bulk Import: Processed record "${item.record.title}"`
      );

      // Add hash to processed set
      hashes.add(hash);
      const updatedHashes = [...(currentProject.settings.processedHashes || []), hash];
      currentProject = {
        ...currentProject,
        settings: {
          ...currentProject.settings,
          processedHashes: updatedHashes
        }
      };
      
      completed++;
      if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Record successfully integrated into current session: ${item.record.title}. Progress: ${completed}/${records.length}`);
      
      // Update progress with a "Ready for next" state
      onProgress({ total: records.length, completed, failed, skipped, currentFile: `Integrated: ${item.record.title}` });
      updateProject(currentProject);
    } catch (e) {
      if (isDiagnostics) console.error(`[NEXUS DIAGNOSTIC] Critical failure processing record "${item.record.title}":`, e);
      failed++;
    } finally {
      if (isDiagnostics && !signal?.aborted) console.log(`[NEXUS DIAGNOSTIC] Task lifecycle ended for: ${item.record.title}`);
      onProgress({ total: records.length, completed, failed, skipped, currentFile: completed + failed + skipped < records.length ? 'Transitioning to next record...' : 'Finalizing batch...' });
    }
  }));

  await Promise.all(tasks);
  if (isDiagnostics) console.log(`[NEXUS DIAGNOSTIC] Bulk processing sequence finalized. Total: ${records.length}, Completed: ${completed}, Failed: ${failed}, Skipped: ${skipped}`);
  return currentProject;
};
