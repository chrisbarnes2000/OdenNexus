import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ExternalLink, 
  Globe, 
  FileText, 
  Edit2, 
  ChevronRight, 
  Database, 
  Link as LinkIcon, 
  Mail,
  Plus,
  Trash2,
  Activity,
  Zap,
  ArrowUpRight,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  GitMerge,
  ArrowRight,
  Layers,
  Maximize2,
  Info,
  Terminal
} from 'lucide-react';
import { NodeData, ProjectData, NodeType } from '../../shared/types';
import { PHASES, COLORS, getNodeColor } from '../../shared/constants';
import SmartText from '../../shared/components/intelligence/SmartText';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getNodeMetrics } from '../../shared/services/metrics';
import { resynthesizeNodeDescription } from '../../shared/services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import ResizeHandle from '../../shared/components/layout/ResizeHandle';

import { updateSidebarWidth } from '../../shared/utils/layoutUtils';

interface NodePanelProps {
  node?: NodeData;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onGoToSection: (id: string) => void;
  onEditNode: (id: string) => void;
  onEditDoc: (id: string) => void;
  onDraftRequest: (node: NodeData) => void;
  onLogCorrespondence: (node: NodeData) => void;
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function NodePanel({ 
  node, 
  onClose, 
  onSelectNode, 
  onGoToSection, 
  onEditNode, 
  onEditDoc, 
  onDraftRequest,
  onLogCorrespondence,
  project,
  setProject
}: NodePanelProps) {
  if (!node) return null;

  const [isResynthesizing, setIsResynthesizing] = React.useState(false);
  const [isFullScreen, setIsFullScreen] = React.useState(false);
  const [showInfo, setShowInfo] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'review' | 'json' | 'xml'>('review');

  const panelWidth = project.settings.layout?.widths?.nodePanel || project.settings?.nodePanelWidth || 600;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'nodePanel', width);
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

  const metrics = getNodeMetrics(node, project);

  const phase = PHASES.find(p => p.id === node.phaseId);
  const section = phase?.fields.find(f => f.id === node.sectionId);
  
  const linkedDocs = project.documents.filter(d => d.nodeIds.includes(node.id));
  const linkedSources = project.sources.filter(s => 
    node.sources.some(ns => ns.url === s.url) || 
    (node.description && s.url && (node.description || "").toLowerCase().includes((s.url || "").toLowerCase()))
  );
  
  const backlinks = project.nodes.filter(n => 
    n.id !== node.id && n.description && node.label && (n.description || "").toLowerCase().includes((node.label || "").toLowerCase())
  );

  const [isAddingLink, setIsAddingLink] = React.useState(false);
  const [linkSearch, setLinkSearch] = React.useState('');
  const [newEdge, setNewEdge] = React.useState({ to: '', label: '' });

  const filteredNodes = project.nodes
    .filter(n => n.id !== node.id && (n.label || "").toLowerCase().includes((linkSearch || "").toLowerCase()))
    .slice(0, 5);

