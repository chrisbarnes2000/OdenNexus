import React, { useState, useMemo } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  RefreshCw, 
  Activity, 
  Scale, 
  Info, 
  Download,
  AlertTriangle,
  TrendingUp,
  Bot,
  Layers,
  Zap,
  Clock,
  Database,
  Shield,
  X
} from 'lucide-react';
import { ProjectData, NodeData } from '../../../shared/types';
import { generateFOIARequest } from '../../../shared/services/geminiService';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ProposalTray from '../../../shared/components/workbench/ProposalTray';
import ZoneInfoOverlay from '../../../shared/components/layout/ZoneInfoOverlay';
import NodeEditor from '../../../shared/components/intelligence/NodeEditor';
import NetworkNexus from './NetworkNexus';
import LeadStrat from './LeadStrat';
import { useAIWorkflow } from '../../../shared/hooks/workflows/useAIWorkflow';
import { useProjectActions } from '../../../shared/hooks/workflows/useProjectActions';

import { getProjectMetrics } from '../../../shared/services/metrics';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LabWorkbenchProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onSelectNode: (id: string) => void;
  initialSubTab?: 'capture' | 'synthesis' | 'strategy' | 'verification' | null;
  onClearSubTab?: () => void;
  targetPhaseId?: string | null;
  onClearPhaseId?: () => void;
  ui: any; // Use the UI state object
}

