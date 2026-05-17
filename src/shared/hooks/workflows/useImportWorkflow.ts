import { useState, useRef } from 'react';
import { ProjectData, NodeData, NodeType, DocumentData, PendingImport } from '../../types';
import { FileData, extractTextFromFile } from '../../utils/fileHandlers';
import { bulkProcessFiles } from '../../services/bulkProcessor';
import { applySmartImport } from '../../services/projectActions';
import { ExtractionService } from '../../services/ai/ExtractionService';
import { executeTransaction } from '../../lib/transactionUtils';

interface ImportWorkflowProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
  setActiveTab: (tab: string) => void;
  extractionService: ExtractionService;
  onPostImport?: (context: string, nextProject: ProjectData) => void;
}

export function useImportWorkflow({
  project,
  setProject,
  setToast,
  setActiveTab,
  extractionService,
  onPostImport
}: ImportWorkflowProps) {
  const IGNORED_FILES = ['.ds_store', 'thumbs.db', 'desktop.ini', '.git', 'node_modules', '.svn', '.hg'];

  const [isImporting, setIsImporting] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFile, setImportFile] = useState<FileData | null>(null);
  const [importResult, setImportResult] = useState<any | null>(null);
  const [importOptions, setImportOptions] = useState<{ targetType: 'doc' | 'source' }>({ targetType: 'doc' });
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [isBulkMinimized, setIsBulkMinimized] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<{ total: number, completed: number, failed: number, skipped: number, currentFile?: string } | null>(null);
  const [isDraggingImport, setIsDraggingImport] = useState(false);
  const bulkAbortControllerRef = useRef<AbortController | null>(null);
  const generationRef = useRef<string | null>(null);

  const handleBulkImport = async (files: { name: string, data: string, mimeType: string, blob?: Blob | File }[]) => {
    setIsBulkProcessing(true);
    setIsBulkMinimized(false);
    setBulkStatus({ total: files.length, completed: 0, failed: 0, skipped: 0 });
    
    const controller = new AbortController();
    bulkAbortControllerRef.current = controller;
    
    try {
      await bulkProcessFiles(
        project,
        files,
        (status) => setBulkStatus(status),
        (pending) => {
          setProject(prev => ({
            ...prev,
            pendingImports: [...(prev.pendingImports || []), pending]
          }));
        },
        setProject,
        controller.signal
      );
      
      if (!controller.signal.aborted) {
        setToast({ message: 'Bulk processing completed. Records pending review.', type: 'success' });
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Bulk processing aborted');
      } else {
        console.error('Bulk import failed:', error);
        setToast({ message: 'Bulk processing encountered errors.', type: 'error' });
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsBulkProcessing(false);
        setBulkStatus(null);
      }
      bulkAbortControllerRef.current = null;
    }
  };

  const handleCancelBulk = () => {
    if (bulkAbortControllerRef.current) {
      bulkAbortControllerRef.current.abort();
      setIsBulkProcessing(false);
      setBulkStatus(null);
      setToast({ message: 'Bulk processing cancelled.', type: 'success' });
    }
  };

  const handleSmartImport = async (options?: { targetType: 'doc' | 'source', skipAI?: boolean }) => {
    if (!importText.trim() && !importFile) return;
    if (options) setImportOptions(options);
    
    if (options?.skipAI) {
      const mockResult = {
        title: importFile?.name || 'Manual Capture',
        context: 'Manual unprocessed record.',
        nodes: [],
        edges: [],
        urls: [],
        emails: [],
        fullTranscript: importText
      };
      
      setProject(prev => executeTransaction(
        prev,
        p => applySmartImport(prev, mockResult as any, importText, importFile, options),
        'manual',
        `Manual Import: ${mockResult.title}`
      ));
      
      setImportText('');
      setImportFile(null);
      setToast({ message: `${options.targetType === 'doc' ? 'Evidence Document' : 'Archive Source'} saved successfully.`, type: 'success' });
      return;
    }

    setIsImporting(true);
    const generationId = Date.now().toString();
    generationRef.current = generationId;

    try {
      const result = await extractionService.smartImport(importText || importFile?.data || '', options as any);

      if (generationRef.current !== generationId) return;
      
      // Instead of immediate review, we'll add it to pending imports
      const pending: PendingImport = {
        id: crypto.randomUUID(),
        title: importFile?.name || (importText ? importText.split('\n')[0].substring(0, 50) : '') || 'Imported Record',
        result,
        text: importText || '',
        file: importFile ? {
          name: importFile.name,
          mimeType: importFile.mimeType,
          data: importFile.data,
          blob: importFile.blob,
          size: importFile.size
        } : undefined,
        options: options || { targetType: 'doc' },
        status: 'pending'
      };

      setProject(prev => ({
        ...prev,
        pendingImports: [...(prev.pendingImports || []), pending]
      }));

      setImportText('');
      setImportFile(null);
      setToast({ message: 'Evaluation complete. Intelligence Capture ready for review in Audit Wizard.', type: 'success' });
      
    } catch (error) {
      if (generationRef.current !== generationId) return;

      console.error('Import failed:', error);
      let errorMessage = error instanceof Error ? error.message : 'Unknown evaluation error';
      if (errorMessage === 'REQUEST_TIMEOUT') {
        errorMessage = 'Import timed out (3m limit). The document might be too complex or too large.';
      }

      setToast({ message: `Import failed: ${errorMessage}`, type: 'error' });
    } finally {
      if (generationRef.current === generationId) {
        setIsImporting(false);
      }
    }
  };

  const applyPendingImport = (pendingId: string) => {
    setProject(prev => {
      const pending = prev.pendingImports?.find(p => p.id === pendingId);
      if (!pending) return prev;

      const nextProject = executeTransaction(
        prev,
        p => applySmartImport(p, pending.result, pending.text, pending.file || null, pending.options),
        'import',
        `Smart Import applied: ${pending.title}`
      );

      return {
        ...nextProject,
        pendingImports: nextProject.pendingImports?.map(p => p.id === pendingId ? { ...p, status: 'applied' } : p) || []
      };
    });
  };

  const dismissPendingImport = (pendingId: string) => {
    setProject(prev => ({
      ...prev,
      pendingImports: prev.pendingImports?.map(p => p.id === pendingId ? { ...p, status: 'dismissed' } : p) || []
    }));
  };

  const commitImport = () => {
    // This was for single import review. Now handled via applyPendingImport
  };

  const handleSimpleUpload = () => {
    if (!importText.trim() && !importFile) return;
    
    const newDocId = `doc-${Date.now()}`;
    const title = importFile?.name || (importText ? importText.split('\n')[0].substring(0, 50) : '') || 'Imported Document';
    
    const newDoc: DocumentData = {
      id: newDocId,
      title: title,
      category: 'Evidence',
      status: 'received',
      description: `Uploaded on ${new Date().toLocaleString()}`,
      originalContent: importText || undefined,
      date: new Date().toISOString().split('T')[0],
      url: '',
      nodeIds: [],
      fileName: importFile?.name,
      mimeType: importFile?.mimeType || 'text/plain',
      imageData: importFile?.data,
      size: importFile?.size || importText?.length
    };
    
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        documents: [...p.documents, newDoc]
      }),
      'manual',
      `Uploaded document: ${title}`
    ));
    
    setImportText('');
    setImportFile(null);
    setActiveTab('docs');
  };

  const handleVerifyBatch = async (nodes: NodeData[]) => {
    try {
      const result = await extractionService.verifyBatch(nodes);
      
      setProject(prev => executeTransaction(
        prev,
        p => {
          const updatedNodes = p.nodes.map(node => {
            const verified = result.nodes.find(r => r.label === node.label);
            if (verified) {
              return {
                ...node,
                label: verified.label,
                type: verified.type as NodeType,
                description: verified.description,
                confidence: verified.confidence as 'high' | 'medium' | 'low',
                placeholder: false
              };
            }
            return node;
          });
          return { ...p, nodes: updatedNodes };
        },
        'ai',
        `Batch Verification: Verified ${result.nodes.length} entities`
      ));

      setToast({ message: `Successfully verified ${result.nodes.length} entities.`, type: 'success' });
    } catch (error) {
      console.error('Verification failed:', error);
      setToast({ message: 'Batch verification failed. Check budget limits.', type: 'error' });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement> | File | FileList) => {
    let files: File[] = [];
    if (e instanceof File) files = [e];
    else if (e instanceof FileList) files = Array.from(e);
    else if (e && typeof e === 'object' && 'target' in e && e.target.files) files = Array.from(e.target.files);
    
    // Filter ignored files
    files = files.filter(file => {
      const name = file.name.toLowerCase();
      return !IGNORED_FILES.includes(name) && !name.startsWith('._');
    });

    if (files.length === 0) return;

    if (files.length > 1) {
      const fileDataPromises = files.map(file => new Promise<{ name: string, data: string, mimeType: string, blob: Blob | File, size: number }>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            name: file.name,
            data: (event.target?.result as string) || '',
            mimeType: file.type,
            blob: file,
            size: file.size
          });
        };
        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          reader.readAsDataURL(file);
        } else {
          reader.readAsText(file);
        }
      }));
      
      const fileDataResults = await Promise.all(fileDataPromises);
      handleBulkImport(fileDataResults);
      return;
    }

    const file = files[0];
    const extension = file.name.split('.').pop()?.toLowerCase();
    const isBulkFormat = ['mrc', 'marc', 'xml', 'csv', 'json'].includes(extension || '');

    if (isBulkFormat) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const data = event.target?.result as string || '';
        handleBulkImport([{ name: file.name, data, mimeType: file.type }]);
      };
      reader.readAsText(file);
      return;
    }

    await extractTextFromFile(
      file,
      (text) => {
        setImportText(text);
        setImportFile(null);
      },
      (fileData) => {
        setImportFile(fileData);
        setImportText('');
      },
      (error) => setToast({ message: error, type: 'error' })
    );
  };

  const handleCancelExtraction = () => {
    generationRef.current = null;
    setIsImporting(false);
    setToast({ message: 'AI Extraction cancelled by user.', type: 'success' });
  };

  return {
    isImporting,
    importText,
    setImportText,
    importFile,
    setImportFile,
    importResult,
    setImportResult,
    isBulkProcessing,
    isBulkMinimized,
    setIsBulkMinimized,
    bulkStatus,
    isDraggingImport,
    setIsDraggingImport,
    handleBulkImport,
    handleCancelBulk,
    handleSmartImport,
    commitImport,
    handleSimpleUpload,
    handleVerifyBatch,
    handleFileChange,
    handleCancelExtraction,
    applyPendingImport,
    dismissPendingImport
  };
}
