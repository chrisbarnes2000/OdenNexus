import React, { useMemo } from 'react';
import { useProjectStorage } from './shared/hooks/useProjectStorage';
import { useUIState } from './shared/hooks/useUIState';
import { useAIWorkflow } from './shared/hooks/workflows/useAIWorkflow';
import { useImportWorkflow } from './shared/hooks/workflows/useImportWorkflow';
import { useProjectActions } from './shared/hooks/workflows/useProjectActions';
import { Navigation } from './shared/components/layout/Navigation';
import { Header } from './shared/components/layout/Header';
import { Footer } from './shared/components/layout/Footer';
import OverlayManager from './shared/components/layout/OverlayManager';
import { useAppInitialization } from './shared/hooks/useAppInitialization';
import { 
  Loader2,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { INITIAL_PROJECT } from './shared/constants';
import { cn } from './shared/lib/projectUtils';
import Control from './zones/settings/Control';

import IntegrityWorkbench from './zones/integrity/IntegrityWorkbench';
import IntelligenceLab from './zones/intelligence/IntelligenceLab';
import QuickStart from './zones/intro/QuickStart';
import NetworkExplorer from './zones/map/NetworkExplorer';
import EvidenceWorkbench from './zones/evidence/EvidenceWorkbench';
import RapportVerseBridge from './zones/rapportverse/RapportVerseBridge';
import OriginsHistory from './zones/origins/OriginsHistory';
import GovernanceHub from './zones/governance/GovernanceHub';

import { WorkflowProvider } from './shared/context/WorkflowContext';
import MemberGateModal from './shared/components/governance/MemberGateModal';

import { ExtractionService } from './shared/services/ai/ExtractionService';

// CONTENT REMOVED - Utility function moved to src/shared/lib/projectUtils.ts

export default function App() {
  const ui = useUIState();

  const {
    project,
    setProject,
    isLoaded,
    changesCount,
    lastExportedCount,
    markAsExported
  } = useProjectStorage(INITIAL_PROJECT);

  const extractionService = useMemo(() => new ExtractionService(project, setProject), [project.settings?.budget, project.settings?.customGeminiApiKey]);

  const aiWorkflow = useAIWorkflow({ 
    project, 
    setProject, 
    setToast: ui.setToast, 
    setActiveTab: ui.setActiveTab 
  });

  const projectActions = useProjectActions({ 
    project, 
    setProject, 
    setToast: ui.setToast, 
    markAsExported 
  });

  const importWorkflow = useImportWorkflow({ 
    project, 
    setProject, 
    setToast: ui.setToast, 
    setActiveTab: ui.setActiveTab, 
    extractionService,
    onPostImport: (context, nextProject) => aiWorkflow.handleGenerateProposals(context, nextProject)
  });

  const {
    handleImportDragOver,
    handleImportDragEnter,
    handleImportDragLeave,
    handleImportDrop
  } = useAppInitialization({
    project,
    changesCount,
    lastExportedCount,
    ui,
    importWorkflow
  });

  if (!isLoaded) {
    return (
      <div className="flex flex-col h-screen bg-bg items-center justify-center font-mono">
        <Loader2 className="animate-spin text-accent mb-4" size={48} />
        <div className="text-accent tracking-[4px] font-bold uppercase">Decrypting Nexus...</div>
      </div>
    );
  }

  return (
    <WorkflowProvider workflows={{ ai: aiWorkflow, import: importWorkflow, actions: projectActions }}>
      <div 
        className={cn(
          "flex flex-col h-screen bg-bg text-text font-mono transition-all",
          project.settings.display.compactMode && "is-compact",
          project.settings.accessibility.highContrast && "high-contrast",
          project.settings.accessibility.reducedMotion && "reduced-motion",
          project.settings.accessibility.fontSize === 'small' && "font-small",
          project.settings.accessibility.fontSize === 'extra-small' && "font-extra-small",
          project.settings.accessibility.fontSize === 'large' && "font-large",
          project.settings.accessibility.fontSize === 'extra-large' && "font-extra-large"
        )}
        onDragOver={handleImportDragOver}
        onDragEnter={handleImportDragEnter}
        onDragLeave={handleImportDragLeave}
        onDrop={handleImportDrop}
      >
        <OverlayManager 
          project={project}
          setProject={setProject}
          ui={ui}
        />

        <Header project={project} setProject={setProject} />

      <Navigation 
        activeTab={ui.activeTab}
        setActiveTab={ui.setActiveTab}
        isMobileMenuOpen={ui.isMobileMenuOpen}
        setIsMobileMenuOpen={ui.setIsMobileMenuOpen}
        proposals={project.proposals}
        setIsProposalTrayOpen={ui.setIsProposalTrayOpen}
        searchQuery={ui.searchQuery}
        setSearchQuery={ui.setSearchQuery}
        isSearchOpen={ui.isNavSearchOpen}
        setIsSearchOpen={ui.setIsNavSearchOpen}
        project={project}
        unsavedChanges={changesCount - lastExportedCount}
        onSearchSelect={(type, id) => {
          if (type === 'node') {
            ui.setSelectedNodeIds(new Set([id]));
            ui.setActiveTab('map');
          } else if (type === 'doc') {
            ui.setEditingDocIdFromPanel(id);
            ui.setActiveTab('evidence');
          } else if (type === 'source') {
            ui.setActiveTab('evidence');
          } else if (type === 'section') {
            ui.setSelectedSectionId(id);
            ui.setActiveTab('evidence');
          } else if (type === 'rapportverse') {
            ui.setActiveTab('rapportverse');
          } else if (type === 'origins') {
            ui.setActiveTab('origins');
          }
        }}
      />

      {/* Content */}
      <main className="flex-1 overflow-hidden relative flex">
        {/* Case Dialogue Sidebar Toggle - Bottom Left */}
        <button 
          onClick={() => ui.setIsChatOpen(true)}
          className="fixed left-0 bottom-24 z-[100] group flex items-center"
          title="Open Investigative Dialogue"
        >
          <div className="bg-bg border-y border-r border-border py-4 px-1 rounded-r-xl shadow-xl hover:bg-accent/10 hover:border-accent/40 transition-all cursor-pointer flex flex-col items-center gap-4">
             <MessageSquare size={16} className="text-accent group-hover:scale-125 transition-transform" />
             <div className="[writing-mode:vertical-lr] text-[9px] font-bold uppercase tracking-[2px] text-muted group-hover:text-accent">
               Dialogue
             </div>
          </div>
        </button>

        <AnimatePresence mode="wait">
          {ui.activeTab === 'guide' && (
            <motion.div 
              key="guide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1"
            >
              <QuickStart
                project={project}
                setProject={setProject}
                onOpenOrigins={() => ui.setActiveTab('origins')}
              />
            </motion.div>
          )}

          {ui.activeTab === 'project' && (
            <motion.div 
              key="project"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
            <Control 
              project={project}
              setProject={setProject}
              changesCount={changesCount}
              lastExportedCount={lastExportedCount}
              onReset={() => ui.setShowResetConfirm(true)}
              setToast={ui.setToast}
              ui={ui}
            />
            </motion.div>
          )}

          {ui.activeTab === 'map' && (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 relative"
            >
              <NetworkExplorer 
                nodes={project.nodes.filter(n => !ui.hiddenNodeTypes.has(n.type))} 
                edges={project.edges.filter(e => {
                  const from = project.nodes.find(n => n.id === e.from);
                  const to = project.nodes.find(n => n.id === e.to);
                  return from && to && !ui.hiddenNodeTypes.has(from.type) && !ui.hiddenNodeTypes.has(to.type);
                })} 
                onSelectNode={(id) => {
                  ui.setSelectedNodeIds((prev: Set<string>) => {
                    const next = new Set(prev);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                  });
                }}
                selectedNodeIds={ui.selectedNodeIds}
                simulationTrigger={ui.simulationTrigger}
                onReLayout={ui.handleReLayout}
                hiddenNodeTypes={ui.hiddenNodeTypes}
                setHiddenNodeTypes={ui.setHiddenNodeTypes}
                allNodes={project.nodes}
                onOpenRegistry={() => {
                  ui.setActiveTab('evidence');
                  ui.setEvidenceSubTab('ledger');
                  ui.setEditingNodeIdFromPanel('NEW');
                }}
                initialEditingNodeId={ui.editingNodeIdFromPanel}
                onClearInitialEditingNode={() => ui.setEditingNodeIdFromPanel(null)}
                project={project}
                setProject={setProject}
                ui={ui}
              />

              <AnimatePresence>
                {/* AI processing overlay is now handled globally in OverlayManager */}
              </AnimatePresence>
            </motion.div>
          )}

          {ui.activeTab === 'analysis' && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 overflow-hidden"
            >
              <IntelligenceLab 
                project={project} 
                setProject={setProject}
                onSelectNode={(id) => {
                  ui.setSelectedNodeIds(new Set([id]));
                  if (project.preferences?.jumpToMapOnSelect) {
                    ui.setActiveTab('map');
                  }
                }}
                ui={ui}
                initialSubTab={ui.intelligenceSubTab}
                onClearSubTab={() => ui.setIntelligenceSubTab(null)}
                targetPhaseId={ui.strategyPhaseId}
                onClearPhaseId={() => ui.setStrategyPhaseId(null)}
              />
            </motion.div>
          )}

          {ui.activeTab === 'evidence' && (
            <motion.div 
              key="evidence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 overflow-hidden"
            >
              <EvidenceWorkbench 
                project={project} 
                setProject={setProject} 
                onSelectNode={(id) => {
                  ui.setSelectedNodeIds(new Set([id]));
                  ui.setActiveTab('map');
                }}
                ui={ui}
                onSwitchToMap={() => ui.setActiveTab('map')}
                onSwitchToNexus={() => { ui.setActiveTab('evidence'); ui.setEvidenceSubTab('ledger'); ui.setEditingNodeIdFromPanel('NEW'); }}
                initialSubTab={ui.evidenceSubTab}
                initialSectionId={ui.selectedSectionId}
                initialEditingDocId={ui.editingDocIdFromPanel}
                onClearEditingDoc={() => ui.setEditingDocIdFromPanel(null)}
                onClearSection={() => ui.setSelectedSectionId(null)}
                onClearSubTab={() => ui.setEvidenceSubTab(null)}
              />
            </motion.div>
          )}

          {ui.activeTab === 'blueprint' && (
            <motion.div 
              key="blueprint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full"
            >
              <IntegrityWorkbench 
                project={project} 
                setProject={setProject} 
                onSelectNode={(id) => {
                  ui.setSelectedNodeIds(new Set([id]));
                }}
                ui={ui}
                initialSubTab={ui.integritySubTab}
                onClearSubTab={() => ui.setIntegritySubTab(null)}
              />
            </motion.div>
          )}

          {ui.activeTab === 'rapportverse' && (
            <motion.div 
              key="rapportverse"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full"
            >
              <RapportVerseBridge 
                project={project} 
                setProject={setProject} 
                onSelectNode={(id) => {
                  ui.setSelectedNodeIds(new Set([id]));
                }}
                ui={ui}
              />
            </motion.div>
          )}

          {ui.activeTab === 'origins' && (
            <motion.div 
              key="origins"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full"
            >
              <OriginsHistory onBackToGuide={() => ui.setActiveTab('guide')} />
            </motion.div>
          )}

          {ui.activeTab === 'governance' && (
            <motion.div 
              key="governance"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full"
            >
              <GovernanceHub
                initialSection={ui.governanceSection}
                onOpenOrigins={() => ui.setActiveTab('origins')}
                onBackToGuide={() => ui.setActiveTab('guide')}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      <Footer
        onOpenRapportVerse={() => ui.setActiveTab('rapportverse')}
        onOpenOrigins={() => ui.setActiveTab('origins')}
        onOpenGovernance={(section) => {
          ui.setGovernanceSection(section);
          ui.setActiveTab('governance');
        }}
        activeTab={ui.activeTab}
      />

      <MemberGateModal />

      {/* Global overlays are now managed by OverlayManager */}
    </div>
    </WorkflowProvider>
  );
}
