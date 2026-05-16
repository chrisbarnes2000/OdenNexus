import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Info, Maximize2, X } from 'lucide-react';
import { ProjectData, Proposal } from '../../types';
import ProposalTray from './ProposalTray';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { updateSidebarWidth } from '../../utils/layoutUtils';
import ResizeHandle from '../layout/ResizeHandle';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ProposalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  onApprove: (proposal: Proposal) => void;
  onDismiss: (proposalId: string) => void;
  onEdit: (proposal: Proposal) => void;
  onClearAll: () => void;
  onViewInsights: () => void;
  isGenerating: boolean;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function ProposalDrawer({
  isOpen,
  onClose,
  project,
  onApprove,
  onDismiss,
  onEdit,
  onClearAll,
  onViewInsights,
  isGenerating,
  setProject
}: ProposalDrawerProps) {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const panelWidth = project.settings.layout?.widths?.overlay || project.settings?.nodePanelWidth || 400;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'overlay', width);
  };

  return (
    <AnimatePresence mode="popLayout">
      {isOpen && (
        <motion.div 
          key="proposal-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-bg/60 backdrop-blur-sm z-[160]"
        />
      )}
      {isOpen && (
        <motion.div 
          key="proposal-drawer-content"
          initial={{ x: '100vw' }}
          animate={{ x: 0 }}
          exit={{ x: '100vw' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-y-0 right-0 bg-bg border-l border-border z-[170] shadow-2xl flex flex-col"
          style={{ 
            width: isFullScreen ? '100vw' : `${panelWidth}px`, 
            maxWidth: '100vw' 
          }}
        >
          {!isFullScreen && (
            <ResizeHandle 
              onResize={handleResize} 
              initialWidth={panelWidth} 
              minWidth={350}
              maxWidth={600}
            />
          )}
          <div className="p-4 border-b border-border bg-panel flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                <BrainCircuit size={16} />
              </div>
              <div>
                <h3 className="text-[12px] font-bold uppercase tracking-widest text-text">Strategic Proposals</h3>
                <p className="text-[9px] text-muted tracking-wide uppercase font-bold">Review and approve AI suggested additions</p>
              </div>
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

          <AnimatePresence mode="popLayout">
            {showInfo && (
              <motion.div 
                key="proposal-drawer-info"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-accent/5 border-b border-accent/20"
              >
                <div className="p-6 text-[10px] text-accent font-bold uppercase tracking-widest leading-relaxed text-center">
                  <div className="flex items-center gap-2 mb-2 justify-center">
                    <BrainCircuit size={12} className="animate-pulse" />
                    <span>Tactical Proposal Protocol</span>
                  </div>
                  AI-generated structural interventions. The engine analyzes existing relationships and methodology gaps to suggest new entities, links, or verification steps.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            <ProposalTray 
              project={project}
              onApprove={onApprove}
              onDismiss={onDismiss}
              onEdit={onEdit}
              onClearAll={onClearAll}
              onViewInsights={onViewInsights}
              isGenerating={isGenerating}
            />
          </div>
          <div className="p-6 border-t border-border bg-panel">
            <button 
              onClick={onClose}
              className="w-full py-4 bg-bg border border-border rounded-xl text-[11px] font-bold uppercase tracking-widest hover:border-accent transition-all"
            >
              Continue Investigation
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
