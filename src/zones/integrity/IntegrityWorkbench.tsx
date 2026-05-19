import React, { useState } from 'react';
import { 
  Layers, 
  Info, 
  Fingerprint, 
  ShieldCheck, 
  Cpu, 
  List, 
  Globe,
  Shield,
  Activity
} from 'lucide-react';
import { ProjectData, NodeData, NodeType, SourceData, EdgeData } from '../../shared/types';
import { generateCaseNarrative, addSystemLog } from '../../shared/services/geminiService';
import { useWorkflows } from '../../shared/context/WorkflowContext';
import ZoneInfoOverlay from '../../shared/components/layout/ZoneInfoOverlay';
import { cn } from '../../shared/lib/utils';
import { runMethodologyCheck, getFailingNodesMap } from '../../shared/lib/integrityUtils';
import { COLORS, PHASES, getNodeColor } from '../../shared/constants';
import { motion, AnimatePresence } from 'motion/react';

// Sub-components
import SystemSchema from './tabs/SystemSchema';
import VerificationHub from './tabs/VerificationHub';
import RemedyWizard from './tabs/RemedyWizard';

interface IntegrityWorkbenchProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  ui: any;
  initialSubTab?: 'schema' | 'remedy' | 'verification' | null;
  onClearSubTab?: () => void;
}

