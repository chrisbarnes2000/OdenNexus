import React from 'react';
import { MessageSquare, RefreshCw, Loader2, CheckCircle, ShieldAlert, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';
import { ProjectData, NodeData, Proposal, SourceData } from '../../types';
import { useWorkflows } from '../../context/WorkflowContext';
import { executeTransaction } from '../../lib/transactionUtils';
import { INITIAL_PROJECT } from '../../constants';
import BulkProcessingOverlay from '../intelligence/BulkProcessingOverlay';
import TutorialManager from '../../../zones/intro/TutorialManager';
import NodePanel from '../../../zones/map/NodePanel';
import CaseDialogue from '../intelligence/CaseDialogue';
import OmniSearch from '../../../zones/map/OmniSearch';
import SmartImportView from '../intelligence/SmartImportView';
import ProposalDrawer from '../workbench/ProposalDrawer';
import ProposalEditModal from '../workbench/ProposalEditModal';
import FOIADraftModal from '../workbench/FOIADraftModal';
import DocumentPreviewOverlay from '../../../zones/evidence/tabs/components/DocumentPreviewOverlay';

interface OverlayManagerProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  ui: any; // useUIState return type
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function OverlayManager({ 
  project, 
  setProject, 
  ui
}: OverlayManagerProps) {
  const workflows = useWorkflows();
  const { 
    ai: aiWorkflow, 
    import: importWorkflow, 
    actions: projectActions 
  } = workflows;

  return (
    <>
      <AnimatePresence mode="popLayout">
      {/* Bulk Processing */}
      {importWorkflow.isBulkProcessing && importWorkflow.bulkStatus && (
        <BulkProcessingOverlay 
          key="bulk-processing"
          status={importWorkflow.bulkStatus} 
          onCancel={importWorkflow.handleCancelBulk} 
          isMinimized={importWorkflow.isBulkMinimized}
          onMinimize={() => importWorkflow.setIsBulkMinimized(!importWorkflow.isBulkMinimized)}
        />
      )}

      {/* Onboarding */}
      {!project.settings.hasSeenOnboarding && (
        <TutorialManager 
          key="tutorial-manager"
          onComplete={() => {
            setProject(prev => executeTransaction(
              prev,
              p => ({
                ...p,
                settings: { ...p.settings, hasSeenOnboarding: true }
              }),
              'manual',
              'Completed onboarding tutorial'
            ));
            ui.setToast({ message: 'Welcome to the Nexus. System walkthrough completed.', type: 'success' });
          }}
        />
      )}

      {/* Global Node Panel */}
      {ui.selectedNodeIds.size > 0 && (
        <NodePanel 
          key="node-panel"
          node={project.nodes.find(n => Array.from(ui.selectedNodeIds).pop() === n.id)} 
          onClose={() => ui.setSelectedNodeIds(new Set())}
          onSelectNode={(id) => {
            ui.setSelectedNodeIds((prev: Set<string>) => {
              const next = new Set(prev);
              if (next.has(id)) next.delete(id);
              else next.add(id);
              return next;
            });
          }}
          onGoToSection={(id) => { 
            ui.setSelectedSectionId(id); 
            ui.setActiveTab('evidence');
            ui.setEvidenceSubTab('context');
          }}
          onEditNode={(id) => {
            ui.setEditingNodeIdFromPanel(id);
            ui.setActiveTab('evidence');
            ui.setEvidenceSubTab('ledger');
          }}
          onEditDoc={(id) => {
            ui.setEditingDocIdFromPanel(id);
            ui.setActiveTab('evidence');
            ui.setEvidenceSubTab('docs');
          }}
          onDraftRequest={async (node) => {
            const draft = await aiWorkflow.handleDraftFOIA(node.label, node.type);
            if (draft) ui.setFoiaDraft(draft);
          }}
          onLogCorrespondence={(node) => {
            const newSource: SourceData = {
              id: `src-log-${crypto.randomUUID()}`,
              title: `Correspondence: ${node.label}`,
              institution: project.nodes.find(n => project.edges.some(e => (e.from === n.id && e.to === node.id && n.type === 'institution')))?.label || 'Target Institution',
              date: new Date().toISOString().split('T')[0],
              rg: 'N/A',
              url: '',
              notes: `Initial request logged for gap: ${node.label}`,
              type: 'email',
              status: 'draft',
              linkedNodeId: node.id,
              subject: `Record Request: ${node.label}`
            };
            setProject(prev => executeTransaction(
              prev,
              p => ({ ...p, sources: [...p.sources, newSource] }),
              'manual',
              `Logged correspondence for: ${node.label}`
            ));
            ui.setActiveTab('evidence');
            ui.setEvidenceSubTab('docs');
            ui.setToast({ message: 'Correspondence logged. You can now edit the details.', type: 'success' });
          }}
          project={project}
          setProject={setProject}
        />
      )}

      {/* Case Dialogue */}
      {ui.isChatOpen && (
        <CaseDialogue 
          key="case-dialogue"
          isOpen={ui.isChatOpen}
          onClose={() => ui.setIsChatOpen(false)}
          project={project}
          setProject={setProject}
        />
      )}

      {/* Omni Search */}
      {ui.isOmniSearchOpen && (
        <OmniSearch 
          key="omni-search"
          isOpen={ui.isOmniSearchOpen}
          onClose={() => ui.setIsOmniSearchOpen(false)}
          project={project}
          onNavigate={(tabId: string, itemId?: string) => {
            if (tabId === 'chat') {
              ui.setIsChatOpen(true);
              return;
            }
            ui.setActiveTab(tabId);
            if (itemId) {
              if (tabId === 'map') {
                ui.setSelectedNodeIds(new Set([itemId]));
              } else if (tabId === 'evidence') {
                if (project.documents.some(d => d.id === itemId)) {
                  ui.setEditingDocIdFromPanel(itemId);
                  ui.setEvidenceSubTab('docs');
                } else if (project.sections.some(s => s.id === itemId)) {
                  ui.setSelectedSectionId(itemId);
                  ui.setEvidenceSubTab('context');
                }
              }
            }
          }}
        />
      )}

      {/* Smart Import Result */}
      {importWorkflow.importResult && (
        <motion.div 
          key="smart-import-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => importWorkflow.setImportResult(null)}
          className="fixed inset-0 bg-bg/80 backdrop-blur-sm z-[140]"
        />
      )}
      {importWorkflow.importResult && (
        <SmartImportView 
          key="smart-import-view"
          importResult={importWorkflow.importResult}
          importText={importWorkflow.importText}
          importFile={importWorkflow.importFile}
          isImporting={importWorkflow.isImporting}
          project={project}
          setImportResult={importWorkflow.setImportResult}
          onClose={() => importWorkflow.setImportResult(null)}
          onApply={importWorkflow.commitImport}
        />
      )}

      {/* Proposal Logic */}
      <ProposalDrawer 
        key="proposal-drawer"
        isOpen={ui.isProposalTrayOpen}
        onClose={() => ui.setIsProposalTrayOpen(false)}
        project={project}
        setProject={setProject}
        onApprove={projectActions.handleApproveProposal}
        onDismiss={projectActions.handleDismissProposal}
        onEdit={ui.setEditingProposal}
        onClearAll={projectActions.handleClearAllProposals}
        onViewInsights={() => { ui.setIsProposalTrayOpen(false); ui.setActiveTab('analysis'); }}
        isGenerating={aiWorkflow.isGeneratingProposals}
      />

      {ui.editingProposal && (
        <ProposalEditModal 
          key="proposal-edit-modal"
          proposal={ui.editingProposal}
          onClose={() => ui.setEditingProposal(null)}
          setProposal={ui.setEditingProposal}
          onSave={(updated) => {
            setProject(prev => executeTransaction(
              prev,
              p => ({
                ...p,
                proposals: p.proposals.map(p => p.id === updated.id ? updated : p)
              }),
              'manual',
              `Edited proposal: ${updated.id}`
            ));
            ui.setEditingProposal(null);
          }}
        />
      )}

      {ui.foiaDraft && (
        <FOIADraftModal 
          key="foia-draft-modal"
          isOpen={!!ui.foiaDraft}
          onClose={() => ui.setFoiaDraft(null)}
          draft={ui.foiaDraft}
          onCopy={() => {
            if (ui.foiaDraft) {
              navigator.clipboard.writeText(ui.foiaDraft);
              ui.setToast({ message: 'Draft copied to clipboard.', type: 'success' });
            }
          }}
        />
      )}

      {/* Global AI Processing Overlays */}
      {(aiWorkflow.isDraftingFOIA || aiWorkflow.isGeneratingProposals) && (
        <motion.div 
          key="ai-processing-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-bg/60 backdrop-blur-md"
        >
          <div className="text-center bg-panel border border-border p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4">
            <RefreshCw size={48} className="text-accent animate-spin mx-auto mb-4 opacity-50" />
            <div className="text-[16px] font-bold text-text mb-2 uppercase tracking-widest">
              {aiWorkflow.isDraftingFOIA ? 'Drafting Request' : aiWorkflow.generationTitle}
            </div>
            <div className="text-[12px] font-serif italic text-muted mb-6">
              Nexus is processing deep investigation context...
            </div>
            <button 
              onClick={aiWorkflow.handleCancelAI}
              className="w-full py-2 border border-[#a04040] text-[#a04040] rounded font-bold text-[10px] uppercase hover:bg-[#a04040]/10 transition-colors"
            >
              Cancel Analysis
            </button>
          </div>
        </motion.div>
      )}

      {/* Extraction Overlay */}
      {importWorkflow.isImporting && (
        <motion.div 
          key="extraction-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-bg/60 backdrop-blur-md"
        >
          <div className="text-center bg-panel border border-border p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4">
            <Loader2 size={48} className="text-accent animate-spin mx-auto mb-4" />
            <div className="text-[16px] font-bold text-text mb-2 uppercase tracking-widest">
              Analyzing Document
            </div>
            <div className="text-[12px] font-serif italic text-muted mb-6">
              Extracting entities and resolving connections...
            </div>
            <div className="text-[10px] text-muted opacity-50 mb-4 font-mono">
              Large documents may take up to 3m
            </div>
            <button 
              onClick={importWorkflow.handleCancelExtraction}
              className="w-full py-2 border border-[#a04040] text-[#a04040] rounded font-bold text-[10px] uppercase hover:bg-[#a04040]/10 transition-colors"
            >
              Cancel Extraction
            </button>
          </div>
        </motion.div>
      )}

      {/* Global Document & Source Preview */}
      {ui.viewingItemId && (
        <DocumentPreviewOverlay 
          key="global-preview-overlay"
          document={project.documents.find(d => d.id === ui.viewingItemId) || (project.sources.find(s => s.id === ui.viewingItemId) as any) || null}
          onClose={() => ui.setViewingItemId(null)}
          onEdit={() => {
            const isDoc = project.documents.some(d => d.id === ui.viewingItemId);
            if (isDoc) {
              ui.setEditingDocIdFromPanel(ui.viewingItemId);
              ui.setViewingItemId(null);
              ui.setActiveTab('evidence');
              ui.setEvidenceSubTab('docs');
            }
          }}
          onDownload={() => {}}
          project={project}
          onSelectNode={(id) => {
            ui.setSelectedNodeIds(new Set([id]));
            if (project.preferences?.jumpToMapOnSelect) {
              ui.setActiveTab('map');
            }
          }}
        />
      )}
    </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence mode="popLayout">
        {ui.toast && (
          <motion.div 
            key="global-toast"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={cn(
              "fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-xl border shadow-2xl flex items-center gap-3 backdrop-blur-md",
              ui.toast.type === 'success' ? "bg-[#1a2a1a]/80 border-accent text-accent" : "bg-[#2a1a1a]/80 border-[#a04040] text-[#a04040]"
            )}
          >
            {ui.toast.type === 'success' ? <CheckCircle size={16} /> : <ShieldAlert size={16} />}
            <span className="text-[11px] font-bold uppercase tracking-widest">{ui.toast.message}</span>
            <button onClick={() => ui.setToast(null)} id="close-toast-btn" className="ml-2 hover:opacity-70 transition-opacity">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import Confirmation Modal */}
      <AnimatePresence mode="popLayout">
        {ui.showImportConfirm && (
          <motion.div 
            key="import-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[401] flex items-center justify-center p-4 bg-bg/90 backdrop-blur-md"
          >
            <motion.div 
              key="import-confirm-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-panel border border-accent p-8 rounded-2xl shadow-2xl max-w-md w-full text-center"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-6">
                <ShieldAlert size={32} />
              </div>
              <h3 className="text-[18px] font-bold uppercase tracking-[4px] text-text mb-4">RESTORE SESSION?</h3>
              <p className="text-[11px] text-muted uppercase tracking-widest leading-relaxed mb-8">
                The uploaded file will completely overwrite your current active Nexus state. Any unsaved structural progress will be lost.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    ui.setShowImportConfirm(false);
                    ui.setPendingImportData(null);
                  }}
                  id="cancel-import-btn"
                  className="flex-1 py-4 bg-bg border border-border text-text rounded-xl font-bold uppercase tracking-widest hover:bg-surface transition-all"
                >
                  CANCEL
                </button>
                <button 
                  onClick={() => {
                    if (ui.pendingImportData) {
                      setProject(ui.pendingImportData);
                      ui.setToast({ message: 'Investigation restored successfully.', type: 'success' });
                    }
                    ui.setShowImportConfirm(false);
                    ui.setPendingImportData(null);
                    ui.setActiveTab('guide');
                  }}
                  id="confirm-import-btn"
                  className="flex-1 py-4 bg-accent text-bg rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-lg"
                >
                  RESTORE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Confirmation Modal */}
      <AnimatePresence mode="popLayout">
        {ui.showResetConfirm && (
          <motion.div 
            key="reset-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-bg/90 backdrop-blur-md"
          >
            <motion.div 
              key="reset-confirm-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-panel border border-[#a04040] p-8 rounded-2xl shadow-2xl max-w-md w-full text-center"
            >
              <div className="w-16 h-16 rounded-full bg-[#a04040]/10 flex items-center justify-center text-[#a04040] mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-[18px] font-bold uppercase tracking-[4px] text-text mb-4">WIPE PROJECT?</h3>
              <p className="text-[11px] text-muted uppercase tracking-widest leading-relaxed mb-8">
                This will permanently delete all structural history, entity validations, and evidence records. This action cannot be reversed.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => ui.setShowResetConfirm(false)}
                  id="abort-reset-btn"
                  className="flex-1 py-4 bg-bg border border-border text-text rounded-xl font-bold uppercase tracking-widest hover:bg-surface transition-all"
                >
                  ABORT
                </button>
                <button 
                  onClick={() => {
                    setProject(INITIAL_PROJECT);
                    ui.setShowResetConfirm(false);
                    ui.setActiveTab('guide');
                    ui.setToast({ message: 'Nexus structural state has been purged.', type: 'error' });
                  }}
                  id="confirm-purge-btn"
                  className="flex-1 py-4 bg-[#a04040] text-bg rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-lg"
                >
                  PURGE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