export default function SynthesisLab({ 
  project, 
  setProject,
  onSelectNode,
  initialSubTab = 'capture',
  onClearSubTab,
  targetPhaseId,
  onClearPhaseId,
  ui
}: LabWorkbenchProps) {
  
  const metrics = useMemo(() => getProjectMetrics(project), [project]);
  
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
    markAsExported: () => {} // Mock since synthesis doesn't export
  });

  const isAIEnabled = project.settings.isAIEnabled;
  const [activeSubTab, setActiveSubTab] = useState<'synthesis' | 'strategy'>(initialSubTab as any === 'capture' || !initialSubTab ? 'synthesis' : initialSubTab as any);
  const [synthesisSubTab, setSynthesisSubTab] = useState<'lab' | 'graph'>(isAIEnabled ? 'lab' : 'graph');
  const [strategySubTab, setStrategySubTab] = useState<'leads' | 'foia'>(isAIEnabled ? 'leads' : 'leads');

  React.useEffect(() => {
    if (initialSubTab && initialSubTab !== 'capture' && initialSubTab !== activeSubTab) {
      setActiveSubTab(initialSubTab as any);
      onClearSubTab?.();
    }
  }, [initialSubTab]);

  React.useEffect(() => {
    if (targetPhaseId) {
      setActiveSubTab('strategy');
      setStrategySubTab('leads');
    }
  }, [targetPhaseId]);
  const [loading, setLoading] = useState(false);
  const [methodologyFocus, setMethodologyFocus] = useState('');
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [stratSearch, setStratSearch] = useState('');

  // FOIA Subtab State
  const [foiaTarget, setFoiaTarget] = useState('');
  const [foiaRecordType, setFoiaRecordType] = useState('');
  const [foiaResult, setFoiaResult] = useState('');
  const [isGeneratingFoia, setIsGeneratingFoia] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);

  const narrative = project.briefing || '';
  const pendingProposalsCount = (project.proposals || []).filter(p => p.status === 'pending').length;

  const fetchNarrative = async () => {
    setLoading(true);
    // TODO: This should ideally be moved into the aiWorkflow hook
    // const res = await generateCaseNarrative(project);
    // onUpdateBriefing(res);
    setLoading(false);
  };

  const downloadBriefing = () => {
    if (!narrative) return;
    const blob = new Blob([narrative], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ODEN-Briefing-${project.caseName || 'Case'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateFoia = async () => {
    if (!foiaTarget || !foiaRecordType) return;
    setIsGeneratingFoia(true);
    try {
      const res = await aiWorkflow.handleDraftFOIA(foiaTarget, foiaRecordType);
      if (res) setFoiaResult(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingFoia(false);
    }
  };

  const subTabs = [
    { id: 'synthesis', label: 'Synthesis Lab', icon: BrainCircuit, description: 'Analytical Synthesis & Lab' },
    { id: 'strategy', label: 'Lead Strategy', icon: TrendingUp, description: 'Methodology & Proposals', badge: isAIEnabled ? pendingProposalsCount : 0 },
  ];

  return (
    <div className="flex flex-col h-full bg-bg overflow-hidden">
      <ZoneInfoOverlay 
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        zoneTitle="Intelligence Lab"
        color="var(--color-accent)"
        icon={<BrainCircuit size={40} />}
        description="The nexus of cognitive synthesis and analytical validation."
        insights={[
          { title: "Structural Synthesis", description: "Identifies clusters of nodes with high gravitational weight to suggest emerging themes." },
          { title: "Conflict Monitor", description: "Contradiction detection scans for opposing propositions within your narrative." },
          { title: "Strategic Leads", description: "AI-generated proposals suggest structural connections and blind spots." }
        ]}
      />

      {/* Lab Header */}
      <div className="flex-shrink-0 bg-panel border-b border-border px-6 pt-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent shadow-inner border border-accent/20">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight uppercase leading-none">Intelligence Workbench</h1>
              <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">Neural Synthesis & Strategic Modeling</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <button 
               onClick={() => setIsInfoOpen(true)}
               className="p-2.5 text-muted hover:text-accent hover:bg-accent/5 rounded-xl transition-all"
             >
               <Info size={20} />
             </button>
             <div className="h-6 w-[1px] bg-border mx-1" />
             <button 
               onClick={fetchNarrative}
               disabled={loading}
               className="h-10 px-4 bg-accent/5 border border-accent/20 rounded-xl text-accent text-[11px] font-bold uppercase hover:bg-accent/10 transition-all flex items-center gap-2"
             >
               <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
               <span>Brain Refresh</span>
             </button>
             <button 
               onClick={downloadBriefing}
               disabled={!narrative}
               className="p-2.5 bg-panel border border-border text-muted hover:text-accent rounded-xl transition-all disabled:opacity-30 shadow-sm"
             >
               <Download size={18} />
             </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-[1px]">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={cn(
                "flex items-center gap-3 px-6 py-4 rounded-t-2xl transition-all relative border border-b-bg",
                activeSubTab === tab.id 
                  ? "bg-bg border-border text-accent z-10 font-bold" 
                  : "bg-transparent border-transparent text-muted hover:text-text"
              )}
            >
              <tab.icon size={18} className={cn("transition-colors", activeSubTab === tab.id ? "text-accent" : "text-muted")} />
              <div className="text-left">
                <div className="flex items-center gap-2">
                   <div className="text-[12px] uppercase tracking-widest leading-none">{tab.label}</div>
                   {tab.badge && tab.badge > 0 && (
                     <span className="bg-accent text-bg text-[9px] font-black px-1.5 py-0.5 rounded-full">
                       {tab.badge}
                     </span>
                   )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        <div className="h-full overflow-y-auto custom-scrollbar bg-bg selection:bg-accent/20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSubTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeSubTab === 'synthesis' && (
                <div className="flex flex-col h-full">
                  <div className="bg-panel/50 border-b border-border px-8 py-2 flex items-center gap-4 shrink-0">
                    {isAIEnabled && (
                      <button 
                        onClick={() => setSynthesisSubTab('lab')}
                        className={cn(
                          "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                          synthesisSubTab === 'lab' ? "bg-accent/10 text-accent border border-accent/20" : "text-muted hover:text-text border border-transparent"
                        )}
                      >
                        Intelligence Briefing
                      </button>
                    )}
                    <button 
                      onClick={() => setSynthesisSubTab('graph')}
                      className={cn(
                        "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                        synthesisSubTab === 'graph' ? "bg-accent/10 text-accent border border-accent/20" : "text-muted hover:text-text border border-transparent"
                      )}
                    >
                      Network Nexus
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {synthesisSubTab === 'lab' ? (
                      <div className="p-8 max-w-7xl mx-auto space-y-12 pb-32">
                        {/* Copy the existing Synthesis Lab UI here, or similar */}
                        {/* ... Existing Lab UI ... */}
                        <div className="bg-panel/40 border border-border rounded-[3rem] p-10 flex flex-col xl:flex-row gap-10 items-stretch xl:items-center justify-between shadow-2xl relative overflow-hidden backdrop-blur-md">
                          {/* ... banner content ... */}
                          <div className="absolute top-0 left-0 w-full h-1 bg-accent/20" />
                          <div className="flex flex-wrap gap-8 items-center border-b xl:border-b-0 xl:border-r border-border pb-8 xl:pb-0 xl:pr-10">
                            <div className="flex flex-col gap-1 min-w-[120px]">
                                <div className="text-[9px] font-bold uppercase tracking-[4px] text-accent/50 mb-1 flex items-center gap-2">
                                  <Activity size={10} /> Network Gravity
                                </div>
                                <div className="flex items-end gap-2">
                                  <span 
                                    className="text-3xl font-bold tracking-tighter text-accent transition-all duration-300 drop-shadow-[0_0_8px_rgba(var(--color-accent-rgb),0.3)] hover:drop-shadow-[0_0_12px_rgba(var(--color-accent-rgb),0.5)] cursor-default"
                                    title="Calculated Network Stability Metric"
                                  >{metrics.networkGravity / 100}</span>
                                  <span className="text-[10px] font-bold text-accent/40 mb-1.5 uppercase">
                                    {metrics.networkGravity > 70 ? 'Centralized' : metrics.networkGravity > 30 ? 'Distributed' : 'Sparse'}
                                  </span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 min-w-[120px]">
                                <div className="text-[9px] font-bold uppercase tracking-[4px] text-accent/50 mb-1 flex items-center gap-2">
                                  <Layers size={10} /> Active Anchors
                                </div>
                                <div className="flex items-end gap-2">
                                  <span className="text-3xl font-bold tracking-tighter text-text/80">{project.sections?.length || 0}</span>
                                  <span className="text-[10px] font-bold text-muted mb-1.5 uppercase">Files</span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 min-w-[120px]">
                                <div className="text-[9px] font-bold uppercase tracking-[4px] text-accent/50 mb-1 flex items-center gap-2">
                                  <Bot size={10} /> Node Count
                                </div>
                                <div className="flex items-end gap-2">
                                  <span className="text-3xl font-bold tracking-tighter text-text/80">{project.nodes?.length || 0}</span>
                                  <span className="text-[10px] font-bold text-muted mb-1.5 uppercase">Actors</span>
                                </div>
                            </div>
                          </div>
                          <div className="flex-1">
                             <div className="text-[9px] font-bold uppercase tracking-[3px] text-muted mb-4 px-2">Rapid Intelligence Protocols</div>
                             <div className="flex flex-wrap gap-3">
                                {[
                                  { label: 'Synthesis', icon: Layers, action: aiWorkflow.handleSynthesizeStructure, color: 'accent' },
                                  { label: 'Conflicts', icon: AlertTriangle, action: aiWorkflow.handleDetectContradictions, color: '[#a04040]' },
                                  { label: 'Dedupe', icon: Sparkles, action: () => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project, 'DUPLICATION'), color: 'accent' },
                                  { label: 'Audit', icon: Database, action: () => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project, 'GAP ANALYSIS'), color: 'accent' },
                                  { label: 'Time-Scan', icon: Clock, action: () => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project, 'TIMELINE AUDIT'), color: 'accent' }
                                ].map((tool, i) => (
                                  <button 
                                    key={i}
                                    onClick={tool.action}
                                    disabled={aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0)}
                                    className={cn(
                                      "px-6 py-3 bg-bg/40 border border-border rounded-2xl flex items-center gap-3 transition-all hover:bg-bg hover:border-accent/40 active:scale-[0.97] group",
                                      tool.color === 'accent' ? "text-text" : "text-[#a04040]",
                                      (aiWorkflow.isGeneratingProposals || project.nodes?.length === 0) && "opacity-30 cursor-not-allowed"
                                    )}
                                  >
                                    <tool.icon size={16} className={cn("opacity-40 group-hover:opacity-100 transition-colors", tool.color === 'accent' ? "text-accent" : "text-[#a04040]")} />
                                    <span className="text-[11px] font-bold uppercase tracking-widest">{tool.label}</span>
                                  </button>
                                ))}
                             </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                          <div className="lg:col-span-8 space-y-12">
                            <div className="bg-surface border border-border shadow-2xl rounded-[3rem] p-12 relative overflow-hidden group">
                              <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/3 opacity-50 group-hover:bg-accent/10 transition-all" />
                              <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                                    <Bot size={24} />
                                  </div>
                                  <div>
                                    <div className="text-accent text-[12px] font-bold uppercase tracking-[5px] leading-none mb-1">Structural Intent Probe</div>
                                    <div className="text-[10px] text-muted font-bold uppercase tracking-widest opacity-40">Define synthesis parameters</div>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-8">
                                <textarea 
                                  className="w-full bg-bg/40 border border-border rounded-[2rem] p-10 text-[16px] min-h-[180px] outline-none focus:border-accent/40 focus:ring-8 focus:ring-accent/5 resize-none font-serif leading-loose text-text/90"
                                  placeholder="Define primary investigation focus..."
                                  value={methodologyFocus}
                                  onChange={e => setMethodologyFocus(e.target.value)}
                                />
                                <button 
                                  onClick={() => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project, methodologyFocus)}
                                  disabled={aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0)}
                                  className="w-full py-6 bg-text text-bg font-bold text-[16px] uppercase tracking-[8px] rounded-[2rem] flex items-center justify-center gap-6 shadow-2xl hover:scale-[1.005] active:scale-[0.995] transition-all disabled:opacity-50"
                                >
                                  {aiWorkflow.isGeneratingProposals ? <RefreshCw size={24} className="animate-spin" /> : <BrainCircuit size={24} />}
                                  {aiWorkflow.isGeneratingProposals ? 'Executing protocols...' : 'Initiate Neural Synthesis'}
                                </button>
                              </div>
                            </div>

                            <div className="bg-surface border border-border rounded-[3rem] shadow-sm overflow-hidden min-h-[700px] flex flex-col">
                              <div className="p-8 border-b border-border bg-panel/30 flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                     <TrendingUp size={20} className="text-accent" />
                                     <h2 className="text-[14px] font-bold uppercase tracking-[4px]">Strategic Intelligence Briefing</h2>
                                  </div>
                              </div>
                              <div className="flex-1 p-16 markdown-body max-w-none">
                                  {loading ? (
                                    <div className="h-[500px] flex flex-col items-center justify-center gap-10">
                                       <RefreshCw size={72} className="animate-spin text-accent/10" />
                                    </div>
                                  ) : narrative ? (
                                    <Markdown>{narrative}</Markdown>
                                  ) : (
                                    <div className="h-[500px] flex flex-col items-center justify-center text-center opacity-30">
                                       <Database size={56} className="text-muted mb-6" />
                                       <p className="font-serif italic text-[20px]">Cognitive synthesis engine idle.</p>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>
                          <div className="lg:col-span-4 space-y-10">
                             <div className="bg-panel/40 border border-border rounded-[3rem] p-6 backdrop-blur-sm">
                               <NetworkNexus project={project} onSelectNode={(id) => setEditingNodeId(id)} className="h-[480px] rounded-[2.5rem] overflow-hidden" />
                             </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 max-w-5xl mx-auto h-full flex flex-col pt-12 pb-20">
                         <div className="mb-8">
                            <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">Relational synthesis</h2>
                            <p className="text-[13px] text-muted font-serif italic">Structural Nexus visualization highlighting gravitational bridge nodes.</p>
                         </div>
                         <NetworkNexus project={project} onSelectNode={onSelectNode} className="flex-1 min-h-[600px]" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeSubTab === 'strategy' && (
                <div className="flex flex-col h-full overflow-hidden">
                   <div className="bg-panel/50 border-b border-border px-8 py-2 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-4">
                        {isAIEnabled && (
                          <button 
                            onClick={() => setStrategySubTab('leads')}
                            className={cn(
                              "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                              strategySubTab === 'leads' ? "bg-accent/10 text-accent border border-accent/20" : "text-muted hover:text-text border border-transparent"
                            )}
                          >
                            Strategic Leads
                          </button>
                        )}
                        {isAIEnabled && (
                          <button 
                            onClick={() => setStrategySubTab('foia')}
                            className={cn(
                              "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                              strategySubTab === 'foia' ? "bg-accent/10 text-accent border border-accent/20" : "text-muted hover:text-text border border-transparent"
                            )}
                          >
                            FOIA Verification
                          </button>
                        )}
                        {!isAIEnabled && (
                          <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted">
                            Methodology Protocols
                          </div>
                        )}
                      </div>
                      {isAIEnabled && strategySubTab === 'leads' && (
                        <button 
                          onClick={() => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project)}
                          disabled={aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0)}
                          className={cn(
                            "px-4 py-1.5 bg-accent text-bg rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-accent/90 transition-all flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                          )}
                          title={project.nodes?.length === 0 ? "Add nodes to the investigation before syncing proposals" : "Sync latest AI proposals"}
                        >
                          {aiWorkflow.isGeneratingProposals ? <RefreshCw size={12} className="animate-spin" /> : <Zap size={12} />}
                          Sync Proposals
                        </button>
                      )}
                   </div>
                   
                   <div className="flex-1 overflow-y-auto custom-scrollbar">
                      {strategySubTab === 'leads' ? (
                        <div className="p-8 max-w-7xl mx-auto space-y-12">
                           {isAIEnabled && (
                              <section>
                                <div className="text-[10px] font-bold uppercase tracking-[4px] text-accent mb-6 flex items-center gap-3">
                                   <Sparkles size={14} /> AI Structural Proposals
                                 </div>
                                <ProposalTray 
                                  project={project}
                                  onApprove={projectActions.handleApproveProposal}
                                  onDismiss={projectActions.handleDismissProposal}
                                  onEdit={projectActions.handleEditProposal}
                                  onClearAll={projectActions.handleClearAllProposals}
                                  onSelectNode={onSelectNode}
                                  onViewInsights={() => setActiveSubTab('synthesis')}
                                  isGenerating={aiWorkflow.isGeneratingProposals}
                                />
                              </section>
                            )}
                            <section className={cn("pt-12 border-border", isAIEnabled && "border-t")}>
                               <div className="text-[10px] font-bold uppercase tracking-[4px] text-muted mb-6">Phase-Based Methodology</div>
                               <div className="min-h-[900px] border border-border rounded-[2rem] overflow-hidden bg-surface shadow-2xl relative">
                                  <LeadStrat 
                               project={project} 
                               setProject={setProject} 
                               onSelectNode={onSelectNode} 
                               registrySearch={stratSearch} 
                               setRegistrySearch={setStratSearch}
                               targetPhaseId={targetPhaseId}
                               onClearPhaseId={onClearPhaseId}
                             />
                               </div>
                            </section>
                        </div>
                      ) : (
                        <div className="p-8 max-w-4xl mx-auto space-y-10 pb-20">
                           <div className="bg-panel border border-border rounded-[2rem] p-10 shadow-2xl relative overflow-hidden group">
                              <div className="flex items-center gap-4 mb-8">
                                <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                                  <Scale size={32} />
                                </div>
                                <div>
                                  <h2 className="text-2xl font-bold uppercase tracking-[4px] leading-tight">Verification Drafts</h2>
                                  <p className="text-[11px] text-muted font-serif italic uppercase tracking-[3px] mt-1 opacity-60">Record Request Generation Protocol</p>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                 <div className="space-y-2">
                                   <label className="text-[10px] font-bold uppercase tracking-widest text-muted/60 px-1">Target Institution</label>
                                   <input type="text" className="w-full bg-bg/50 border border-border rounded-xl p-4 text-[14px] outline-none focus:border-accent shadow-inner" placeholder="Agency..." value={foiaTarget} onChange={e => setFoiaTarget(e.target.value)} />
                                 </div>
                                 <div className="space-y-2">
                                   <label className="text-[10px] font-bold uppercase tracking-widest text-muted/60 px-1">Subject of Query</label>
                                   <input type="text" className="w-full bg-bg/50 border border-border rounded-xl p-4 text-[14px] outline-none focus:border-accent shadow-inner" placeholder="Record Type..." value={foiaRecordType} onChange={e => setFoiaRecordType(e.target.value)} />
                                 </div>
                              </div>
                              <button onClick={handleGenerateFoia} disabled={isGeneratingFoia || !foiaTarget || !foiaRecordType} className="w-full py-5 bg-text text-bg font-bold text-[13px] uppercase tracking-[5px] rounded-2xl flex items-center justify-center gap-4 transition-all">
                                {isGeneratingFoia ? <RefreshCw size={20} className="animate-spin" /> : <Bot size={20} />}
                                {isGeneratingFoia ? 'Neural Drafting...' : 'Synthesize Formal Request'}
                              </button>
                           </div>
                           <AnimatePresence>
                             {foiaResult && (
                               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-surface border border-accent/30 rounded-[2rem] overflow-hidden shadow-2xl">
                                 <div className="p-6 bg-accent/5 border-b border-accent/20 flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-accent text-[12px] font-bold uppercase tracking-[2px]"><Shield size={18} /> Structural Draft: FOIA-01</div>
                                    <div className="flex items-center gap-3">
                                       <button onClick={() => setFoiaResult('')} className="p-2 border border-border text-muted hover:text-[#a04040] rounded-xl transition-all"><X size={16} /></button>
                                    </div>
                                 </div>
                                 <div className="p-12 markdown-body max-h-[600px] overflow-y-auto custom-scrollbar">
                                    <Markdown>{foiaResult}</Markdown>
                                 </div>
                               </motion.div>
                             )}
                           </AnimatePresence>
                        </div>
                      )}
                   </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {editingNodeId && (
          <div 
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-bg/60 backdrop-blur-sm"
            onClick={() => setEditingNodeId(null)}
          >
            <div 
              className="w-full max-w-2xl"
              onClick={e => e.stopPropagation()}
            >
              <NodeEditor 
                node={project.nodes.find(n => n.id === editingNodeId)!}
                onSave={(updates) => {
                  setProject({
                    ...project,
                    nodes: project.nodes.map(n => n.id === editingNodeId ? { ...n, ...updates } : n)
                  });
                  setEditingNodeId(null);
                }}
                onClose={() => setEditingNodeId(null)}
                onResynthesize={aiWorkflow.handleResynthesizeNode}
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
