import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Download, 
  Maximize, 
  Minimize, 
  FileText, 
  Image as ImageIcon, 
  FileCode,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Printer,
  Share2,
  Trash2,
  Edit2,
  Globe,
  MessageSquare
} from 'lucide-react';
import { DocumentData, SourceData, ProjectData } from '../../../../shared/types';
import { cn } from '../../../../shared/lib/utils';

interface DocumentPreviewOverlayProps {
  document: DocumentData | SourceData | null;
  onClose: () => void;
  onEdit?: () => void;
  onDownload?: () => void;
  onDelete?: () => void;
  project?: ProjectData;
  onSelectNode?: (id: string) => void;
}

export default function DocumentPreviewOverlay({
  document: item,
  onClose,
  onEdit,
  onDownload,
  onDelete,
  project,
  onSelectNode
}: DocumentPreviewOverlayProps) {
  if (!item) return null;

  const isDoc = 'nodeIds' in item;
  const doc = isDoc ? (item as DocumentData) : null;
  const source = !isDoc ? (item as SourceData) : null;

  const isImage = doc?.mimeType?.startsWith('image/') || (source?.url && source.url.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i));
  const isPDF = doc?.mimeType === 'application/pdf' || (source?.url && source.url.toLowerCase().endsWith('.pdf'));
  const isText = doc?.mimeType?.startsWith('text/') || (!doc?.mimeType && !!doc?.originalContent);

  const previewUrl = doc?.url || doc?.imageData || source?.url;

  const connectedNodes = (isDoc ? doc?.nodeIds : (source?.linkedNodeId ? [source.linkedNodeId] : [])) || [];
  
  const resolvedNodes = connectedNodes.map(id => {
    const node = project?.nodes.find(n => n.id === id);
    return node || { id, label: `Entity:${id.slice(0, 24)}`, type: 'gap' };
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10 pointer-events-none">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-bg/95 backdrop-blur-md pointer-events-auto"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full h-full max-w-7xl bg-panel border border-border rounded-3xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface/50 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-bg border border-border flex items-center justify-center text-accent shadow-inner">
                {isImage ? <ImageIcon size={20} /> : isPDF ? <FileText size={20} /> : isDoc ? <FileCode size={20} /> : <ExternalLink size={20} />}
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-bold text-text truncate uppercase tracking-widest">{item.title}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] font-mono text-muted/60 uppercase tracking-tighter">ID: {item.id}</span>
                  <span className="w-1 h-1 rounded-full bg-border/40" />
                  <span className="text-[9px] font-mono text-accent uppercase tracking-tighter font-bold">{isDoc ? doc?.category : source?.type}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onEdit && isDoc && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onEdit(); }}
                  className="p-2.5 bg-bg border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-all group"
                  title="Edit Metadata"
                >
                  <Edit2 size={18} className="group-hover:rotate-12 transition-transform" />
                </button>
              )}
              {source?.url && (
                <a 
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-bg border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-all font-mono"
                  title="Open Source URL"
                >
                  <Globe size={18} />
                </a>
              )}
              <button 
                onClick={onDownload}
                className="p-2.5 bg-bg border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-all"
                title="Download"
              >
                <Download size={18} />
              </button>
              <div className="w-[1px] h-6 bg-border/50 mx-2" />
              <button 
                onClick={onClose}
                className="p-2.5 bg-accent text-bg rounded-xl hover:bg-accent/80 transition-all shadow-lg shadow-accent/20"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-hidden flex bg-bg/20">
            {/* Sidebar / Info */}
            <div className="w-80 border-r border-border bg-surface/30 p-8 overflow-y-auto custom-scrollbar hidden xl:block">
              <div className="space-y-8">
                <div>
                  <h4 className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-4">Provenance Registry</h4>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[8px] font-bold text-muted/40 uppercase tracking-widest block">{isDoc ? 'Original Filename' : 'Institution'}</span>
                      <span className="text-[11px] font-mono text-text break-all font-bold">{isDoc ? doc?.fileName : source?.institution || 'N/A'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-bold text-muted/40 uppercase tracking-widest block">Acquisition Date</span>
                      <span className="text-[11px] font-mono text-text font-bold">{item.date || 'Unknown'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-bold text-muted/40 uppercase tracking-widest block">{isDoc ? 'Technical MIME' : 'Record Group'}</span>
                      <span className="text-[11px] font-mono text-accent font-bold uppercase">{isDoc ? doc?.mimeType : source?.rg || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="h-[1px] bg-border/50" />

                <div>
                   <h4 className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-4">Structural Links</h4>
                   <div className="flex flex-col gap-2">
                     {resolvedNodes.length > 0 ? resolvedNodes.map(node => (
                       <button 
                         key={node.id} 
                         onClick={() => {
                           if (onSelectNode) {
                             onSelectNode(node.id);
                             onClose();
                           }
                         }}
                         className="flex items-center gap-3 p-2 bg-bg border border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all text-left group"
                       >
                         <div className="w-6 h-6 rounded bg-accent/10 border border-accent/20 flex items-center justify-center text-[8px] font-bold text-accent">N</div>
                         <div className="flex-1 min-w-0">
                           <div className="text-[10px] font-bold text-text truncate group-hover:text-accent transition-colors">{node.label}</div>
                           <div className="text-[8px] text-muted uppercase tracking-tighter">{node.type}</div>
                         </div>
                       </button>
                     )) : (
                       <span className="text-[9px] text-muted italic font-serif">No structural anchors detected.</span>
                     )}
                   </div>
                </div>

                {(doc?.description || source?.notes) && (
                  <>
                    <div className="h-[1px] bg-border/50" />
                    <div>
                      <h4 className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-3">Contextual Abstract</h4>
                      <p className="text-[13px] text-muted leading-relaxed font-serif italic">
                         "{isDoc ? doc?.description : source?.notes}"
                      </p>
                    </div>
                  </>
                )}

                {doc?.summary && (
                  <>
                    <div className="h-[1px] bg-border/50" />
                    <div>
                      <h4 className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-3">Synthesized Summary</h4>
                      <div className="text-[12px] text-text/80 leading-relaxed font-sans">
                        {doc.summary}
                      </div>
                    </div>
                  </>
                )}

                {doc?.transcript && (
                  <>
                    <div className="h-[1px] bg-border/50" />
                    <div>
                      <h4 className="text-[10px] font-bold text-muted uppercase tracking-[3px] mb-3">Full Transcript</h4>
                      <div className="text-[11px] text-muted leading-relaxed font-mono bg-bg/40 p-4 rounded-xl border border-border/50 max-h-[300px] overflow-y-auto custom-scrollbar">
                        {doc.transcript}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Viewer Container */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
              <div className="flex-1 flex items-center justify-center p-8 overflow-auto custom-scrollbar">
                {isImage && previewUrl ? (
                  <div className="relative group max-w-full">
                    <img 
                      src={previewUrl} 
                      alt={item.title}
                      className="max-w-full max-h-full rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5 transition-transform group-hover:scale-[1.01]" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : isPDF && previewUrl ? (
                  <div className="w-full h-full bg-surface/20 rounded-2xl overflow-hidden flex flex-col border border-border shadow-inner">
                    <div className="flex items-center justify-between px-4 py-2 bg-panel border-b border-border text-[9px] font-bold text-muted uppercase tracking-widest shrink-0">
                      <span>Forensic Preview Sandbox</span>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        Integrated PDF Hub
                      </div>
                    </div>
                    <iframe 
                      src={previewUrl} 
                      className="w-full h-full bg-white"
                      title={item.title || 'PDF Preview'}
                    />
                  </div>
                ) : isPDF && isDoc ? (
                  <div className="flex flex-col items-center justify-center text-center max-w-sm">
                    <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center text-accent mb-6">
                      <FileText size={32} />
                    </div>
                    <h4 className="text-[16px] font-bold text-text mb-2 uppercase tracking-tight">PDF Link Required</h4>
                    <p className="text-[12px] text-muted leading-relaxed mb-6">
                      No direct preview URL is associated with this forensic record. Please download the document for manual inspection.
                    </p>
                    <button 
                      onClick={onDownload}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-surface border border-accent/40 rounded-xl text-accent text-[11px] font-bold uppercase tracking-widest hover:bg-accent/10 transition-all font-mono"
                    >
                      <Download size={14} /> Download PDF Record
                    </button>
                  </div>
                ) : isText && doc?.originalContent ? (
                  <div className="w-full max-w-3xl bg-panel p-10 rounded-2xl border border-border shadow-inner min-h-[500px]">
                    <div className="flex items-center gap-3 mb-8 border-b border-border pb-4">
                      <FileCode size={16} className="text-accent" />
                      <span className="text-[10px] font-bold text-muted uppercase tracking-[4px]">Transcribed Evidence Record</span>
                    </div>
                    <div className="text-[14px] leading-relaxed font-serif text-text/80 whitespace-pre-wrap select-text selection:bg-accent/30 selection:text-white">
                      {doc.originalContent}
                    </div>
                  </div>
                ) : !isDoc && source?.snippet ? (
                  <div className="w-full max-w-3xl bg-panel p-10 rounded-2xl border border-border shadow-inner min-h-[400px]">
                    <div className="flex items-center gap-3 mb-8 border-b border-border pb-4">
                      <MessageSquare size={16} className="text-accent" />
                      <span className="text-[10px] font-bold text-muted uppercase tracking-[4px]">Source Snippet / Evidence</span>
                    </div>
                    <div className="text-[14px] leading-relaxed font-serif text-text/80 whitespace-pre-wrap select-text italic">
                      "{source.snippet}"
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center max-w-sm">
                    <div className="w-16 h-16 rounded-2xl bg-muted/10 flex items-center justify-center text-muted/30 mb-6 border border-border/50">
                      <ExternalLink size={32} />
                    </div>
                    <h4 className="text-[16px] font-bold text-muted mb-2 uppercase tracking-tight">{isDoc ? 'External Record' : 'Archival Source'}</h4>
                    <p className="text-[12px] text-muted/60 leading-relaxed mb-6">
                      {isDoc 
                        ? "This record references an external link or binary data not viewable in the integrated interface."
                        : "This archival source references external metadata or a remote repository."}
                    </p>
                    {source?.url && (
                      <a 
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-6 py-3 bg-accent text-bg border border-accent rounded-xl text-[11px] font-bold uppercase tracking-widest hover:opacity-90 transition-all text-center mb-3"
                      >
                         Access Digital Repository
                      </a>
                    )}
                    <button 
                      onClick={onDownload}
                      className="w-full px-6 py-3 bg-bg border border-border rounded-xl text-muted text-[11px] font-bold uppercase tracking-widest hover:border-accent transition-all"
                    >
                      Retrieve Data
                    </button>
                  </div>
                )}
              </div>
              
              {/* Footer / Controls */}
              <div className="h-14 bg-surface/50 border-t border-border flex items-center justify-center gap-2 shrink-0">
                <div className="text-[9px] font-mono text-muted/40 uppercase tracking-[2px] font-bold select-none"> Secure Forensic Preview Mode &bull; ODEN NEXUS v0.8.46 </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
