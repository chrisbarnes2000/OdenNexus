import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Save, 
  Trash2, 
  Database, 
  FileText, 
  History, 
  Lock, 
  Unlock,
  AlertTriangle,
  ChevronRight,
  Database as DatabaseIcon,
  Clock,
  Layers,
  Sparkles,
  Maximize2,
  Info,
  Terminal
} from 'lucide-react';
import { DocumentData, ProjectData } from '../../../../shared/types';
import { cn } from '../../../../shared/lib/utils';
import { updateSidebarWidth } from '../../../../shared/utils/layoutUtils';
import ResizeHandle from '../../../../shared/components/layout/ResizeHandle';

interface RecordUpdateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  document: DocumentData | null;
  onSave: (doc: DocumentData) => void;
  onDelete?: (id: string) => void;
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function RecordUpdateDrawer({
  isOpen,
  onClose,
  document: initialDoc,
  onSave,
  onDelete,
  project,
  setProject
}: RecordUpdateDrawerProps) {
  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [activeTab, setActiveTab] = useState<'meta' | 'anchors' | 'raw' | 'json' | 'xml'>('meta');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const panelWidth = project.settings.layout?.widths?.recordEditor || project.settings?.nodePanelWidth || 640;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'recordEditor', width);
  };

  useEffect(() => {
    if (initialDoc) {
      setDoc({ ...initialDoc });
      setActiveTab('meta');
    }
  }, [initialDoc]);

  if (!doc) return null;

  const handleSave = () => {
    if (doc) onSave(doc);
    onClose();
  };

  const toXml = (obj: any, rootName: string) => {
    const content = Object.entries(obj)
      .map(([key, val]) => {
        const tagValue = typeof val === 'object' ? JSON.stringify(val) : String(val);
        return `  <${key}>${tagValue}</${key}>`;
      })
      .join('\n');
    return `<${rootName}>\n${content}\n</${rootName}>`;
  };

  const categories = Array.from(new Set(project.documents.map(d => d.category)));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-bg/60 backdrop-blur-sm z-[180]"
          />
           <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 bg-bg border-l border-border z-[190] shadow-2xl flex flex-col"
            style={{ width: isFullScreen ? '100vw' : `${panelWidth}px`, maxWidth: '100vw' }}
          >
            {!isFullScreen && (
              <ResizeHandle 
                onResize={handleResize} 
                initialWidth={panelWidth} 
                minWidth={400}
                maxWidth={window.innerWidth * 0.9}
              />
            )}
            {/* Header */}
            <div className="p-6 border-b border-border bg-panel flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                  <DatabaseIcon size={20} />
                </div>
                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-widest text-text">Record Registry Editor</h3>
                  <p className="text-[9px] text-muted tracking-wide uppercase font-bold">Metadata Management & Provenance Sync</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                 <div className="flex items-center bg-bg/50 rounded-lg p-0.5 mr-2">
                    {(['meta', 'json', 'xml'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => {
                          if (mode === 'meta') setActiveTab('meta');
                          else if (mode === 'json') setActiveTab('json');
                          else if (mode === 'xml') setActiveTab('xml');
                        }}
                        className={cn(
                          "px-2 py-1 text-[8px] font-bold uppercase tracking-tighter rounded transition-all",
                          (activeTab === mode || (mode === 'meta' && (activeTab === 'anchors' || activeTab === 'raw'))) ? "bg-accent text-bg" : "text-muted hover:text-text"
                        )}
                      >
                        {mode === 'meta' ? 'review' : mode}
                      </button>
                    ))}
                 </div>
                <button 
                  onClick={() => setShowInfo(!showInfo)}
                  className={cn(
                    "p-2 rounded-lg transition-all",
                    showInfo ? "bg-accent/10 text-accent" : "text-muted hover:text-accent"
                  )}
                  title="Panel Info"
                >
                  <Info size={18} />
                </button>
                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="p-2 text-muted hover:text-accent transition-colors hidden md:block"
                  title={isFullScreen ? "Minimize" : "Full Screen"}
                >
                  <Maximize2 size={18} className={isFullScreen ? "rotate-180" : ""} />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 text-muted hover:text-[#a04040] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showInfo && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-bg/50 border-b border-border"
                >
                  <div className="p-6 text-[10px] text-muted font-bold uppercase tracking-widest leading-relaxed">
                    <div className="flex items-center gap-2 mb-2 text-accent">
                      <DatabaseIcon size={12} />
                      <span>Evidence Provenance Protocol</span>
                    </div>
                    Detailed metadata management for imported records. Document the chain of custody, forensic dates, and anchor entities to primary archival evidence.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Tabs */}
            <div className="flex px-6 border-b border-border bg-surface/30">
               {[
                 { id: 'meta', label: 'METADATA', icon: FileText },
                 { id: 'anchors', label: 'ANCHORS', icon: Layers },
                 { id: 'raw', label: 'RAW CONTENT', icon: History }
               ].map(tab => (
                 <button
                   key={tab.id}
                   onClick={() => setActiveTab(tab.id as any)}
                   className={cn(
                     "flex items-center gap-2 px-4 py-3 text-[9px] font-bold uppercase tracking-widest transition-all relative",
                     activeTab === tab.id ? "text-accent" : "text-muted hover:text-text"
                   )}
                 >
                   <tab.icon size={12} />
                   {tab.label}
                   {activeTab === tab.id && (
                     <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-accent rounded-full" />
                   )}
                 </button>
               ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-8">
              {activeTab === 'meta' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest px-1">Evidence Title</label>
                    <input 
                      className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[14px] font-serif italic outline-none focus:border-accent transition-all shadow-inner"
                      value={doc.title}
                      onChange={e => setDoc({ ...doc, title: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest px-1">Record Class</label>
                      <select 
                        className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[11px] font-bold uppercase tracking-widest outline-none focus:border-accent appearance-none cursor-pointer"
                        value={doc.category}
                        onChange={e => setDoc({ ...doc, category: e.target.value })}
                      >
                        <option value="Evidence">Evidence</option>
                        <option value="Archive">Archive</option>
                        <option value="Narrative">Narrative</option>
                        <option value="Correspondence">Correspondence</option>
                        <option value="Technical">Technical</option>
                        {categories.filter(c => !['Evidence', 'Archive', 'Narrative', 'Correspondence', 'Technical'].includes(c)).map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest px-1">Forensic Date</label>
                      <div className="relative">
                        <Clock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/40" />
                        <input 
                          type="date"
                          className="w-full bg-surface border border-border rounded-xl pl-10 pr-4 py-3 text-[11px] font-mono outline-none focus:border-accent"
                          value={doc.date}
                          onChange={e => setDoc({ ...doc, date: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest px-1">Case Abstract / Notes</label>
                    <textarea 
                      className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[13px] font-serif italic leading-relaxed outline-none focus:border-accent transition-all min-h-[150px] shadow-inner"
                      placeholder="Add contextual notes about this record..."
                      value={doc.description}
                      onChange={e => setDoc({ ...doc, description: e.target.value })}
                    />
                  </div>

                  <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <Lock size={12} className="text-accent" />
                      <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Security State</span>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-[11px] text-accent/70 uppercase tracking-tighter">
                         {doc.isLocked ? "Record is currently read-only in global searches." : "Record is available for modification."}
                       </span>
                       <button 
                        onClick={() => setDoc({ ...doc, isLocked: !doc.isLocked })}
                        className={cn(
                          "px-3 py-1.5 rounded-lg border text-[9px] font-bold uppercase transition-all",
                          doc.isLocked ? "bg-accent text-bg border-accent" : "bg-bg border-border text-muted hover:border-accent hover:text-accent"
                        )}
                       >
                        {doc.isLocked ? "Unlock Access" : "Secure Record"}
                       </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'anchors' && (
                <div className="space-y-6">
                  <div className="bg-panel border border-border rounded-2xl p-6">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest text-text mb-4 flex items-center gap-2">
                      <Sparkles size={14} className="text-accent" /> Structural Relationship Anchors
                    </h4>
                    <p className="text-[11px] text-muted italic mb-6">These entities claim this document as a primary source anchor.</p>
                    
                    <div className="space-y-2">
                      {doc.nodeIds?.length > 0 ? doc.nodeIds.map(nodeId => {
                        const node = project.nodes.find(n => n.id === nodeId);
                        return (
                          <div key={nodeId} className="flex items-center justify-between p-3 bg-bg border border-border rounded-xl group">
                            <div className="flex items-center gap-3">
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node ? 'var(--color-accent)' : 'var(--color-muted)' }} />
                              <span className="text-[12px] font-bold text-text truncate">{node?.label || `Unknown Entity [${nodeId.slice(0, 24)}]`}</span>
                            </div>
                            <button 
                              onClick={() => setDoc({ ...doc, nodeIds: doc.nodeIds.filter(id => id !== nodeId) })}
                              className="p-1 text-muted hover:text-[#a04040] opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      }) : (
                        <div className="text-center py-10 border-2 border-dashed border-border rounded-2xl">
                          <AlertTriangle size={32} className="mx-auto text-muted/20 mb-3" />
                          <div className="text-[10px] font-bold uppercase text-muted/40 tracking-[3px]">No Active Anchors</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'raw' && (
                <div className="space-y-4">
                  <div className="bg-panel border border-border rounded-xl p-6 min-h-[300px]">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-4">Original forensic transcript</div>
                    <div className="text-[12px] font-mono leading-relaxed text-muted/80 whitespace-pre-wrap select-text">
                      {doc.originalContent || 'No raw transcript available for this record type.'}
                    </div>
                  </div>
                </div>
              )}

              {(activeTab === 'json' || activeTab === 'xml') && (
                <div className="h-full flex flex-col pt-4 overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                       <Terminal size={14} /> {activeTab} Source
                    </div>
                    <button 
                      onClick={() => {
                        const text = activeTab === 'json' ? JSON.stringify(doc, null, 2) : toXml(doc, 'Source');
                        navigator.clipboard.writeText(text);
                      }}
                      className="text-[9px] font-bold uppercase text-muted hover:text-accent transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                  </div>
                  <pre className="flex-1 bg-black/40 p-6 rounded-2xl border border-border text-[11px] font-mono text-muted overflow-auto select-text">
                    {activeTab === 'json' 
                      ? JSON.stringify(doc, null, 2)
                      : toXml(doc, 'Source')
                    }
                  </pre>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="p-6 border-t border-border bg-panel flex items-center gap-3">
              {onDelete && (
                <button 
                  onClick={() => { if (!doc.isLocked) onDelete(doc.id); }}
                  disabled={doc.isLocked}
                  className="p-3 bg-bg border border-border text-muted hover:text-[#a04040] hover:border-[#a04040] rounded-xl transition-all disabled:opacity-20"
                >
                  <Trash2 size={20} />
                </button>
              )}
              <div className="flex-1" />
              <button 
                onClick={onClose}
                className="px-6 py-3 border border-border rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-surface transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-8 py-3 bg-accent text-bg rounded-xl text-[11px] font-bold uppercase tracking-[2px] flex items-center gap-2 hover:bg-accent/80 transition-all shadow-xl shadow-accent/20"
              >
                <Save size={16} /> Save Changes
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
