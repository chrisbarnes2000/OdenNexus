import React from 'react';
import { 
  X, 
  Fingerprint, 
  Book, 
  Check, 
  Lock, 
  Unlock, 
  Trash2,
  Maximize2,
  Info,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NodeData, ProjectData, NodeType } from '../../types';
import { COLORS, PHASES } from '../../constants';
import { cn, extractYear, sanitizeTemporalDate, inferLegalType } from '../../lib/utils';
import ResizeHandle from '../layout/ResizeHandle';
import { updateSidebarWidth } from '../../utils/layoutUtils';

interface EntityEditorDrawerProps {
  editingNodeId: string | null;
  onClose: () => void;
  newNode: Partial<NodeData>;
  setNewNode: React.Dispatch<React.SetStateAction<Partial<NodeData>>>;
  sourceInput: string;
  setSourceInput: React.Dispatch<React.SetStateAction<string>>;
  project: ProjectData;
  onSave: () => void;
  onDelete: (id: string) => void;
  onToggleLock: (id: string) => void;
  registryMessage: { text: string, type: 'success' | 'error' } | null;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function EntityEditorDrawer({
  editingNodeId,
  onClose,
  newNode,
  setNewNode,
  sourceInput,
  setSourceInput,
  project,
  onSave,
  onDelete,
  onToggleLock,
  registryMessage,
  setProject
}: EntityEditorDrawerProps) {
  const [isFullScreen, setIsFullScreen] = React.useState(false);
  const [showInfo, setShowInfo] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'review' | 'json' | 'xml'>('review');

  const panelWidth = project.settings.layout?.widths?.entityEditor || project.settings?.nodePanelWidth || 640;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'entityEditor', width);
  };

  const getSourceData = () => {
    if (!newNode) return null;
    return {
      ...newNode,
      sources: sourceInput.trim() ? sourceInput.split('\n').map(line => {
        const [label, url] = line.split('|').map(s => s.trim());
        return { label: label || line, url: url || '' };
      }) : []
    };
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
  
  return (
    <AnimatePresence>
      {editingNodeId && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-bg/40 backdrop-blur-[2px] z-[145]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-y-0 right-0 bg-panel border-l border-border z-[150] shadow-2xl flex flex-col"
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
            <div className="p-6 border-b border-border flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                     <Fingerprint size={16} />
                  </div>
                  <div>
                     <h3 className="text-[14px] font-bold uppercase tracking-widest text-text"> {editingNodeId === 'NEW' ? 'Register Entity' : 'Entity Audit & Update'}</h3>
                     <div className="text-[9px] text-muted font-bold tracking-widest uppercase opacity-40">Identity Reconciliation</div>
                  </div>
               </div>
               <div className="flex items-center gap-1">
                 <div className="flex items-center bg-bg/50 rounded-lg p-0.5 mr-2">
                    {(['review', 'json', 'xml'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setViewMode(mode)}
                        className={cn(
                          "px-2 py-1 text-[8px] font-bold uppercase tracking-tighter rounded transition-all",
                          viewMode === mode ? "bg-accent text-bg" : "text-muted hover:text-text"
                        )}
                      >
                        {mode}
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
                 <button onClick={onClose} className="p-2 hover:text-[#a04040] transition-colors"><X size={20} /></button>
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
                      <Fingerprint size={12} />
                      <span>Registry Management Protocol</span>
                    </div>
                    Global registry management. Standardize entity identities and reconcile conflicting data from multiple sources. Ensure confidence alignment across all nodes.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
               {viewMode === 'review' ? (
                <div className="space-y-6">
                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Entity Identification</label>
                     <input 
                       type="text"
                       className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[16px] font-bold text-text outline-none focus:border-accent transition-all"
                       placeholder="LABEL..."
                       value={newNode.label || ''}
                       onChange={e => {
                         const val = e.target.value;
                         setNewNode(prev => {
                            const next = { ...prev, label: val };
                            if (!next.date || next.date.trim() === "" || next.date.length === 4) {
                               const found = sanitizeTemporalDate(val);
                               if (found && found.length >= (next.date?.length || 0)) {
                                  next.date = found;
                               }
                            }
                            const inferred = inferLegalType(val);
                            if (inferred && (!next.type || next.type === 'actor')) {
                               next.type = inferred;
                            }
                            return next;
                         });
                       }}
                     />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Systemic Type</label>
                        <select 
                           className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold uppercase text-text outline-none focus:border-accent transition-all"
                           value={newNode.type || 'actor'}
                           onChange={e => setNewNode(prev => ({ ...prev, type: e.target.value as NodeType }))}
                        >
                           {Object.keys(COLORS).map(type => (
                             <option key={type} value={type}>{type}</option>
                           ))}
                        </select>
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Integrity State</label>
                        <select 
                           className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold uppercase text-text outline-none focus:border-accent transition-all"
                           value={newNode.placeholder ? 'hunch' : 'verified'}
                           onChange={e => setNewNode(prev => ({ ...prev, placeholder: e.target.value === 'hunch' }))}
                        >
                           <option value="verified">VERIFIED DATA</option>
                           <option value="hunch">METHODOLOGY GAP / HUNCH</option>
                        </select>
                     </div>
                  </div>

                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Narrative Context</label>
                     <textarea 
                       className="w-full bg-surface border border-border rounded-xl px-4 py-4 text-[14px] leading-relaxed text-text outline-none focus:border-accent transition-all min-h-[120px] resize-none"
                       placeholder="Enter contextual background..."
                       value={newNode.description || ''}
                       onChange={e => {
                          const val = e.target.value;
                          setNewNode(prev => {
                             const next = { ...prev, description: val };
                             if (!next.date || next.date.trim() === "" || next.date.length === 4) {
                                const found = sanitizeTemporalDate(val);
                                if (found && found.length >= (next.date?.length || 0)) {
                                   next.date = found;
                                }
                             }
                             return next;
                          });
                       }}
                     />
                  </div>

                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Evidence Anchors (Sources)</label>
                     <div className="space-y-4">
                        <textarea 
                          className="w-full bg-surface border border-border rounded-xl px-4 py-4 text-[13px] font-mono leading-relaxed text-text outline-none focus:border-accent transition-all min-h-[80px] resize-none"
                          placeholder="Label | URL (one per line)"
                          value={sourceInput}
                          onChange={e => setSourceInput(e.target.value)}
                        />
                        
                        {project.sources.length > 0 && (
                          <div className="space-y-2">
                             <label className="text-[9px] font-bold uppercase tracking-[1px] text-accent/60 px-1">Link Existing Document</label>
                             <div className="flex flex-wrap gap-2">
                                {project.sources.map(s => {
                                   const isLinked = sourceInput.includes(s.title);
                                   return (
                                      <button 
                                        key={s.id}
                                        type="button"
                                        onClick={() => {
                                           if (isLinked) {
                                              setSourceInput(prev => prev.split('\n').filter(line => !line.includes(s.title)).join('\n'));
                                           } else {
                                              const newLine = `${s.title} | ${s.url || ''}`;
                                              setSourceInput(prev => prev ? `${prev}\n${newLine}` : newLine);
                                           }
                                        }}
                                        className={cn(
                                           "px-3 py-1 rounded-full text-[9px] font-bold border transition-all flex items-center gap-1.5",
                                           isLinked ? "bg-accent/20 border-accent text-accent" : "border-border text-muted hover:border-accent/40"
                                        )}
                                      >
                                         <Book size={10} />
                                         {s.title}
                                         {isLinked && <Check size={10} />}
                                      </button>
                                   );
                                })}
                             </div>
                          </div>
                        )}
                     </div>
                     <p className="text-[9px] text-muted italic">Format: Source Label | https://example.com</p>
                  </div>

                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Methodology Mapping</label>
                     <select 
                       className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] uppercase text-text outline-none focus:border-accent transition-all"
                       value={newNode.phaseId || ''}
                       onChange={e => setNewNode(prev => ({ ...prev, phaseId: e.target.value }))}
                     >
                       <option value="">UNCATEGORIZED</option>
                       {PHASES.map(p => (
                         <option key={p.id} value={p.id}>{p.num}: {p.title}</option>
                       ))}
                     </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Temporal Date</label>
                        <input 
                          type="text"
                          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold text-text outline-none focus:border-accent transition-all"
                          placeholder="e.g. 2024-05-12"
                          value={newNode.date || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, date: e.target.value }))}
                        />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Confidence Level</label>
                        <select 
                           className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold uppercase text-text outline-none focus:border-accent transition-all"
                           value={newNode.confidence || 'medium'}
                           onChange={e => setNewNode(prev => ({ ...prev, confidence: e.target.value as any }))}
                        >
                           <option value="high">HIGH CONFIDENCE</option>
                           <option value="medium">MEDIUM / PROBABLE</option>
                           <option value="low">LOW / SPECULATIVE</option>
                        </select>
                     </div>
                  </div>

                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Alias Variants (Internal Name Variations)</label>
                     <div className="flex flex-wrap gap-2 mb-2 min-h-[24px] p-2 bg-bg/30 border border-dashed border-border rounded-xl">
                        {(newNode.aliases || []).map(alias => (
                           <motion.div 
                             initial={{ scale: 0.8, opacity: 0 }}
                             animate={{ scale: 1, opacity: 1 }}
                             key={alias} 
                             className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-[10px] font-bold uppercase italic shadow-sm"
                           >
                              {alias}
                              <button onClick={() => setNewNode(prev => ({ ...prev, aliases: (prev.aliases || []).filter(a => a !== alias) }))} className="hover:text-[#a04040] transition-colors">
                                 <X size={10} />
                              </button>
                           </motion.div>
                        ))}
                        {(newNode.aliases || []).length === 0 && <span className="text-[9px] text-muted opacity-40 italic py-1 px-1">No variants recorded.</span>}
                     </div>
                     <input 
                       type="text"
                       className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold text-text outline-none focus:border-accent transition-all ring-accent/0 focus:ring-1 ring-inset"
                       placeholder="Add variant name (press Enter or comma)..."
                       onKeyDown={e => {
                          if (e.key === ',' || e.key === 'Enter') {
                             e.preventDefault();
                             const val = e.currentTarget.value.trim().replace(/^,|,$/g, '');
                             if (val && !(newNode.aliases || []).includes(val)) {
                                setNewNode(prev => ({ ...prev, aliases: [...(prev.aliases || []), val] }));
                                e.currentTarget.value = '';
                             }
                          }
                       }}
                       onBlur={e => {
                          const val = e.target.value.trim().replace(/^,|,$/g, '');
                          if (val && !(newNode.aliases || []).includes(val)) {
                             setNewNode(prev => ({ ...prev, aliases: [...(prev.aliases || []), val] }));
                             e.target.value = '';
                          }
                       }}
                       onChange={e => {
                          if (e.target.value.includes(',')) {
                             const vals = e.target.value.split(',').map(v => v.trim()).filter(Boolean);
                             const newVals = vals.filter(v => !(newNode.aliases || []).includes(v));
                             if (newVals.length > 0) {
                                setNewNode(prev => ({ ...prev, aliases: [...(prev.aliases || []), ...newVals] }));
                                e.target.value = '';
                             }
                          }
                       }}
                     />
                  </div>

                  <div className="flex flex-col gap-2">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Integrity Tags (Classification)</label>
                     <div className="flex flex-wrap gap-2 mb-2 min-h-[24px] p-2 bg-bg/30 border border-dashed border-border rounded-xl">
                        {(newNode.tags || []).map(tag => (
                           <motion.div 
                             initial={{ scale: 0.8, opacity: 0 }}
                             animate={{ scale: 1, opacity: 1 }}
                             key={tag} 
                             className="flex items-center gap-1.5 px-2.5 py-1 bg-accent/10 text-accent border border-accent/20 rounded-lg text-[10px] font-bold uppercase shadow-sm"
                           >
                              {tag}
                              <button onClick={() => setNewNode(prev => ({ ...prev, tags: (prev.tags || []).filter(t => t !== tag) }))} className="hover:text-[#a04040] transition-colors">
                                 <X size={10} />
                              </button>
                           </motion.div>
                        ))}
                        {(newNode.tags || []).length === 0 && <span className="text-[9px] text-muted opacity-40 italic py-1 px-1">No active tags.</span>}
                     </div>
                     <input 
                       type="text"
                       className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold text-text outline-none focus:border-accent transition-all ring-accent/0 focus:ring-1 ring-inset"
                       placeholder="Add classification tag (press Enter or comma)..."
                       onKeyDown={e => {
                          if (e.key === ',' || e.key === 'Enter') {
                             e.preventDefault();
                             const val = e.currentTarget.value.trim().replace(/^,|,$/g, '');
                             if (val && !(newNode.tags || []).includes(val)) {
                                setNewNode(prev => ({ ...prev, tags: [...(prev.tags || []), val] }));
                                e.currentTarget.value = '';
                             }
                          }
                       }}
                       onBlur={e => {
                          const val = e.target.value.trim().replace(/^,|,$/g, '');
                          if (val && !(newNode.tags || []).includes(val)) {
                             setNewNode(prev => ({ ...prev, tags: [...(prev.tags || []), val] }));
                             e.target.value = '';
                          }
                       }}
                       onChange={e => {
                          if (e.target.value.includes(',')) {
                             const vals = e.target.value.split(',').map(v => v.trim()).filter(Boolean);
                             const newVals = vals.filter(v => !(newNode.tags || []).includes(v));
                             if (newVals.length > 0) {
                                setNewNode(prev => ({ ...prev, tags: [...(prev.tags || []), ...newVals] }));
                                e.target.value = '';
                             }
                          }
                       }}
                     />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Specific Event Type</label>
                        <input 
                          type="text"
                          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold text-text outline-none focus:border-accent transition-all"
                          placeholder="e.g. Transaction, Meeting..."
                          value={newNode.eventType || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, eventType: e.target.value }))}
                        />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Sentiment / Tone</label>
                        <input 
                          type="text"
                          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-[12px] font-bold text-text outline-none focus:border-accent transition-all"
                          placeholder="e.g. Hostile, Collaborative..."
                          value={newNode.sentiment || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, sentiment: e.target.value }))}
                        />
                     </div>
                  </div>

                  {editingNodeId !== 'NEW' && editingNodeId && (
                     <div className="pt-8 border-t border-border flex flex-col gap-4">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-muted">Archival Actions</div>
                        <div className="flex gap-4">
                           <button 
                             onClick={() => onToggleLock(editingNodeId)}
                             className={cn(
                                "flex-1 py-3 border rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all",
                                newNode.isLocked ? "bg-accent/10 border-accent text-accent" : "border-border text-muted hover:border-accent hover:text-accent"
                             )}
                           >
                              {newNode.isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                              {newNode.isLocked ? "PROTECTED" : "PROTECT RECORD"}
                           </button>
                           <button 
                             onClick={() => onDelete(editingNodeId)}
                             className="flex-1 py-3 border border-[#a04040]/30 text-[#a04040] hover:bg-[#a04040]/10 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                           >
                              <Trash2 size={14} />
                              RETIRE ENTITY
                           </button>
                        </div>
                     </div>
                  )}
               </div>
               ) : (
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                       <Terminal size={14} /> {viewMode} Source
                    </div>
                    <button 
                      onClick={() => {
                        const text = viewMode === 'json' ? JSON.stringify(getSourceData(), null, 2) : toXml(getSourceData(), 'Node');
                        navigator.clipboard.writeText(text);
                      }}
                      className="text-[9px] font-bold uppercase text-muted hover:text-accent transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                  </div>
                  <pre className="flex-1 bg-black/40 p-6 rounded-2xl border border-border text-[11px] font-mono text-muted overflow-auto select-text">
                    {viewMode === 'json' 
                      ? JSON.stringify(getSourceData(), null, 2)
                      : toXml(getSourceData(), 'Node')
                    }
                  </pre>
                </div>
               )}
            </div>

            <div className="p-8 border-t border-border bg-surface/30">
               {registryMessage && (
                 <motion.div 
                   initial={{ opacity: 0, y: 5 }}
                   animate={{ opacity: 1, y: 0 }}
                   className={cn(
                     "mb-4 p-3 rounded-lg text-[11px] font-bold text-center uppercase tracking-widest",
                     registryMessage.type === 'success' ? "bg-accent/20 text-accent" : "bg-[#a04040]/20 text-[#a04040]"
                   )}
                 >
                   {registryMessage.text}
                 </motion.div>
               )}
               <button 
                 onClick={onSave}
                 disabled={!!registryMessage}
                 className="w-full py-4 bg-accent text-bg text-[12px] font-bold uppercase tracking-[3px] rounded-2xl shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
               >
                 {editingNodeId === 'NEW' ? 'Finalize Registration' : 'Update Global Registry'}
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
