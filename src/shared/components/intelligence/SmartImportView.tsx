import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Sparkles, 
  FileText, 
  Loader2,
  FileSearch,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Database,
  Code,
  Eye,
  ArrowRight,
  Maximize2,
  Info
} from 'lucide-react';
import { ProjectData, NodeData, NodeType } from '../../types';
import { PHASES, COLORS, getNodeColor } from '../../constants';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SmartImportViewProps {
  importResult: {
    nodes: any[];
    edges: any[];
    summary?: string;
    context?: string;
    mergeProposals?: {
      existingNodeId: string;
      existingNodeLabel: string;
      incomingNodeIndex: number;
      incomingNodeLabel: string;
      reason: string;
    }[];
  };
  importText: string;
  importFile: any;
  isImporting: boolean;
  project: ProjectData;
  setImportResult: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onApply: () => void;
}

export default function SmartImportView({
  importResult,
  importText,
  importFile,
  isImporting,
  project,
  setImportResult,
  onClose,
  onApply
}: SmartImportViewProps) {
  const [viewMode, setViewMode] = useState<'review' | 'json'>('review');
  const [reviewingMergeId, setReviewingMergeId] = useState<number | null>(null);
  const [linkingNodeIndex, setLinkingNodeIndex] = useState<number | null>(null);
  const [linkingSearch, setLinkingSearch] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  if (!importResult) return null;

  const totalConflicts = (importResult.nodes || []).filter(n => 
    n.included !== false && 
    (project.nodes || []).some(pn => (pn.label || "").toLowerCase() === (n.label || '').toLowerCase())
  ).length;

  const totalMergeProposals = importResult.mergeProposals?.length || 0;

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-y-0 right-0 bg-bg border-l border-border z-[150] shadow-2xl flex flex-col overflow-hidden"
      style={{ width: isFullScreen ? '100vw' : (project.settings?.nodePanelWidth ? `${project.settings.nodePanelWidth * 1.5}px` : '700px'), maxWidth: '100vw' }}
    >
      <div className="p-4 border-b border-border bg-panel flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-widest text-text">Intelligent Capture Result</h3>
            <p className="text-[9px] text-muted tracking-wide uppercase font-bold">Review and verify extracted entities</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-surface/50 p-1 border border-border/50 rounded-lg hidden sm:flex">
            <button 
              onClick={() => setViewMode('review')}
              className={cn(
                "px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest transition-all",
                viewMode === 'review' ? "bg-accent text-bg" : "text-muted hover:text-text"
              )}
            >
              Review
            </button>
            <button 
              onClick={() => setViewMode('json')}
              className={cn(
                "px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest transition-all",
                viewMode === 'json' ? "bg-accent text-bg" : "text-muted hover:text-text"
              )}
            >
              JSON
            </button>
          </div>

          <div className="flex items-center gap-1">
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
      </div>

      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-accent/5 border-b border-accent/20"
          >
            <div className="p-6 text-[10px] text-accent font-bold uppercase tracking-widest leading-relaxed text-center">
              <div className="flex items-center gap-2 mb-2 justify-center">
                <Sparkles size={12} className="animate-pulse" />
                <span>Intelligent Capture Review Protocol</span>
              </div>
              Verify AI-extracted entities, relationships, and metadata. Align incoming data with your existing Source of Truth (SOT) to prevent duplication.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        {/* AI Disclaimer */}
        <div className="bg-accent/5 border border-accent/20 p-4 rounded-xl flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} className="text-accent" />
          </div>
          <div className="flex-1">
            <h4 className="text-[11px] font-bold text-accent uppercase tracking-wider mb-1">Nexus Intelligence Disclaimer</h4>
            <p className="text-[10px] text-accent/80 leading-relaxed uppercase tracking-tight">
              These entities were extracted automatically. AI can make mistakes. Verify all data against primary sources before committing.
            </p>
          </div>
        </div>

        {viewMode === 'json' ? (
          <div className="space-y-4">
            <div className="bg-[#1e1e1e] border border-border p-4 rounded-xl shadow-inner overflow-hidden">
              <pre className="text-[11px] font-mono text-green-400/90 leading-relaxed overflow-x-auto p-4 bg-black/30 rounded border border-white/5">
                {JSON.stringify({
                  summary: importResult.summary,
                  nodes: (importResult.nodes || []).filter(n => n.included !== false),
                  edges: (importResult.edges || []).filter(e => e.included !== false)
                }, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Executive Summary */}
            <div className="bg-surface border border-border p-6 rounded-xl shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FileSearch size={80} />
              </div>
              <h4 className="text-[9px] uppercase text-accent font-bold tracking-[3px] mb-3">Analytical Summary</h4>
              <p className="text-[14px] font-serif leading-relaxed text-text italic relative z-10">
                "{importResult.summary || importResult.context || 'Synthesis in progress...'}"
              </p>
            </div>

            <div className="space-y-4">
               <div className="flex items-center justify-between">
                <h4 className="text-[10px] uppercase text-muted font-bold tracking-widest">Extracted Nodes ({(importResult.nodes || []).length})</h4>
                <div className="flex gap-2">
                  {totalMergeProposals > 0 && (
                    <span className="text-[8px] px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full font-bold uppercase tracking-tighter ring-1 ring-blue-500/30">
                      {totalMergeProposals} Merges
                    </span>
                  )}
                  {totalConflicts > 0 && (
                    <span className="text-[8px] px-2 py-0.5 bg-accent/20 text-accent rounded-full font-bold uppercase tracking-tighter ring-1 ring-accent/30">
                      {totalConflicts} Conflicts
                    </span>
                  )}
                </div>
               </div>

               <div className="space-y-3">
                  {(importResult.nodes || []).map((n, i) => {
                    const linkedNode = n.linkedId ? (project.nodes || []).find(pn => pn.id === n.linkedId) : null;
                    const existingMatch = linkedNode || (project.nodes || []).find(en => {
                      const searchLabel = (n.label || '').toLowerCase();
                      const nodeLabel = (en.label || '').toLowerCase();
                      
                      return nodeLabel === searchLabel ||
                        Object.entries(project.nameVariants || {}).some(([variant, canonical]) => {
                          const v = (variant || '').toLowerCase();
                          const c = (canonical || '').toLowerCase();
                          return (v === searchLabel || c === searchLabel) && nodeLabel === c;
                        });
                    });
                    const isReviewingMerge = reviewingMergeId === i;
                    const isLinking = linkingNodeIndex === i;
                    
                    return (
                      <div key={i} className={cn(
                        "p-4 border rounded-xl transition-all duration-300",
                        n.included === false ? "opacity-30 grayscale border-border/20 bg-surface/10" : "border-border/50 bg-surface/40 hover:border-accent/30 shadow-sm",
                        existingMatch && n.included !== false && "border-blue-500/30 bg-blue-500/5 ring-1 ring-blue-500/20"
                      )}>
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded bg-bg border border-border flex items-center justify-center shrink-0">
                            <Database size={14} style={{ color: getNodeColor(n.type) }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                               <div className="flex items-center gap-2 min-w-0">
                                 <input 
                                  className="bg-transparent text-[13px] font-serif text-text border-b border-transparent focus:border-accent outline-none font-bold truncate"
                                  value={n.label}
                                  onChange={e => {
                                    const newNodes = [...importResult.nodes];
                                    newNodes[i].label = e.target.value;
                                    setImportResult({ ...importResult, nodes: newNodes });
                                  }}
                                />
                                {existingMatch && (
                                  <span className={cn(
                                    "shrink-0 text-[7px] px-1.5 py-0.5 text-white font-black uppercase tracking-tighter rounded",
                                    n.linkedId ? "bg-orange-500" : "bg-blue-500"
                                  )}>
                                    {n.linkedId ? "Manual Link" : "Source of Truth Match"}
                                  </span>
                                )}
                               </div>
                               <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => {
                                    const newNodes = [...importResult.nodes];
                                    newNodes[i].included = n.included === false ? true : false;
                                    setImportResult({ ...importResult, nodes: newNodes });
                                  }}
                                  className="p-1 hover:text-accent"
                                >
                                  {n.included === false ? <Plus size={14} /> : <X size={14} />}
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                               <select 
                                className="bg-transparent text-[8px] uppercase tracking-widest font-bold text-accent outline-none"
                                value={n.type}
                                onChange={e => {
                                  const newNodes = [...importResult.nodes];
                                  newNodes[i].type = e.target.value as NodeType;
                                  setImportResult({ ...importResult, nodes: newNodes });
                                }}
                              >
                                {['actor', 'institution', 'location', 'document', 'media', 'financial', 'witness', 'law', 'science', 'family', 'network', 'period', 'victim', 'rumor', 'pattern', 'concept', 'object', 'relation', 'gap', 'case', 'event'].map(t => (
                                  <option key={t} value={t}>{t.toUpperCase()}</option>
                                ))}
                              </select>
                              <span className={cn(
                                "text-[7px] px-1.5 py-0.25 border uppercase font-bold tracking-widest",
                                n.confidence === 'high' ? "border-[#7a9e7e] text-[#7a9e7e]" :
                                n.confidence === 'medium' ? "border-[#d4a843] text-[#d4a843]" : "border-[#a04040] text-[#a04040]"
                              )}>
                                {n.confidence}
                              </span>
                            </div>
                            <textarea 
                              className="w-full bg-transparent text-[11px] text-muted italic focus:text-text outline-none border-b border-transparent focus:border-accent transition-all resize-none mb-2"
                              rows={2}
                              value={n.description}
                              onChange={e => {
                                const newNodes = [...importResult.nodes];
                                newNodes[i].description = e.target.value;
                                setImportResult({ ...importResult, nodes: newNodes });
                              }}
                            />

                            {!existingMatch && (
                              <div className="relative">
                                {isLinking ? (
                                  <div className="absolute bottom-0 left-0 w-64 bg-surface border border-accent shadow-2xl rounded-lg z-30 p-2 flex flex-col">
                                    <div className="text-[10px] uppercase font-black text-accent mb-2 px-1">Link Extraction to SOT</div>
                                    <input 
                                      autoFocus
                                      placeholder="Search nodes..."
                                      className="w-full bg-bg border border-border rounded px-2 py-1 text-[11px] outline-none focus:border-accent mb-2"
                                      value={linkingSearch}
                                      onChange={e => setLinkingSearch(e.target.value)}
                                    />
                                    <div className="max-h-40 overflow-y-auto custom-scrollbar">
                                      {(project.nodes || [])
                                        .filter(node => (node.label || "").toLowerCase().includes((linkingSearch || "").toLowerCase()))
                                        .map(node => (
                                          <button
                                            key={node.id}
                                            onClick={() => {
                                              const newNodes = [...importResult.nodes];
                                              newNodes[i].linkedId = node.id;
                                              newNodes[i].label = node.label; // Align label for consistency
                                              setImportResult({ ...importResult, nodes: newNodes });
                                              setLinkingNodeIndex(null);
                                              setLinkingSearch('');
                                            }}
                                            className="w-full text-left px-2 py-1.5 hover:bg-accent/10 rounded flex items-center gap-2 transition-colors border-b border-border/10 last:border-0"
                                          >
                                            <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(node.type) }} />
                                            <span className="text-[11px] font-bold text-text truncate">{node.label}</span>
                                          </button>
                                        ))}
                                    </div>
                                    <button 
                                      onClick={() => setLinkingNodeIndex(null)}
                                      className="mt-2 text-[9px] uppercase font-bold text-muted hover:text-accent w-full text-center py-1"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setLinkingNodeIndex(i);
                                      setLinkingSearch('');
                                    }}
                                    className="text-[9px] uppercase font-bold text-blue-400/60 hover:text-blue-400 flex items-center gap-1 transition-colors"
                                  >
                                    <Database size={10} /> Link manually to existing node
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {existingMatch && n.included !== false && (
                          <div className="mt-3 pt-3 border-t border-accent/20">
                             <div className="flex items-center justify-between mb-2">
                                <div className={cn(
                                  "text-[8px] font-bold uppercase tracking-tighter",
                                  n.linkedId ? "text-orange-400" : "text-accent"
                                )}>
                                  {n.linkedId ? "Manual Merge: Connected to ID" : "Merge Proposal: Existing ID Found"}
                                </div>
                                <div className="flex gap-2">
                                  {n.linkedId && (
                                    <button 
                                      onClick={() => {
                                        const newNodes = [...importResult.nodes];
                                        delete newNodes[i].linkedId;
                                        setImportResult({ ...importResult, nodes: newNodes });
                                      }}
                                      className="text-[8px] text-orange-400 font-bold uppercase hover:underline"
                                    >
                                      Unlink
                                    </button>
                                  )}
                                  <button 
                                    onClick={() => setReviewingMergeId(isReviewingMerge ? null : i)}
                                    className="text-[8px] text-accent font-bold uppercase hover:underline"
                                  >
                                    {isReviewingMerge ? 'Hide' : 'Review'}
                                  </button>
                                </div>
                             </div>
                             {isReviewingMerge && (
                               <div className="grid grid-cols-2 gap-3 p-2 bg-panel/50 rounded text-[10px] leading-relaxed">
                                  <div className="p-2 border border-border/30 rounded">
                                    <div className="font-bold text-muted uppercase text-[7px] mb-1">Current</div>
                                    <p className="line-clamp-3">{existingMatch.description}</p>
                                  </div>
                                  <div className="p-2 border border-accent/20 rounded bg-accent/5">
                                    <div className="font-bold text-accent uppercase text-[7px] mb-1">Extracted</div>
                                    <p className="line-clamp-3 italic">{n.description}</p>
                                  </div>
                               </div>
                             )}
                          </div>
                        )}
                      </div>
                    );
                 })}
               </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] uppercase text-muted font-bold tracking-widest">Extracted Edges ({(importResult.edges || []).length})</h4>
              <div className="space-y-3">
                {(importResult.edges || []).map((e, i) => (
                  <div key={i} className={cn(
                    "p-4 border rounded-xl transition-all",
                    e.included === false ? "opacity-30 grayscale border-border/20" : "border-border/50 bg-surface/30"
                  )}>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 font-bold text-[12px] truncate">{e.from}</div>
                      <div className="flex flex-col items-center">
                         <div className="text-[8px] font-mono text-accent uppercase font-bold bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                           {e.label}
                         </div>
                         <ArrowRight size={14} className="text-muted" />
                      </div>
                      <div className="flex-1 font-bold text-[12px] text-right truncate">{e.to}</div>
                      <button 
                        onClick={() => {
                          const newEdges = [...importResult.edges];
                          newEdges[i].included = e.included === false ? true : false;
                          setImportResult({ ...importResult, edges: newEdges });
                        }}
                        className="p-1 hover:text-accent"
                      >
                         {e.included === false ? <Plus size={14} /> : <X size={14} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-border bg-panel flex items-center gap-3">
        <button 
          onClick={onClose}
          className="flex-1 py-3 border border-border rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-surface transition-colors"
        >
          Discard
        </button>
        <button 
          onClick={onApply}
          className="flex-[2] py-3 bg-accent text-bg rounded-xl text-[11px] font-bold uppercase tracking-[2px] hover:bg-accent/80 transition-all shadow-xl shadow-accent/20"
        >
          Commit to Investigation
        </button>
      </div>
    </motion.div>
  );
}