  const toggleSource = (sourceTitle: string, sourceUrl: string) => {
    const isLinked = node.sources.some(s => s.label === sourceTitle);
    
    setProject(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => {
        if (n.id !== node.id) return n;
        const newSources = isLinked 
          ? n.sources.filter(s => s.label !== sourceTitle)
          : [...n.sources, { label: sourceTitle, url: sourceUrl || '' }];
        return { ...n, sources: newSources };
      })
    }));
  };

  const handleResynthesize = async () => {
    setIsResynthesizing(true);
    try {
      const newDesc = await resynthesizeNodeDescription(project, node.id);
      setProject(prev => ({
        ...prev,
        nodes: prev.nodes.map(n => n.id === node.id ? { ...n, description: newDesc } : n)
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsResynthesizing(false);
    }
  };

  const addEdge = () => {
    if (!newEdge.to) return;
    setProject(prev => ({
      ...prev,
      edges: [...prev.edges, { 
        from: node.id, 
        to: newEdge.to, 
        label: newEdge.label || 'Connected', 
        type: 'other', 
        weight: 2 
      }]
    }));
    setIsAddingLink(false);
    setNewEdge({ to: '', label: '' });
  };

  const removeEdge = (idx: number) => {
    setProject(prev => ({
      ...prev,
      edges: prev.edges.filter((_, i) => i !== idx)
    }));
  };

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      style={{ width: isFullScreen ? '100vw' : `${panelWidth}px`, maxWidth: '100vw' }}
      className="fixed top-0 right-0 h-full bg-panel border-l border-border overflow-y-auto z-[180] shadow-2xl custom-scrollbar"
    >
      {!isFullScreen && (
        <ResizeHandle 
          onResize={handleResize} 
          initialWidth={panelWidth} 
          minWidth={400}
          maxWidth={window.innerWidth * 0.9}
        />
      )}
      {/* Sticky Header */}
      <div className="sticky top-0 z-[30] bg-panel/95 backdrop-blur-md border-b border-border p-6 shadow-sm">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-[10px] tracking-[2px] uppercase font-bold" style={{ color: getNodeColor(node.type) }}>
                {node.type}
              </div>
              <div className={cn(
                "text-[8px] px-1.5 py-0.5 rounded uppercase font-bold tracking-widest",
                node.placeholder ? "bg-[#a04040]/20 text-[#a04040]" : "bg-accent/20 text-accent font-bold"
              )}>
                {node.placeholder ? "GAP / HUNCH" : "VERIFIED"}
              </div>
            </div>
            <h3 className="text-[20px] font-serif leading-tight truncate">{node.label}</h3>
            {node.date && <div className="text-[11px] font-mono text-muted italic mt-0.5">{node.date}</div>}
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
            <button onClick={onClose} className="p-2 -mr-2 text-muted hover:text-[#a04040] transition-colors flex-shrink-0">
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
              className="overflow-hidden mt-4"
            >
              <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl text-[10px] text-accent font-bold uppercase tracking-widest leading-relaxed">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck size={12} />
                  <span>Analytical Insight Panel</span>
                </div>
                Contextual metadata and relational mapping for the selected entity. Use resynthesis to generate fresh analysis.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={cn("p-6 space-y-6 pb-20", viewMode !== 'review' && "p-0 h-full overflow-hidden")}>
        {viewMode === 'review' ? (
          <>
        {/* Quality Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-bg/40 border border-border rounded-xl p-3">
             <div className="text-[8px] uppercase font-bold text-muted mb-1 tracking-widest">Connectivity</div>
             <div className="text-[14px] font-mono font-bold text-text">{metrics.connectivity} Linked</div>
          </div>
          <div className="bg-bg/40 border border-border rounded-xl p-3">
             <div className="text-[8px] uppercase font-bold text-muted mb-1 tracking-widest">Integrity</div>
             <div className="flex items-center gap-1.5">
                {metrics.healthScore > 80 ? <ShieldCheck size={12} className="text-accent" /> : <ShieldAlert size={12} className="text-[#a04040]" />}
                <div className="text-[14px] font-mono font-bold text-text">{metrics.healthScore}%</div>
             </div>
          </div>
        </div>

        <div className="bg-bg/50 p-4 rounded-xl border border-border/30">
          <div className="flex items-center justify-between mb-3 border-b border-border/50 pb-2">
            <div className="text-[10px] uppercase tracking-widest text-muted font-bold flex items-center gap-1.5">
              <Database size={10} /> Contextual Analysis
            </div>
            <button 
              onClick={handleResynthesize}
              disabled={isResynthesizing}
              className="p-1 text-accent hover:bg-accent/10 rounded transition-all"
              title="Resynthesize Description"
            >
              <RefreshCw size={12} className={isResynthesizing ? 'animate-spin' : ''} />
            </button>
          </div>
          
          <div className="relative">
            {isResynthesizing && (
              <div className="absolute inset-0 bg-bg/60 backdrop-blur-[2px] flex items-center justify-center z-10 rounded">
                <div className="text-[9px] font-bold text-accent animate-pulse uppercase tracking-[2px]">Neural Synthesis...</div>
              </div>
            )}
            <SmartText text={node.description} project={project} onSelectNode={onSelectNode} />
          </div>

          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/30">
            <button 
              onClick={() => onEditNode(node.id)}
              className="text-[9px] text-accent hover:underline flex items-center gap-1 uppercase font-bold tracking-widest"
            >
              <Edit2 size={10} /> Edit Record
            </button>
            {node.placeholder && (
              <button 
                onClick={() => onDraftRequest(node)}
                className="text-[9px] text-accent hover:underline flex items-center gap-1 uppercase font-bold tracking-widest"
              >
                <Mail size={10} /> FOIA Draft
              </button>
            )}
            <button 
              onClick={handleResynthesize}
              disabled={isResynthesizing}
              className="text-[9px] text-accent hover:underline flex items-center gap-1 uppercase font-bold tracking-widest disabled:opacity-50"
            >
              <Zap size={10} /> Resynthesize
            </button>
          </div>
        </div>

        {/* Unified Nexus & Evidence Section */}
        <div className="space-y-4">
          <div className="text-[10px] uppercase tracking-widest text-muted font-bold flex items-center gap-1.5">
            <GitMerge size={12} className="text-accent" /> Structural Nexus & Evidence
          </div>

          <div className="bg-bg/30 border border-border rounded-2xl overflow-hidden">
            {/* Connection Manager */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-4">
                 <div className="text-[9px] uppercase font-bold text-accent/80 tracking-widest flex items-center gap-1.5">
                   <LinkIcon size={10} /> Active Relationships
                 </div>
                 <button 
                   onClick={() => setIsAddingLink(!isAddingLink)}
                   className="p-1 px-2 bg-accent/5 hover:bg-accent/10 border border-accent/20 rounded text-[9px] font-bold text-accent flex items-center gap-1 transition-all"
                 >
                   <Plus size={10} /> Link Entity
                 </button>
              </div>

              {isAddingLink && (
                <div className="mb-4 p-3 bg-bg border border-accent/20 rounded-xl space-y-3 shadow-inner">
                  <div className="space-y-1">
                    <input 
                      type="text"
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-[11px] outline-none focus:border-accent"
                      placeholder="Find target entity..."
                      value={linkSearch}
                      onChange={e => setLinkSearch(e.target.value)}
                    />
                    {linkSearch && filteredNodes.length > 0 && (
                      <div className="max-h-[140px] overflow-y-auto border border-border rounded-lg bg-panel shadow-2xl mt-1 scrollbar-hide">
                        {filteredNodes.map(n => (
                          <button 
                            key={n.id}
                            onClick={() => {
                              setNewEdge(prev => ({ ...prev, to: n.id }));
                              setLinkSearch(n.label);
                            }}
                            className={cn(
                              "w-full text-left px-3 py-2.5 text-[11px] hover:bg-accent/10 transition-colors flex items-center justify-between border-b border-border last:border-0",
                              newEdge.to === n.id ? "bg-accent/20 text-accent font-bold" : "text-muted"
                            )}
                          >
                            <span>{n.label}</span>
                            <span className="text-[8px] opacity-40 uppercase bg-bg px-1 rounded">{n.type}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <input 
                    type="text"
                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-[11px] outline-none transition-all focus:border-accent"
                    placeholder="Describe relationship (e.g. Funding, Directs...)"
                    value={newEdge.label}
                    onChange={e => setNewEdge(prev => ({ ...prev, label: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { addEdge(); setLinkSearch(''); }}
                      disabled={!newEdge.to}
                      className="flex-1 py-2 bg-accent text-bg text-[10px] font-bold uppercase tracking-wider rounded-lg disabled:opacity-30 transition-all active:scale-95"
                    >
                      Establish Nexus
                    </button>
                    <button 
                      onClick={() => { setIsAddingLink(false); setLinkSearch(''); }}
                      className="px-4 py-2 border border-border text-muted text-[10px] font-bold uppercase rounded-lg hover:border-accent/40"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 max-h-[250px] overflow-y-auto no-scrollbar">
                {project.edges.length === 0 && <div className="text-[10px] italic text-muted opacity-40 py-2">No active relationships mapped.</div>}
                {project.edges.map((e, idx) => {
                  if (e.from !== node.id && e.to !== node.id) return null;
                  const isOutgoing = e.from === node.id;
                  const otherId = isOutgoing ? e.to : e.from;
                  const otherNode = project.nodes.find(n => n.id === otherId);
                  if (!otherNode) return null;
                  
                  return (
                    <div key={`${e.from}-${e.to}-${idx}`} className="flex items-center justify-between p-2.5 bg-bg/40 border border-border/40 rounded-lg group hover:border-accent/30 transition-all">
                      <div 
                        className="flex items-center gap-3 overflow-hidden cursor-pointer flex-1"
                        onClick={() => onSelectNode(otherNode.id)}
                      >
                        <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", isOutgoing ? "bg-accent shadow-[0_0_5px_rgba(var(--accent-rgb),0.4)]" : "bg-muted")} />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[11px] font-bold truncate group-hover:text-accent transition-colors">{otherNode.label}</span>
                          <span className="text-[9px] text-muted font-mono uppercase tracking-tighter mt-0.5">
                            {isOutgoing ? 'OUTBOUND' : 'INBOUND'} | {e.label}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={(ev) => { ev.stopPropagation(); removeEdge(idx); }}
                        className="p-1 text-muted hover:text-[#a04040] opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Evidence Anchors */}
            <div className="p-4 bg-accent/[0.01]">
              <div className="text-[9px] uppercase font-bold text-accent/80 tracking-widest mb-3 flex items-center gap-1.5">
                <ShieldCheck size={10} /> Evidence Traceability
              </div>
              
              <div className="space-y-3">
                {linkedDocs.map(doc => (
                  <div key={doc.id} className="bg-bg/40 border border-border rounded-xl overflow-hidden group hover:border-accent/40 transition-all">
                    <button 
                      onClick={() => onEditDoc(doc.id)}
                      className="w-full text-left p-0 border-b border-border/50 flex flex-col group hover:bg-accent/5 transition-all"
                    >
                      {doc.imageData && doc.mimeType?.startsWith('image/') && (
                        <div className="w-full aspect-[2/1] bg-surface/50 border-b border-border/30 overflow-hidden relative">
                          <img 
                            src={doc.imageData} 
                            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all opacity-60 group-hover:opacity-100" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent opacity-60" />
                        </div>
                      )}
                      <div className="p-3 flex items-center justify-between w-full">
                        <div className="flex flex-col min-w-0">
                          <span className="text-[10px] font-bold text-accent/70 uppercase tracking-widest mb-0.5">{doc.category}</span>
                          <span className="text-[13px] font-serif font-medium truncate pr-2">{doc.title}</span>
                        </div>
                        <ArrowUpRight size={14} className="text-muted group-hover:text-accent transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </div>
                    </button>
                    {doc.description && (
                      <div className="px-3 py-2 text-[10px] text-muted italic leading-relaxed bg-bg/20 font-serif">
                        "{(doc.description.length > 150 ? doc.description.substring(0, 150) + '...' : doc.description)}"
                      </div>
                    )}
                  </div>
                ))}

                {linkedDocs.length === 0 && <div className="text-[10px] italic text-muted opacity-40 py-2">No documents currently anchored to this entity.</div>}
              </div>

              {/* Source Quick Links */}
              <div className="mt-4 pt-4 border-t border-border/50 space-y-3">
                <div className="text-[9px] uppercase font-bold text-muted tracking-widest">Digital Archive Source</div>
                <div className="flex flex-wrap gap-2">
                  {project.sources.map(src => {
                    const isLinked = node.sources.some(s => s.label === src.title);
                    return (
                      <button 
                        key={src.id}
                        onClick={() => toggleSource(src.title, src.url || '')}
                        className={cn(
                          "px-2.5 py-1.5 rounded-lg text-[9px] font-bold border transition-all flex items-center gap-1.5",
                          isLinked ? "bg-accent/20 border-accent text-accent" : "bg-bg/40 border-border text-muted hover:border-accent/40"
                        )}
                      >
                        <Globe size={10} />
                        {src.title}
                        {isLinked && <ShieldCheck size={10} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {phase && (
          <div className="bg-panel border border-border/50 p-4 rounded-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-all">
              <Layers size={48} />
            </div>
            <div className="relative z-10">
              <div className="text-[10px] uppercase tracking-[2px] text-accent mb-2 font-bold flex items-center gap-1.5">
                <Zap size={10} className="animate-pulse" /> Methodology Anchor
              </div>
              <div className="text-[11px] font-bold text-text mb-1 uppercase tracking-wider">{phase.num}: {phase.title}</div>
              {section && (
                <div className="text-[13px] font-serif font-medium mb-3 italic opacity-80 leading-snug text-text"> {section.label} </div>
              )}
              <button 
                onClick={() => onGoToSection(phase.id)}
                className="text-[10px] text-accent/80 hover:text-accent hover:underline flex items-center gap-1.5 uppercase font-bold tracking-widest transition-all"
              >
                Inspect Blueprint Phase <ArrowRight size={12} />
              </button>
            </div>
          </div>
        )}

        {backlinks.length > 0 && (
          <div className="pt-2">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-3 font-bold flex items-center gap-1.5">
              <Activity size={10} /> Implicit Narrative Links
            </div>
            <div className="flex flex-wrap gap-2">
              {backlinks.map(n => (
                <button 
                  key={n.id}
                  onClick={() => onSelectNode(n.id)}
                  className="text-[10px] bg-bg/40 border border-border px-2.5 py-1.5 rounded-lg hover:border-accent transition-all flex items-center gap-2 group"
                >
                  <span className="text-muted group-hover:text-accent font-bold"> {n.label} </span>
                  <ArrowUpRight size={10} className="text-muted/40 group-hover:text-accent" />
                </button>
              ))}
            </div>
          </div>
        )}
          </>
        ) : (
          <div className="h-full flex flex-col pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                 <Terminal size={14} /> {viewMode} Source
              </div>
              <button 
                onClick={() => {
                  const text = viewMode === 'json' ? JSON.stringify(node, null, 2) : toXml(node, 'Node');
                  navigator.clipboard.writeText(text);
                }}
                className="text-[9px] font-bold uppercase text-muted hover:text-accent transition-colors"
              >
                Copy to Clipboard
              </button>
            </div>
            <pre className="flex-1 bg-black/40 p-6 rounded-2xl border border-border text-[11px] font-mono text-muted overflow-auto select-text">
              {viewMode === 'json' 
                ? JSON.stringify(node, null, 2)
                : toXml(node, 'Node')
              }
            </pre>
          </div>
        )}
      </div>
    </motion.div>
  );
}
