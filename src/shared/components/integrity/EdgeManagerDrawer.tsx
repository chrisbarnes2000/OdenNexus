import React, { useState } from 'react';
import { 
  X, 
  Link as LinkIcon, 
  ArrowRight, 
  Trash2,
  Maximize2,
  Info,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectData, EdgeData } from '../../types';
import { cn } from '../../lib/utils';
import { updateSidebarWidth } from '../../utils/layoutUtils';
import ResizeHandle from '../layout/ResizeHandle';

interface EdgeManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  registryMessage: { text: string, type: 'success' | 'error' } | null;
  setRegistryMessage: React.Dispatch<React.SetStateAction<{ text: string, type: 'success' | 'error' } | null>>;
}

export default function EdgeManagerDrawer({
  isOpen,
  onClose,
  project,
  setProject,
  registryMessage,
  setRegistryMessage
}: EdgeManagerDrawerProps) {
  const [edgeSearch, setEdgeSearch] = useState({ from: '', to: '' });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [viewMode, setViewMode] = useState<'review' | 'json' | 'xml'>('review');

  const panelWidth = project.settings.layout?.widths?.edgeManager || project.settings?.nodePanelWidth || 600;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'edgeManager', width);
  };

  const toXml = (obj: any, rootName: string) => {
    const content = Array.isArray(obj) 
      ? obj.map(item => `  <item>${JSON.stringify(item)}</item>`).join('\n')
      : Object.entries(obj)
          .map(([key, val]) => {
            const tagValue = typeof val === 'object' ? JSON.stringify(val) : String(val);
            return `  <${key}>${tagValue}</${key}>`;
          })
          .join('\n');
    return `<${rootName}>\n${content}\n</${rootName}>`;
  };

  const [newEdge, setNewEdge] = useState<Partial<EdgeData>>({
    from: '',
    to: '',
    type: 'other',
    label: '',
    weight: 2,
  });

  const handleCreateEdge = () => {
    if (!newEdge.from || !newEdge.to) return;

    setProject(prev => ({
       ...prev,
       edges: [...prev.edges, { 
          from: newEdge.from!, 
          to: newEdge.to!, 
          label: newEdge.label || '', 
          type: 'other', 
          weight: 2 
       }]
    }));
    setRegistryMessage({ text: "Nexus Link Established", type: 'success' });
    setTimeout(() => setRegistryMessage(null), 2000);
    setNewEdge({ from: '', to: '', label: '', type: 'other', weight: 2 });
    setEdgeSearch({ from: '', to: '' });
  };

  const handleDeleteEdge = (index: number) => {
    setProject(prev => ({
       ...prev,
       edges: prev.edges.filter((_, i) => i !== index)
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
                     <LinkIcon size={16} />
                  </div>
                  <div>
                     <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Relational Link Manager</h3>
                     <div className="text-[9px] text-muted font-bold tracking-widest uppercase opacity-40">Global Edge Inventory</div>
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
                      <LinkIcon size={12} />
                      <span>Nexus Link Protocol</span>
                    </div>
                    Manage structural connections between entities. Define relationship labels and weights to build the core network map of your investigation.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6">
               {viewMode === 'review' ? (
               <div className="space-y-4">
                  <div className="pt-2 space-y-4">
                     <div className="text-[10px] font-bold uppercase tracking-widest text-accent border-b border-accent/20 pb-2">Establish New Link</div>
                     <div className="grid grid-cols-2 gap-4">
                        {/* Searchable Source Selection */}
                        <div className="flex flex-col gap-2 relative">
                           <label className="text-[9px] font-bold uppercase text-muted px-1">Source Node</label>
                           <input 
                             type="text"
                             className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-[11px] outline-none focus:border-accent"
                             placeholder="Search..."
                             value={edgeSearch.from}
                             onChange={e => setEdgeSearch(prev => ({ ...prev, from: e.target.value }))}
                           />
                           {edgeSearch.from && !project.nodes.some(n => n.id === newEdge.from && n.label === edgeSearch.from) && (
                             <div className="absolute top-full left-0 right-0 z-[70] max-h-[100px] overflow-y-auto border border-border rounded bg-panel shadow-lg">
                                {project.nodes.filter(n => (n.label || '').toLowerCase().includes((edgeSearch.from || '').toLowerCase())).map(n => (
                                  <button 
                                    key={n.id}
                                    onClick={() => { setNewEdge(p => ({ ...p, from: n.id })); setEdgeSearch(p => ({ ...p, from: n.label })); }}
                                    className="w-full text-left px-3 py-1.5 text-[10px] hover:bg-accent/10 transition-colors"
                                  >
                                    {n.label}
                                  </button>
                                ))}
                             </div>
                           )}
                        </div>

                        {/* Searchable Target Selection */}
                        <div className="flex flex-col gap-2 relative">
                           <label className="text-[9px] font-bold uppercase text-muted px-1">Target Node</label>
                           <input 
                             type="text"
                             className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-[11px] outline-none focus:border-accent"
                             placeholder="Search..."
                             value={edgeSearch.to}
                             onChange={e => setEdgeSearch(prev => ({ ...prev, to: e.target.value }))}
                           />
                           {edgeSearch.to && !project.nodes.some(n => n.id === newEdge.to && n.label === edgeSearch.to) && (
                             <div className="absolute top-full left-0 right-0 z-[70] max-h-[100px] overflow-y-auto border border-border rounded bg-panel shadow-lg">
                                {project.nodes.filter(n => (n.label || '').toLowerCase().includes((edgeSearch.to || '').toLowerCase())).map(n => (
                                  <button 
                                    key={n.id}
                                    onClick={() => { setNewEdge(p => ({ ...p, to: n.id })); setEdgeSearch(p => ({ ...p, to: n.label })); }}
                                    className="w-full text-left px-3 py-1.5 text-[10px] hover:bg-accent/10 transition-colors"
                                  >
                                    {n.label}
                                  </button>
                                ))}
                             </div>
                           )}
                        </div>
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-[9px] font-bold uppercase text-muted">Relational Label</label>
                        <input 
                           type="text"
                           className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-[12px] outline-none"
                           placeholder="e.g. Employee of, Funding link..."
                           value={newEdge.label}
                           onChange={e => setNewEdge(prev => ({ ...prev, label: e.target.value }))}
                        />
                     </div>
                     <button 
                       disabled={!newEdge.from || !newEdge.to || !!registryMessage}
                       onClick={handleCreateEdge}
                       className="w-full py-3 bg-accent text-bg text-[10px] font-bold uppercase tracking-[2px] rounded-xl shadow-lg shadow-accent/20 disabled:opacity-30"
                     >
                        Establish Nexus Link
                     </button>
                  </div>

                  <div className="text-[10px] font-bold uppercase tracking-widest text-accent border-b border-accent/20 pb-2 mt-10">Active Connections</div>
                  {project.edges.length === 0 ? (
                     <div className="p-10 border border-dashed border-border rounded-xl text-center text-muted italic text-[12px]">No connections established.</div>
                  ) : (
                     <div className="space-y-2">
                        {project.edges.map((edge, idx) => {
                           const from = project.nodes.find(n => n.id === edge.from);
                           const to = project.nodes.find(n => n.id === edge.to);
                           return (
                              <div key={idx} className="p-4 bg-surface border border-border rounded-xl flex items-center justify-between group hover:border-accent/30 transition-all">
                                 <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                       <span className="text-[12px] font-bold truncate">{from?.label || 'Unknown'}</span>
                                       <ArrowRight size={10} className="text-accent" />
                                       <span className="text-[12px] font-bold truncate">{to?.label || 'Unknown'}</span>
                                    </div>
                                    <div className="text-[9px] uppercase font-bold text-accent tracking-widest">{edge.label || 'Connected'}</div>
                                 </div>
                                 <button 
                                   onClick={() => handleDeleteEdge(idx)}
                                   className="p-2 text-muted hover:text-[#a04040] opacity-0 group-hover:opacity-100 transition-all"
                                 >
                                    <Trash2 size={14} />
                                 </button>
                              </div>
                           );
                        })}
                     </div>
                  )}
               </div>
               ) : (
                <div className="h-full flex flex-col pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                       <Terminal size={14} /> {viewMode} Source
                    </div>
                    <button 
                      onClick={() => {
                        const text = viewMode === 'json' ? JSON.stringify(project.edges, null, 2) : toXml(project.edges, 'Edges');
                        navigator.clipboard.writeText(text);
                      }}
                      className="text-[9px] font-bold uppercase text-muted hover:text-accent transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                  </div>
                  <pre className="flex-1 bg-black/40 p-6 rounded-2xl border border-border text-[11px] font-mono text-muted overflow-auto select-text">
                    {viewMode === 'json' 
                      ? JSON.stringify(project.edges, null, 2)
                      : toXml(project.edges, 'Edges')
                    }
                  </pre>
                </div>
               )}
            </div>
          </motion.div>
         </>
      )}
    </AnimatePresence>
  );
}