export default function IntegrityWorkbench({ 
  project, 
  setProject, 
  onSelectNode,
  ui,
  initialSubTab,
  onClearSubTab
}: IntegrityWorkbenchProps) {
  const { import: importWorkflow } = useWorkflows();
  const { handleVerifyBatch: onVerifyBatch } = importWorkflow;

  const [activeSubTab, setActiveSubTab] = useState<'schema' | 'remedy' | 'verification'>(
    (initialSubTab as any) || 'schema'
  );
  const hasRunIntegrity = project.hasRunDiagnostic || false;
  const setHasRunIntegrity = (val: boolean) => {
    setProject(prev => ({ ...prev, hasRunDiagnostic: val }));
  };
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
  const [localInsight, setLocalInsight] = useState<string | null>(project.aiInsight || null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  React.useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab as any);
      if (onClearSubTab) onClearSubTab();
    }
  }, [initialSubTab, onClearSubTab]);

  const subTabs = [
    { id: 'schema', label: 'System Health', icon: Activity, description: 'Diagnostic Radar & Mapping Metrics' },
    { id: 'remedy', label: 'Remedy Protocol', icon: Shield, description: 'Relational Healing & Error Cleanup' },
    { id: 'verification', label: 'Verification', icon: Fingerprint, description: 'Extraction Audit & Record Anchoring' },
  ] as const;

  const results = runMethodologyCheck(project);
  const passedCount = results.filter(r => r.pass).length;
  const logicDivergenceCount = results.length - passedCount;
  const pendingVerificationsCount = project.pendingImports?.filter(p => p.status === 'pending').length || 0;
  const structuralIssuesCount = results.filter(r => !r.pass).length;
  const contradictionsCount = project.contradictions?.length || 0;
  const gapTypeCount = project.nodes.filter(n => n.type === 'gap').length;
  const placeholderCount = project.nodes.filter(n => n.placeholder && n.type !== 'gap').length;
  const totalVerificationCount = gapTypeCount + placeholderCount;

  const handleRunAudit = () => {
    setHasRunIntegrity(true);
    addSystemLog('Diagnostic Audit Complete', 'Security and integrity checks executed across the global registry.', 'Validation complete.');
  };

  const handleGenerateInsight = async () => {
    setIsGeneratingInsight(true);
    try {
      const insight = await generateCaseNarrative(project);
      setLocalInsight(insight);
      setProject(prev => ({ ...prev, aiInsight: insight }));
    } catch (error) {
      console.error("Failed to generate insight:", error);
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-bg overflow-hidden font-sans">
      <ZoneInfoOverlay 
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        zoneTitle="Integrity Workbench"
        color="#7a9e7e"
        icon={<Layers size={40} />}
        description="The structural framework that defines the laws and norms of your investigation."
        insights={[
          { title: "Methodology Blueprint", description: "Define the legal and context frameworks. Use Phase-based sequencing to ensure your research follows institutional logic." },
          { title: "Entity Auditing", description: "The Global Registry is your source of truth. Reconcile identities, manage name variants, and audit node health." },
          { title: "Verification Audit", description: "Measure your progress against core parameters. Identify isolated nodes, missing legal anchors, and low-convergence patterns." }
        ]}
      />

      <div className="flex-shrink-0 bg-panel border-b border-border px-8 pt-8 flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent shadow-inner border border-accent/20">
              <Shield size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight uppercase leading-none">Integrity Lab</h1>
              <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-2 opacity-60">Systemic Reconciliation & Methodology Audit</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsInfoOpen(true)}
              className="p-3 text-muted hover:text-accent hover:bg-accent/10 rounded-xl transition-all"
              title="Zone Insights"
            >
              <Info size={22} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-[1px]">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              id={`integrity-subnav-${tab.id}`}
              onClick={() => setActiveSubTab(tab.id)}
              className={cn(
                "flex items-center gap-3 px-8 py-5 rounded-t-2xl transition-all relative border border-b-bg min-w-[200px]",
                activeSubTab === tab.id 
                  ? "bg-bg border-border text-accent z-10 font-bold" 
                  : "bg-transparent border-transparent text-muted hover:text-text"
              )}
            >
              <tab.icon size={20} className={cn("transition-colors", activeSubTab === tab.id ? "text-accent" : "text-muted")} />
              <div className="text-left">
                <div className="text-[12px] uppercase tracking-[2px] leading-none mb-0.5">{tab.label}</div>
                <div className="text-[9px] text-muted/60 lowercase italic truncate max-w-[120px]">{tab.description}</div>
              </div>
              {tab.id === 'schema' && hasRunIntegrity && logicDivergenceCount > 0 && (
                <div className="absolute top-4 right-4 py-0.5 px-1.5 bg-[#a04040]/20 text-[#a04040] text-[8px] font-bold rounded-full border border-[#a04040]/40">
                  {logicDivergenceCount}
                </div>
              )}
              {tab.id === 'remedy' && (pendingVerificationsCount + structuralIssuesCount + contradictionsCount) > 0 && (
                <div className="absolute top-4 right-4 py-0.5 px-1.5 bg-[#a04040] text-white text-[8px] font-bold rounded-full shadow-lg animate-pulse">
                  {pendingVerificationsCount + structuralIssuesCount + contradictionsCount}
                </div>
              )}
              {tab.id === 'verification' && totalVerificationCount > 0 && (
                <div className="absolute top-4 right-4 py-0.5 px-1.5 bg-accent text-bg text-[8px] font-bold rounded-full shadow-lg">
                  {totalVerificationCount}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
        <AnimatePresence mode="wait">
          {activeSubTab === 'schema' && (
            <motion.div
              key="schema"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SystemSchema 
                  project={project}
                  results={results}
                  hasRunIntegrity={hasRunIntegrity}
                  onRunAudit={handleRunAudit}
                  onResetAudit={() => { setHasRunIntegrity(false); }}
                  isGeneratingInsight={isGeneratingInsight}
                  localInsight={localInsight}
                  onGenerateInsight={handleGenerateInsight}
                  onSelectNode={onSelectNode}
                  setProject={setProject}
                  onGoToPhase={(phaseId) => {
                    ui.setActiveTab('analysis');
                    ui.setIntelligenceSubTab('strategy');
                    ui.setStrategyPhaseId(phaseId);
                  }}
              />
            </motion.div>
          )}

          {activeSubTab === 'remedy' && (
            <motion.div
              key="remedy"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <RemedyWizard 
                project={project}
                results={results}
                setProject={setProject}
                onSelectNode={onSelectNode}
                onGoToPhase={(phaseId) => {
                  ui.setActiveTab('analysis');
                  ui.setIntelligenceSubTab('strategy');
                  ui.setStrategyPhaseId(phaseId);
                }}
              />
            </motion.div>
          )}
          
          {activeSubTab === 'verification' && (
            <motion.div
              key="verification"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <VerificationHub
                project={project}
                onVerify={onVerifyBatch}
                onSelectNode={onSelectNode}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
