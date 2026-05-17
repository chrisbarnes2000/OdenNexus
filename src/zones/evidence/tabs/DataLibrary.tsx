import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search as SearchIcon, 
  FileText, 
  Database, 
  Trash2, 
  Edit2, 
  Lock, 
  Unlock, 
  Eye, 
  Download,
  Image as ImageIcon,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Filter,
  Layers,
  FileUp,
  Clock,
  Archive,
  Globe
} from 'lucide-react';
import { ProjectData, DocumentData, SourceData } from '../../../shared/types';
import { cn } from '../../../shared/lib/utils';
import { executeTransaction } from '../../../shared/lib/transactionUtils';

interface DataLibraryProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  ui: any;
  initialEditingDocId?: string | null;
  onClearEditing?: () => void;
}

export default function DataLibrary({
  project,
  setProject,
  onSelectNode,
  ui,
  initialEditingDocId,
  onClearEditing
}: DataLibraryProps) {
  const [registrySearch, setRegistrySearch] = useState('');
  const [filterLock, setFilterLock] = useState<'all' | 'locked' | 'unlocked'>('all');
  
  // Sort/Filter for Documents
  const [docSortKey, setDocSortKey] = useState<'title' | 'date' | 'id'>('title');
  const [docSortOrder, setDocSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Sort/Filter for Sources
  const [srcSortKey, setSrcSortKey] = useState<'title' | 'url' | 'id'>('title');
  const [srcSortOrder, setSrcSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (initialEditingDocId) {
      ui.setEditingDocIdFromPanel(initialEditingDocId);
    }
  }, [initialEditingDocId]);

  const filteredDocs = useMemo(() => {
    let result = (project.documents || []).filter(d => {
      const search = (registrySearch || '').toLowerCase();
      const title = (d.title || '').toLowerCase();
      const desc = (d.description || '').toLowerCase();
      return title.includes(search) || desc.includes(search);
    }).filter(d => {
       if (filterLock === 'locked') return d.isLocked;
       if (filterLock === 'unlocked') return !d.isLocked;
       return true;
    });

    result.sort((a, b) => {
      const valA = (a[docSortKey] || '').toString().toLowerCase();
      const valB = (b[docSortKey] || '').toString().toLowerCase();
      if (valA < valB) return docSortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return docSortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [project.documents, registrySearch, filterLock, docSortKey, docSortOrder]);

  const filteredSources = useMemo(() => {
     let result = (project.sources || []).filter(s => {
      const search = (registrySearch || '').toLowerCase();
      const title = (s.title || '').toLowerCase();
      const url = (s.url || '').toLowerCase();
      return title.includes(search) || url.includes(search);
    }).filter(s => {
        if (filterLock === 'locked') return s.isLocked;
        if (filterLock === 'unlocked') return !s.isLocked;
        return true;
    });

    result.sort((a, b) => {
      const valA = (a[srcSortKey] || '').toString().toLowerCase();
      const valB = (b[srcSortKey] || '').toString().toLowerCase();
      if (valA < valB) return srcSortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return srcSortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [project.sources, registrySearch, filterLock, srcSortKey, srcSortOrder]);

  const toggleDocLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        documents: p.documents.map(d => d.id === id ? { ...d, isLocked: !d.isLocked } : d)
      }),
      'manual',
      `Toggled lock for document: ${id}`
    ));
  };

  const deleteDoc = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (project.documents.find(d => d.id === id)?.isLocked) return;
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        documents: p.documents.filter(d => d.id !== id)
      }),
      'manual',
      `Purged document: ${id}`
    ));
  };
  
  const toggleSrcLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        sources: p.sources.map(s => s.id === id ? { ...s, isLocked: !s.isLocked } : s)
      }),
      'manual',
      `Toggled lock for source: ${id}`
    ));
  };

  const deleteSource = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (project.sources.find(s => s.id === id)?.isLocked) return;
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        sources: p.sources.filter(s => s.id !== id)
      }),
      'manual',
      `Purged source: ${id}`
    ));
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-panel relative overflow-hidden h-full">
      {/* SEARCH/STATS */}
      <div className="sticky top-0 z-30 bg-panel/95 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between gap-6">
         <div className="relative flex-1 max-w-md group">
            <SearchIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent transition-colors" />
            <input 
              type="text"
              placeholder="SEARCH EVIDENCE LIBRARY..."
              value={registrySearch}
              onChange={(e) => setRegistrySearch(e.target.value)}
              className="w-full bg-surface/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-[11px] font-mono tracking-widest text-text outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-all font-bold"
            />
          </div>
          <div className="flex items-center gap-6 text-[9px] font-bold text-muted uppercase tracking-widest">
             <div className="flex items-center gap-2"><span>Records:</span><span className="text-text font-mono">{project.documents?.length || 0}</span></div>
             <div className="flex items-center gap-2"><span>Sources:</span><span className="text-text font-mono">{project.sources?.length || 0}</span></div>
          </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6 space-y-10">
        
        {/* DOCUMENT RECORDS */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
               <Database size={12}/> Document Records ({filteredDocs.length})
            </h2>
            <div className="flex items-center gap-4">
              <button onClick={() => setFilterLock(filterLock === 'locked' ? 'all' : 'locked')} className={cn("text-[9px] font-bold uppercase py-0.5 px-2 rounded-full border transition-all", filterLock === 'locked' ? "bg-accent/10 border-accent text-accent" : "border-border text-muted")}>Locked</button>
              <button 
                onClick={() => setDocSortOrder(docSortOrder === 'asc' ? 'desc' : 'asc')}
                className="text-[9px] font-bold uppercase text-muted hover:text-accent flex items-center gap-1"
              >
                Sort {docSortOrder === 'asc' ? <ChevronUp size={10}/> : <ChevronDown size={10}/>}
              </button>
            </div>
          </div>
          <div className="bg-surface/30 rounded-2xl border border-border/50 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface/50 border-b border-border/50">
                   <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Identification</th>
                   <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Category</th>
                   <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Entities</th>
                   <th className="px-6 py-3 text-right pr-6 text-[9px] font-bold text-muted uppercase tracking-[2px]">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                 {filteredDocs.map(doc => (
                    <tr key={doc.id} className="group hover:bg-accent/5 transition-colors">
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded bg-bg border border-border flex items-center justify-center text-muted group-hover:text-accent transition-colors shrink-0">
                             {doc.mimeType?.startsWith('image/') ? <ImageIcon size={14}/> : doc.mimeType === 'application/pdf' ? <FileText size={14}/> : <FileText size={14}/>}
                           </div>
                           <div className="min-w-0 flex-1">
                             <button 
                               onClick={() => ui.setViewingItemId(doc.id)}
                               className="text-[13px] font-bold text-text hover:text-accent transition-colors block mb-0.5 text-left w-full truncate"
                               title="Secure Forensic Preview"
                             >
                               {doc.title}
                             </button>
                             <div className="flex items-center gap-2">
                               <div className="text-[8px] font-mono text-muted/40 uppercase tracking-tighter" title={doc.id}>REF: {doc.id}</div>
                               <button 
                                 onClick={() => ui.setEditingDocIdFromPanel(doc.id)}
                                 className="text-[8px] font-bold text-accent/50 hover:text-accent uppercase tracking-widest transition-colors flex items-center gap-1"
                                 title="Edit Document Registry Metadata"
                               >
                                 <Edit2 size={8} /> Edit Metadata
                               </button>
                             </div>
                           </div>
                         </div>
                      </td>
                     <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-bg border border-border rounded text-[9px] font-bold text-muted uppercase tracking-tighter">{doc.category}</span>
                     </td>
                     <td className="px-6 py-4">
                        <div className="flex -space-x-2">
                           {(doc.nodeIds || []).slice(0, 3).map(id => (
                             <div key={id} className="w-6 h-6 rounded-full bg-accent/20 border border-bg flex items-center justify-center text-[8px] font-bold text-accent">N</div>
                           ))}
                           {(doc.nodeIds || []).length > 3 && (
                             <div className="w-6 h-6 rounded-full bg-panel border border-bg flex items-center justify-center text-[8px] font-bold text-muted">+{doc.nodeIds.length - 3}</div>
                           )}
                        </div>
                     </td>
                     <td className="px-6 py-4 text-right pr-6 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end">
                        <button onClick={(e) => { e.stopPropagation(); ui.setViewingItemId(doc.id); }} className="p-2 text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all" title="Secure Preview"><Eye size={14}/></button>
                        <button onClick={(e) => { e.stopPropagation(); ui.setEditingDocIdFromPanel(doc.id); }} className="p-2 text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all" title="Edit Metadata"><Edit2 size={14}/></button>
                        <button onClick={(e) => toggleDocLock(doc.id, e)} className={cn("p-2 rounded-lg transition-all", doc.isLocked ? "text-accent" : "text-muted hover:text-accent hover:bg-accent/10")} title={doc.isLocked ? "Unlock Record" : "Lock Record"}>
                           {doc.isLocked ? <Lock size={14}/> : <Unlock size={14}/>}
                        </button>
                        <button onClick={(e) => deleteDoc(doc.id, e)} disabled={doc.isLocked} className="p-2 text-muted hover:text-[#a04040] hover:bg-[#a04040]/10 rounded-lg transition-all disabled:opacity-20" title="Purge Record"><Trash2 size={14}/></button>
                     </td>
                   </tr>
                 ))}
                 {filteredDocs.length === 0 && (
                   <tr>
                     <td colSpan={4} className="px-6 py-10 text-center text-muted text-[11px] font-serif italic">No document records found matching the criteria.</td>
                   </tr>
                 )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ARCHIVAL SOURCES */}
        <section>
           <div className="flex items-center justify-between mb-4">
              <h2 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
                <Archive size={12}/> Archival Sources ({filteredSources.length})
              </h2>
              <button 
                onClick={() => setSrcSortOrder(srcSortOrder === 'asc' ? 'desc' : 'asc')}
                className="text-[9px] font-bold uppercase text-muted hover:text-accent flex items-center gap-1"
              >
                Sort {srcSortOrder === 'asc' ? <ChevronUp size={10}/> : <ChevronDown size={10}/>}
              </button>
           </div>
           <div className="bg-surface/30 rounded-2xl border border-border/50 overflow-hidden">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-surface/50 border-b border-border/50">
                    <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Source Reference</th>
                    <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Access Way</th>
                    <th className="px-6 py-3 text-[9px] font-bold text-muted uppercase tracking-[2px]">Provenance</th>
                    <th className="px-6 py-3 text-right pr-6 text-[9px] font-bold text-muted uppercase tracking-[2px]">Operations</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/30">
                  {filteredSources.map(src => (
                    <tr key={src.id} className="group hover:bg-accent/5 transition-colors cursor-pointer" onClick={() => ui.setViewingItemId(src.id)}>
                      <td className="px-6 py-4">
                         <div 
                           onClick={(e) => { e.stopPropagation(); ui.setViewingItemId(src.id); }}
                           className="text-[13px] font-bold text-text hover:text-accent transition-colors block mb-0.5"
                           title="Click to View Source Details"
                         >
                           {src.title}
                         </div>
                         <div className="text-[8px] font-mono text-muted/40 uppercase tracking-tighter" title={src.id}>REF: {src.id} &bull; {src.institution} &bull; {src.rg}</div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                            {src.type === 'url' ? <Globe size={12} className="text-accent" /> : <FileText size={12} className="text-muted" />}
                            <span className="text-[9px] font-bold text-text uppercase tracking-widest truncate max-w-[120px]">{src.url || 'Archival Storage'}</span>
                         </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className="text-[9px] font-bold text-muted uppercase tracking-tighter">{src.provenance}</span>
                      </td>
                      <td className="px-6 py-4 text-right pr-6 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end">
                         <button onClick={(e) => { e.stopPropagation(); ui.setViewingItemId(src.id); }} className="p-2 text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all" title="View Reference"><Eye size={14}/></button>
                         <button onClick={(e) => { e.stopPropagation(); ui.setEditingDocIdFromPanel(src.id); }} className="p-2 text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all" title="Edit Metadata"><Edit2 size={14}/></button>
                         <button onClick={(e) => toggleSrcLock(src.id, e)} className={cn("p-2 rounded-lg transition-all", src.isLocked ? "text-accent" : "text-muted hover:text-accent hover:bg-accent/10")} title={src.isLocked ? "Unlock Source" : "Lock Source"}>
                            {src.isLocked ? <Lock size={14}/> : <Unlock size={14}/>}
                         </button>
                         <button onClick={(e) => deleteSource(src.id, e)} disabled={src.isLocked} className="p-2 text-muted hover:text-[#a04040] hover:bg-[#a04040]/10 rounded-lg transition-all disabled:opacity-20" title="Purge Record"><Trash2 size={14}/></button>
                      </td>
                    </tr>
                  ))}
                  {filteredSources.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-muted text-[11px] font-serif italic">No archival sources registered.</td>
                    </tr>
                  )}
               </tbody>
             </table>
           </div>
        </section>
      </div>
    </div>
  );
}
