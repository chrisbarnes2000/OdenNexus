import React, { useState } from 'react';
import { 
  FileText, 
  Sparkles, 
  Plus, 
  X, 
  Search, 
  ChevronRight,
  Database,
  Link as LinkIcon,
  Archive,
  Terminal,
  Clock,
  Send,
  MessageSquare,
  Sparkles as AI,
  FileUp,
  Info,
  Loader2,
  Globe,
  Mail,
  Save,
  ChevronDown,
  Layout,
  Shield
} from 'lucide-react';
import { ProjectData, DocumentData, SourceData } from '../../../shared/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SmartCaptureProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  importText: string;
  setImportText: (text: string) => void;
  importFile: any;
  setImportFile: (file: any) => void;
  isImporting: boolean;
  onRunImport: (options?: { targetType: 'doc' | 'source', skipAI?: boolean }) => void;
  onBulkImport?: (files: { name: string, data: string, mimeType: string, blob?: Blob | File }[]) => Promise<void>;
  onSwitchToIntegrity?: () => void;
}

export default function SmartCapture({
  project,
  setProject,
  importText,
  setImportText,
  importFile,
  setImportFile,
  isImporting,
  onRunImport,
  onBulkImport,
  onSwitchToIntegrity
}: SmartCaptureProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [targetType, setTargetType] = useState<'doc' | 'source'>('doc');
  const [activeManualMode, setActiveManualMode] = useState<'none' | 'document' | 'source'>('none');
  const [captureMode, setCaptureMode] = useState<'integrated' | 'text'>('integrated');
  const isAIEnabled = project.settings.isAIEnabled;

  // Manual Document State
  const [newDoc, setNewDoc] = useState<Partial<DocumentData>>({
    title: '',
    category: 'Correspondence',
    status: 'received',
    institution: '',
    date: '',
    url: '',
    description: '',
    nodeIds: [],
    language: 'English',
    sensitivity: 'Unclassified',
    boxFolder: '',
    pageCount: 1
  });

  // Manual Source State
  const [newSource, setNewSource] = useState<Partial<SourceData>>({
    title: '',
    institution: '',
    date: new Date().toISOString().split('T')[0],
    rg: 'N/A',
    url: 'https://',
    notes: '',
    type: 'url',
    status: 'sent',
    sender: '',
    recipient: '',
    subject: '',
    provenance: 'Manual Discovery',
    reliability: 3,
    language: 'English',
    accessMethod: 'FOIA'
  });

  const handleAddManualDoc = () => {
    if (!newDoc.title) return;
    const docData: DocumentData = {
      id: crypto.randomUUID(),
      title: newDoc.title || 'Untitled Document',
      category: newDoc.category || 'Other',
      status: (newDoc.status as any) || 'received',
      institution: newDoc.institution || '',
      date: newDoc.date || '',
      url: newDoc.url || '',
      description: newDoc.description || '',
      nodeIds: newDoc.nodeIds || [],
      originalContent: '',
      transcript: '',
      summary: '',
      boxFolder: newDoc.boxFolder || '',
      pageCount: newDoc.pageCount || 1,
      language: newDoc.language || 'English',
      sensitivity: newDoc.sensitivity || 'Unclassified'
    };
    setProject({
      ...project,
      documents: [docData, ...project.documents]
    });
    setNewDoc({ title: '', category: 'Correspondence', status: 'received', pageCount: 1 });
    setActiveManualMode('none');
  };

  const handleAddManualSource = () => {
    if (!newSource.title) return;
    const source: SourceData = {
      id: crypto.randomUUID(),
      title: newSource.title || 'Untitled Source',
      institution: newSource.institution || 'Manual Entry',
      date: newSource.date || new Date().toISOString().split('T')[0],
      rg: newSource.rg || 'N/A',
      url: newSource.url || '',
      notes: newSource.notes || '',
      type: newSource.type || 'url',
      sender: newSource.sender || '',
      recipient: newSource.recipient || '',
      subject: newSource.subject || '',
      status: newSource.status,
      linkedNodeId: newSource.linkedNodeId,
      provenance: newSource.provenance || '',
      reliability: newSource.reliability || 3,
      language: newSource.language || 'English',
      accessMethod: newSource.accessMethod || ''
    };
    setProject({
      ...project,
      sources: [...project.sources, source]
    });
    setNewSource({ title: '', type: 'url', date: new Date().toISOString().split('T')[0], reliability: 3 });
    setActiveManualMode('none');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFiles = async (files: FileList | File[]) => {
    const IGNORED_FILES = ['.ds_store', 'thumbs.db', 'desktop.ini'];
    const fileList = Array.from(files).filter(file => {
      const name = file.name.toLowerCase();
      return !IGNORED_FILES.includes(name) && !name.startsWith('._');
    });
    
    if (fileList.length === 0) return;

    if (fileList.length > 1 && onBulkImport) {
      const fileDataPromises = fileList.map(file => new Promise<{ name: string, data: string, mimeType: string, blob: Blob | File }>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            name: file.name,
            data: (event.target?.result as string) || '',
            mimeType: file.type,
            blob: file
          });
        };
        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          reader.readAsDataURL(file);
        } else {
          reader.readAsText(file);
        }
      }));
      
      const results = await Promise.all(fileDataPromises);
      await onBulkImport(results);
      return;
    }

    // Single file logic
    const file = fileList[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      setImportFile({
        name: file.name,
        data: event.target?.result,
        mimeType: file.type,
        blob: file
      });
      setImportText('');
    };
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    const files = e.clipboardData.files;

    if (files.length > 0) {
      handleFiles(files);
    } else if (text) {
      setImportText(text);
      setImportFile(null);
      setCaptureMode('text');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {isAIEnabled ? (
          <div className="flex items-start justify-between bg-panel border border-border p-6 rounded-2xl shadow-sm">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-accent mb-1">
                 <Sparkles size={18} />
                 <h3 className="text-[16px] font-bold uppercase tracking-[2px]">Intelligent Capture</h3>
              </div>
              <p className="text-[12px] text-muted max-w-xl leading-relaxed">
                Upload documents or paste research notes. The Nexus Engine will extract entities, detect relationship patterns, and propose structural additions to your case map.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-1 opacity-50">
              <div className="text-[8px] uppercase tracking-widest font-bold">Extraction Engine</div>
              <div className="flex items-center gap-1.5 bg-accent/10 border border-accent/20 px-2 py-1 rounded">
                <AI size={10} className="text-accent" />
                <span className="text-[10px] font-bold text-accent">Gemini-3-Flash</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between bg-panel border border-border p-6 rounded-2xl shadow-sm">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-muted mb-1">
                 <Database size={18} />
                 <h3 className="text-[16px] font-bold uppercase tracking-[2px]">Manual Fact Acquisition</h3>
              </div>
              <p className="text-[12px] text-muted max-w-xl leading-relaxed">
                AI support is currently disabled. Use the ingest zone below to load raw records into the Evidence Ledger, or use the manual entry forms to record known facts and archival references without AI assistance.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-1 opacity-50">
              <div className="text-[8px] uppercase tracking-widest font-bold">Protocol Mode</div>
              <div className="flex items-center gap-1.5 bg-muted/10 border border-border px-2 py-1 rounded">
                <Terminal size={10} className="text-muted" />
                <span className="text-[10px] font-bold text-muted">Manual Entry</span>
              </div>
            </div>
          </div>
        )}

        {/* Relocated Manual Forms - Full Width above options */}
        {activeManualMode === 'document' && (
          <div className="bg-panel border border-border p-6 rounded-2xl space-y-4 animate-in slide-in-from-top-4 duration-300">
             <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <div className="flex items-center gap-2 text-accent">
                   <FileText size={18} />
                   <span className="font-serif text-[16px]">Methodology Evidence Record</span>
                </div>
                <button onClick={() => setActiveManualMode('none')} className="text-muted hover:text-text"><X size={18} /></button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Document Title</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="e.g. USDA Travel Voucher - Kincaid"
                     value={newDoc.title}
                     onChange={e => setNewDoc({...newDoc, title: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Category</label>
                   <select 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all appearance-none"
                     value={newDoc.category}
                     onChange={e => setNewDoc({...newDoc, category: e.target.value})}
                   >
                      <option>Correspondence</option>
                      <option>Field Notes</option>
                      <option>Legal</option>
                      <option>Administrative</option>
                      <option>Intelligence Report</option>
                      <option>Financial Statement</option>
                      <option>Other</option>
                   </select>
                </div>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Filing Description / Synopsis</label>
                <textarea 
                  className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all min-h-[80px]"
                  placeholder="Brief description of the record content..."
                  value={newDoc.description}
                  onChange={e => setNewDoc({...newDoc, description: e.target.value})}
                />
             </div>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Institution</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="NARA"
                     value={newDoc.institution}
                     onChange={e => setNewDoc({...newDoc, institution: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Box / Folder</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="Box 42, Folder 12"
                     value={newDoc.boxFolder}
                     onChange={e => setNewDoc({...newDoc, boxFolder: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Date</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="YYYY-MM-DD or Text"
                     value={newDoc.date}
                     onChange={e => setNewDoc({...newDoc, date: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Page Count</label>
                   <input 
                     type="number"
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     value={newDoc.pageCount}
                     onChange={e => setNewDoc({...newDoc, pageCount: parseInt(e.target.value) || 1})}
                   />
                </div>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Language</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="English"
                     value={newDoc.language}
                     onChange={e => setNewDoc({...newDoc, language: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Sensitivity</label>
                   <select 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all appearance-none"
                     value={newDoc.sensitivity}
                     onChange={e => setNewDoc({...newDoc, sensitivity: e.target.value})}
                   >
                      <option>Unclassified</option>
                      <option>Restricted</option>
                      <option>Confidential</option>
                      <option>Secret</option>
                      <option>Top Secret</option>
                   </select>
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Status</label>
                   <select 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all appearance-none"
                     value={newDoc.status}
                     onChange={e => setNewDoc({...newDoc, status: e.target.value as any})}
                   >
                      <option value="received">Received</option>
                      <option value="requested">Requested</option>
                      <option value="pending">Pending</option>
                      <option value="denied">Denied</option>
                   </select>
                </div>
             </div>

             <div className="pt-4">
                <button 
                  onClick={handleAddManualDoc}
                  className="w-full py-4 bg-accent text-bg font-bold text-[12px] uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-accent/10"
                >
                   <Save size={16} /> Save Record to Evidence Ledger
                </button>
             </div>
          </div>
        )}

        {activeManualMode === 'source' && (
          <div className="bg-panel border border-border p-6 rounded-2xl space-y-4 animate-in slide-in-from-top-4 duration-300">
             <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                <div className="flex items-center gap-2 text-accent">
                   <Archive size={18} />
                   <span className="font-serif text-[16px]">Methodology Archival Source</span>
                </div>
                <button onClick={() => setActiveManualMode('none')} className="text-muted hover:text-text"><X size={18} /></button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Source Title / Reference</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     placeholder="e.g. State Department Telegrams #42"
                     value={newSource.title}
                     onChange={e => setNewSource({...newSource, title: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Typology</label>
                   <div className="flex gap-2">
                     {['url', 'email', 'document', 'other'].map((type) => (
                       <button 
                         key={type}
                         onClick={() => setNewSource({ ...newSource, type: type as any })}
                         className={cn(
                           "flex-1 py-3 rounded-xl border text-[9px] font-bold uppercase transition-all flex items-center justify-center gap-1",
                           newSource.type === type ? "bg-accent/10 border-accent text-accent" : "bg-bg border-border text-muted"
                         )}
                       >
                         {type === 'url' && <Globe size={10} />}
                         {type === 'email' && <Mail size={10} />}
                         {type === 'document' && <FileText size={10} />}
                         {type}
                       </button>
                     ))}
                   </div>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Record Group (RG)</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                      placeholder="e.g. RG-59"
                     value={newSource.rg}
                     onChange={e => setNewSource({...newSource, rg: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Institution</label>
                   <input 
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                      placeholder="e.g. USDA Archive"
                     value={newSource.institution}
                     onChange={e => setNewSource({...newSource, institution: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Date</label>
                   <input 
                      type="date"
                     className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                     value={newSource.date}
                     onChange={e => setNewSource({...newSource, date: e.target.value})}
                   />
                </div>
             </div>

             <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">URL / Digital Path</label>
                <input 
                  className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                   placeholder="https://..."
                  value={newSource.url}
                  onChange={e => setNewSource({...newSource, url: e.target.value})}
                />
             </div>

             {newSource.type === 'email' && (
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-300">
                 <div className="flex flex-col gap-1.5">
                     <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">From</label>
                     <input className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all" value={newSource.sender} onChange={e => setNewSource({...newSource, sender: e.target.value})} />
                 </div>
                 <div className="flex flex-col gap-1.5">
                     <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">To</label>
                     <input className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all" value={newSource.recipient} onChange={e => setNewSource({...newSource, recipient: e.target.value})} />
                 </div>
                 <div className="flex flex-col gap-1.5">
                     <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Subject</label>
                     <input className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all" value={newSource.subject} onChange={e => setNewSource({...newSource, subject: e.target.value})} />
                 </div>
               </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Provenance</label>
                   <input 
                      className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                      placeholder="Trust chain context..."
                      value={newSource.provenance}
                      onChange={e => setNewSource({...newSource, provenance: e.target.value})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Reliability (1-5)</label>
                   <input 
                      type="number"
                      min="1"
                      max="5"
                      className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all"
                      value={newSource.reliability}
                      onChange={e => setNewSource({...newSource, reliability: parseInt(e.target.value) as any})}
                   />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Access Method</label>
                   <select 
                      className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all appearance-none"
                      value={newSource.accessMethod}
                      onChange={e => setNewSource({...newSource, accessMethod: e.target.value})}
                   >
                      <option>FOIA</option>
                      <option>Public Domain</option>
                      <option>Subscription</option>
                      <option>Leak</option>
                      <option>Other</option>
                   </select>
                </div>
             </div>

             <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-muted tracking-widest pl-1">Archival Discovery Notes</label>
                <textarea 
                  className="bg-surface border border-border p-3 rounded-xl text-[13px] outline-none focus:border-accent transition-all min-h-[80px]"
                   placeholder="Context of discovery..."
                  value={newSource.notes}
                  onChange={e => setNewSource({...newSource, notes: e.target.value})}
                />
             </div>
             <div className="pt-4">
                <button 
                  onClick={handleAddManualSource}
                  className="w-full py-4 bg-accent text-bg font-bold text-[12px] uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-accent/10"
                >
                   <Save size={16} /> Save Source to Archival Registry
                </button>
             </div>
          </div>
        )}

        <div className="flex flex-col gap-6" onPaste={handlePaste}>
          {project.pendingImports?.filter(p => p.status === 'pending').length! > 0 && (
            <div className="bg-accent/5 border border-accent/10 rounded-2xl p-5 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent text-bg flex items-center justify-center shadow-lg shadow-accent/20">
                   <Shield size={20} />
                </div>
                <div>
                   <div className="text-[13px] font-bold text-accent uppercase tracking-[2px] leading-none mb-1.5">Intelligent Review Queue</div>
                   <div className="text-[11px] text-muted leading-relaxed font-serif italic">
                     {project.pendingImports?.filter(p => p.status === 'pending').length} extractions are pending verification in the Integrity Lab.
                   </div>
                </div>
              </div>
              <button 
                onClick={onSwitchToIntegrity}
                className="group relative px-6 py-3 bg-accent text-bg text-[11px] font-bold uppercase tracking-[2px] rounded-xl hover:bg-accent/90 transition-all active:scale-95 shadow-lg shadow-accent/20 overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <span className="relative z-10">OPEN REMEDY WIZARD</span>
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setCaptureMode('integrated')}
                className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-lg transition-all border",
                  captureMode === 'integrated' ? "bg-accent text-bg border-accent shadow-lg shadow-accent/20" : "bg-panel border-border text-muted hover:text-text"
                )}
              >
                {isAIEnabled ? "Option A: Archival Ingestion" : "File Ingestion"}
              </button>
              <button 
                onClick={() => setCaptureMode('text')}
                className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-lg transition-all border",
                  captureMode === 'text' ? "bg-accent text-bg border-accent shadow-lg shadow-accent/20" : "bg-panel border-border text-muted hover:text-text"
                )}
              >
                {isAIEnabled ? "Option B: Synthesis Notes" : "Manual Transcription"}
              </button>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setActiveManualMode(activeManualMode === 'document' ? 'none' : 'document')}
                className={cn(
                  "text-[9px] font-bold uppercase px-3 py-1 rounded-md border transition-all flex items-center gap-1.5",
                  activeManualMode === 'document' ? "bg-accent/20 text-accent border-accent/40" : "bg-panel border-border text-muted hover:text-text"
                )}
              >
                <Plus size={10} /> Record
              </button>
              <button 
                onClick={() => setActiveManualMode(activeManualMode === 'source' ? 'none' : 'source')}
                className={cn(
                  "text-[9px] font-bold uppercase px-3 py-1 rounded-md border transition-all flex items-center gap-1.5",
                  activeManualMode === 'source' ? "bg-accent/20 text-accent border-accent/40" : "bg-panel border-border text-muted hover:text-text"
                )}
              >
                <Plus size={10} /> Source
              </button>
            </div>
          </div>

          <div className="relative min-h-[400px] bg-panel border border-border rounded-2xl overflow-hidden group">
            {captureMode === 'integrated' ? (
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "absolute inset-0 flex flex-col items-center justify-center text-center transition-all p-12 z-10",
                  isDragging ? "bg-accent/10 backdrop-blur-sm" : "bg-surface/50",
                  importFile && "bg-accent/5"
                )}
              >
                <input 
                  id="smart-file-up"
                  type="file" 
                  multiple
                  className="hidden" 
                  onChange={e => {
                    if (e.target.files) handleFiles(e.target.files);
                  }}
                />
                
                <input 
                  id="smart-folder-up"
                  type="file"
                  multiple
                  {...{ webkitdirectory: "", directory: "" } as any}
                  className="hidden"
                  onChange={e => {
                    if (e.target.files) handleFiles(e.target.files);
                  }}
                />

                {importFile ? (
                  <div className="space-y-6 animate-in zoom-in-95 max-w-md w-full">
                    <div className="w-20 h-20 bg-accent/10 rounded-3xl flex items-center justify-center text-accent mx-auto shadow-inner">
                      <FileText size={40} />
                    </div>
                    <div className="space-y-2">
                      <div className={cn("text-[18px] font-serif text-text px-4", (project.settings.display.compactMode) ? "truncate" : "break-words")}>{importFile.name}</div>
                      <div className="flex items-center justify-center gap-3">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setTargetType('doc'); }}
                            className={cn(
                              "text-[9px] font-bold uppercase px-3 py-1 rounded-full transition-all border",
                              targetType === 'doc' ? "bg-accent text-bg border-accent" : "bg-panel text-muted border-border hover:border-accent/40"
                            )}
                        >Evidence Doc</button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setTargetType('source'); }}
                            className={cn(
                              "text-[9px] font-bold uppercase px-3 py-1 rounded-full transition-all border",
                              targetType === 'source' ? "bg-accent text-bg border-accent" : "bg-panel text-muted border-border hover:border-accent/40"
                            )}
                        >Archive Source</button>
                      </div>
                    </div>
                    <div className="flex gap-6 justify-center pt-4">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setImportFile(null); }}
                        className="text-[11px] text-[#a04040] hover:underline uppercase font-bold tracking-widest"
                      >Discard</button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); document.getElementById('smart-file-up')?.click(); }}
                        className="text-[11px] text-accent hover:underline uppercase font-bold tracking-widest"
                      >Add More Files</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-24 h-24 bg-bg border border-border rounded-3xl flex items-center justify-center text-muted group-hover:text-accent group-hover:border-accent/50 group-hover:rotate-3 transition-all duration-500 mb-8 shadow-sm">
                      <FileUp size={48} />
                    </div>
                    <div className="space-y-4">
                      <p className="text-[14px] font-bold uppercase tracking-[4px] text-text">
                        {isDragging ? 'Release Archive' : 'Unified Investigative Ingest'}
                      </p>
                      <p className="text-[12px] text-muted max-w-[400px] leading-relaxed mx-auto">
                        Drop high-res scans, primary source folders, or <span className="text-accent italic font-serif">paste research notes</span> directly into this workspace. 
                      </p>
                    </div>
                    
                    <div className="mt-10 flex flex-wrap justify-center gap-4">
                      <button 
                        onClick={() => document.getElementById('smart-file-up')?.click()}
                        className="px-6 py-3 bg-accent text-bg rounded-xl text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform shadow-lg shadow-accent/20"
                      >
                        <FileText size={14} /> Select Files
                      </button>
                      <button 
                        onClick={() => document.getElementById('smart-folder-up')?.click()}
                        className="px-6 py-3 bg-panel border border-border text-text rounded-xl text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 hover:border-accent/50 transition-colors"
                      >
                        <Archive size={14} /> Select Folder
                      </button>
                    </div>

                    <div className="mt-8 flex gap-3 text-[9px] font-bold uppercase tracking-widest text-muted/50">
                      <span>OCR Extraction</span>
                      <span>•</span>
                      <span>Relational Grounding</span>
                      <span>•</span>
                      <span>Batch Processing</span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col h-full animate-in fade-in duration-300">
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface/30">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted flex items-center gap-2">
                    <FileText size={14} className="text-accent" /> Note Transcription
                  </span>
                  <button 
                    onClick={() => setImportText('')}
                    className="text-[10px] text-[#a04040] hover:underline uppercase font-bold"
                  >Clear Workspace</button>
                </div>
                <textarea 
                  className="flex-1 w-full p-8 bg-transparent text-[16px] font-serif leading-[1.8] outline-none resize-none placeholder:text-muted/30"
                  placeholder="Paste archival field notes, telegram transcriptions, or narrative summaries here..."
                  autoFocus
                  value={importText}
                  onChange={e => {
                    setImportText(e.target.value);
                    if (e.target.value) setImportFile(null);
                  }}
                />
                <div className="p-4 bg-bg/50 border-t border-border flex items-center justify-between text-[10px] font-bold text-muted uppercase tracking-wider">
                  <span>Character Count: {importText.length}</span>
                  <button onClick={() => setCaptureMode('integrated')} className="text-accent hover:underline">Back to File Mode</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center pt-4 gap-4">
           <button 
             onClick={() => onRunImport({ targetType, skipAI: !isAIEnabled })}
             disabled={isImporting || (!importText && !importFile)}
             className={cn(
               "w-full max-w-2xl py-6 font-bold text-[14px] uppercase tracking-[3px] rounded-2xl flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl disabled:opacity-30 disabled:grayscale disabled:scale-100",
               isAIEnabled ? "bg-accent text-bg shadow-accent/20" : "bg-text text-bg shadow-text/20"
             )}
           >
             {isImporting ? <Loader2 size={24} className="animate-spin" /> : (isAIEnabled ? <AI size={24} /> : <Database size={24} />)}
             {isImporting ? 'Processing Records...' : (isAIEnabled ? 'Begin Intelligent Capture' : 'Commit Records to Evidence Ledger')}
           </button>

           {isAIEnabled && (importFile || importText) && !isImporting && (
             <button 
               onClick={() => onRunImport({ targetType, skipAI: true })}
               className="text-[10px] text-muted hover:text-accent font-bold uppercase tracking-widest transition-colors flex items-center gap-2"
             >
               <Database size={12} /> Save as Raw Record (Skip AI Extraction)
             </button>
           )}
           
           <div className="mt-2 flex items-center gap-4 text-[10px] text-muted uppercase font-bold tracking-widest">
              <span className="flex items-center gap-1.5"><Info size={12} /> Privacy First</span>
              <span className="flex items-center gap-1.5"><Terminal size={12} /> Local Project Memory</span>
              <span className="flex items-center gap-1.5"><Database size={12} /> Source citation preservation</span>
           </div>
        </div>

        {/* External Connections Section */}
        <div className="pt-12 border-t border-border mt-8">
           <div className="flex items-center gap-2 text-muted mb-6">
              <LinkIcon size={18} />
              <h3 className="text-[14px] font-bold uppercase tracking-[2px]">External Archival Links</h3>
              <div className="px-2 py-0.5 bg-accent/10 border border-accent/20 rounded text-[9px] font-bold text-accent">COMING SOON</div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-50 grayscale pointer-events-none">
              <div className="p-4 bg-panel border border-border rounded-xl flex items-center gap-4">
                 <div className="w-10 h-10 bg-bg rounded-lg flex items-center justify-center text-muted">
                    <Database size={20} />
                 </div>
                 <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest">Public Access to Court Records (PACER)</div>
                    <div className="text-[9px] text-muted mt-0.5">Direct API Linking & Discovery</div>
                 </div>
              </div>
              <div className="p-4 bg-panel border border-border rounded-xl flex items-center gap-4">
                 <div className="w-10 h-10 bg-bg rounded-lg flex items-center justify-center text-muted">
                    <Archive size={20} />
                 </div>
                 <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest">NARA Digital Vaults</div>
                    <div className="text-[9px] text-muted mt-0.5">Automated Archival Search</div>
                 </div>
              </div>
              <div className="p-4 bg-panel border border-border rounded-xl flex items-center gap-4">
                 <div className="w-10 h-10 bg-bg rounded-lg flex items-center justify-center text-muted">
                    <Globe size={20} />
                 </div>
                 <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest">International Registry Access</div>
                    <div className="text-[9px] text-muted mt-0.5">Gov.UK Companies House / EU Registrations</div>
                 </div>
              </div>
           </div>
        </div>


        {/* Recent Tips */}
        <div className="pt-12 space-y-6">
           <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[2px] text-accent/60">
              <Sparkles size={14} />
              <span>Investigative Methodology & AI Disclosure</span>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-panel border-l-2 border-accent/30 rounded-r-xl group hover:border-accent transition-all">
                 <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 flex items-center justify-between">
                   Dedup
                   {isAIEnabled && <AI size={10} className="text-accent" />}
                 </h4>
                 <p className="text-[10px] text-muted leading-relaxed">
                   AI-powered entity matching automatically compares extractions with existing nodes to prevent record duplication.
                 </p>
              </div>
              <div className="p-5 bg-panel border-l-2 border-accent/30 rounded-r-xl group hover:border-accent transition-all">
                 <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 flex items-center justify-between">
                   Narrative
                   {isAIEnabled && <AI size={10} className="text-accent" />}
                 </h4>
                 <p className="text-[10px] text-muted leading-relaxed">
                   Every capture generates a persistent Narrative Section to maintain structural context around the evidence.
                 </p>
              </div>
              <div 
                onClick={() => setActiveManualMode('document')}
                className="p-5 bg-panel border-l-2 border-accent/30 rounded-r-xl group hover:border-accent transition-all cursor-pointer hover:bg-accent/5"
              >
                 <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 flex items-center justify-between group-hover:text-accent">
                   Extraction
                   {isAIEnabled && <AI size={10} className="text-accent" />}
                 </h4>
                 <p className="text-[10px] text-muted leading-relaxed">
                   Upload archival photos (e.g., telegrams, memos) for OCR and relationship modeling. Verification is recommended.
                 </p>
              </div>
              <div 
                onClick={() => setActiveManualMode('source')}
                className="p-5 bg-panel border-l-2 border-accent/30 rounded-r-xl group hover:border-accent transition-all cursor-pointer hover:bg-accent/5"
              >
                 <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 group-hover:text-accent">Source Mapping</h4>
                 <p className="text-[10px] text-muted leading-relaxed">
                   Linking archival references directly to entities creates a verifiable chain of custody for investigative facts.
                 </p>
              </div>
              <div className="p-5 bg-panel border-l-2 border-accent/30 rounded-r-xl group hover:border-accent transition-all text-accent/80">
                 <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2">Schema Fit</h4>
                 <p className="text-[10px] leading-relaxed opacity-80">
                   Investigations with custom entity types in System Schema significantly improve AI extraction precision.
                 </p>
              </div>
           </div>

           <div className="bg-accent/5 border border-accent/10 p-3 rounded-lg flex items-center gap-3 justify-center">
              <Info size={12} className="text-accent" />
              <p className="text-[9px] font-bold uppercase tracking-[1px] text-accent/60">
                Notice: AI features are grounded in current record context but require human verification for legal or archival standard evidence.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
