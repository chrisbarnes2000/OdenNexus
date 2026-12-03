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
  X,
  ExternalLink,
  Ban
} from 'lucide-react';
import { ProjectData, NodeData } from '../../../shared/types';
import { generateFOIARequest } from '../../../shared/services/geminiService';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { AIDisabledOverlay } from '../../../shared/components/ui/AIDisabledOverlay';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
// import ProposalTray from '../../../shared/components/workbench/ProposalTray';
import ZoneInfoOverlay from '../../../shared/components/layout/ZoneInfoOverlay';
import NodeEditor from '../../../shared/components/intelligence/NodeEditor';
import NetworkNexus from './NetworkNexus';
import LeadStrat from './LeadStrat';
import { useAIWorkflow } from '../../../shared/hooks/workflows/useAIWorkflow';
import { useProjectActions } from '../../../shared/hooks/workflows/useProjectActions';
import { useMemberGate } from '../../../shared/context/MemberGateContext';
import { MemberGateBanner } from '../../../shared/components/governance/MemberGateBanner';

import { getProjectMetrics } from '../../../shared/services/metrics';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LabWorkbenchProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onSelectNode: (id: string) => void;
  initialSubTab?: 'leads' | 'briefing' | 'nexus' | 'foia' | null;
  onClearSubTab?: () => void;
  targetPhaseId?: string | null;
  onClearPhaseId?: () => void;
  ui: any; // Use the UI state object
}

export default function SynthesisLab({ 
  project, 
  setProject,
  onSelectNode,
  initialSubTab = 'briefing',
  onClearSubTab,
  targetPhaseId,
  onClearPhaseId,
  ui
}: LabWorkbenchProps) {
  
  const metrics = useMemo(() => getProjectMetrics(project), [project]);
  const memberGate = useMemberGate();
  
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
  const [activeSubTab, setActiveSubTab] = useState<'leads' | 'briefing' | 'nexus' | 'foia'>(
    (initialSubTab as any) === 'capture' || !initialSubTab ? 'briefing' : initialSubTab as any
  );
  const [synthesisSubTab, setSynthesisSubTab] = useState<'lab' | 'graph'>(isAIEnabled ? 'lab' : 'graph');

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  React.useEffect(() => {
    if (initialSubTab && initialSubTab !== activeSubTab) {
      setActiveSubTab(initialSubTab);
      onClearSubTab?.();
    }
  }, [initialSubTab]);

  React.useEffect(() => {
    if (targetPhaseId) {
      setActiveSubTab('leads');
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

  const redactText = (text: string) => {
    if (!text) return '';
    let redacted = text;
    
    // Redact all node labels in the project
    (project.nodes || []).forEach(node => {
      if (node.label && node.label.length > 2) {
        const safeLabel = node.label.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`\\b${safeLabel}\\b`, 'gi');
        redacted = redacted.replace(regex, '█'.repeat(node.label.length));
      }
    });

    // Redact date formats
    redacted = redacted.replace(/\b\d{4}[-\/]\d{2}[-\/]\d{2}\b/gi, '████-██-██');
    redacted = redacted.replace(/\b\d{2}[-\/]\d{2}[-\/]\d{4}\b/gi, '██-██-████');
    
    // Redact email structures
    redacted = redacted.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/gi, match => '█'.repeat(match.length));

    // Redact capitalized words representing organizations or distinct persons
    redacted = redacted.replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/g, (match) => {
      if (match.startsWith('#') || match.includes('\n')) return match;
      return '█'.repeat(match.length);
    });

    return redacted;
  };

  const saveBriefingWithHistory = (newBriefing: string) => {
    setProject({
      ...project,
      briefing: newBriefing,
      briefingHistory: [
        { id: crypto.randomUUID(), timestamp: Date.now(), content: project.briefing || '' },
        ...(project.briefingHistory || [])
      ].slice(0, 50) // Keep last 50 versions
    });
  };

  const fetchNarrative = async () => {
    if (!memberGate.verified) {
      memberGate.openGateModal('Intelligence Briefing synthesis requires 16+ Member Verification.');
      return;
    }
    setLoading(true);
    // Simulate AI synthesis delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newBriefing = narrative + `\n\n## Updated Intelligence - ${new Date().toLocaleTimeString()}\nStructural synthesis completed with focus on ${methodologyFocus || 'general structure'}. Identified ${project.nodes.length} actors and ${project.edges.length} relational bridges.`;
    
    saveBriefingWithHistory(newBriefing);
    setLoading(false);
    ui.setToast({ message: 'Strategic Intelligence Briefing updated.', type: 'success' });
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
    { id: 'leads', label: 'Background Intel', icon: TrendingUp, description: 'Neural structural proposals', badge: 0 },
    { id: 'briefing', label: 'Intelligence Briefing', icon: BrainCircuit, description: 'Narrative synthesis report', badge: 0 },
    { id: 'nexus', label: 'Network Nexus', icon: Layers, description: 'Relational synthesis graph', badge: 0 },
    { id: 'foia', label: 'FOIA Verify', icon: Shield, description: 'Formal request generation', badge: 0 },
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
        {!memberGate.verified && (
          <div className="mb-4">
            <MemberGateBanner featureName="AI Intelligence Workbench" />
          </div>
        )}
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
              id={`intelligence-subnav-${tab.id}`}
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
              {activeSubTab === 'briefing' && (
                <div className="flex flex-col h-full overflow-hidden">
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                      <div className="p-8 max-w-7xl mx-auto space-y-12 pb-32">
                        <div className="bg-panel/40 border border-border rounded-[3rem] p-10 flex flex-col xl:flex-row gap-10 items-stretch xl:items-center justify-between shadow-2xl relative overflow-hidden backdrop-blur-md">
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
                                  <Bot size={10} /> Active Nodes
                                </div>
                                <div className="flex items-end gap-2">
                                  <span className="text-3xl font-bold tracking-tighter text-text/80">{project.nodes?.length || 0}</span>
                                  <span className="text-[10px] font-bold text-muted mb-1.5 uppercase">Entities</span>
                                </div>
                            </div>
                          </div>
                          <div className="flex-1">
                             <div className="flex items-center justify-between mb-4 px-2">
                                <div className="text-[9px] font-bold uppercase tracking-[3px] text-muted">Rapid Intelligence Protocols</div>
                             </div>
                             <div className="flex flex-wrap gap-3">
                                {[
                                  { label: 'Sync', icon: Zap, action: () => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project), color: 'accent' },
                                  { label: 'Synthesis', icon: Layers, action: aiWorkflow.handleSynthesizeStructure, color: 'accent' },
                                  { label: 'Conflicts', icon: AlertTriangle, action: aiWorkflow.handleDetectContradictions, color: '[#a04040]' },
                                  { label: 'Audit', icon: Database, action: () => aiWorkflow.handleGenerateProposals((project.sections || []).map(s => s.body).join('\n'), project, 'GAP ANALYSIS'), color: 'accent' },
                                  { label: 'History', icon: Clock, action: () => setIsHistoryOpen(true), color: 'accent' }
                                ].map((tool, i) => (
                                  <button 
                                    key={i}
                                    onClick={tool.action}
                                    disabled={aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0 && tool.label !== 'History')}
                                    className={cn(
                                      "px-6 py-3 bg-bg/40 border border-border rounded-2xl flex items-center gap-3 transition-all hover:bg-bg hover:border-accent/40 active:scale-[0.97] group",
                                      tool.color === 'accent' ? "text-text" : "text-[#a04040]",
                                      (aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0 && tool.label !== 'History')) && "opacity-30 cursor-not-allowed"
                                    )}
                                  >
                                    {tool.label === 'Sync' && aiWorkflow.isGeneratingProposals ? (
                                      <RefreshCw size={16} className="text-accent animate-spin" />
                                    ) : (
                                      <tool.icon size={16} className={cn("opacity-40 group-hover:opacity-100 transition-colors", tool.color === 'accent' ? "text-accent" : "text-[#a04040]")} />
                                    )}
                                    <span className="text-[11px] font-bold uppercase tracking-widest">{tool.label === 'Sync' && aiWorkflow.isGeneratingProposals ? 'Syncing...' : tool.label}</span>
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
                                    <div className="text-accent text-[12px] font-bold uppercase tracking-[5px] leading-none mb-1">Briefing Iteration</div>
                                    <div className="text-[10px] text-muted font-bold uppercase tracking-widest opacity-40">Refine the intelligence narrative</div>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-8">
                                <textarea 
                                  className="w-full bg-bg/40 border border-border rounded-[2rem] p-10 text-[16px] min-h-[180px] outline-none focus:border-accent/40 focus:ring-8 focus:ring-accent/5 resize-none font-serif leading-loose text-text/90"
                                  placeholder="Define primary investigation focus for narrative synthesis..."
                                  value={methodologyFocus}
                                  onChange={e => setMethodologyFocus(e.target.value)}
                                />
                                <button 
                                  onClick={fetchNarrative}
                                  disabled={aiWorkflow.isGeneratingProposals || (project.nodes?.length === 0) || !isAIEnabled}
                                  className="w-full py-6 bg-text text-bg font-bold text-[16px] uppercase tracking-[8px] rounded-[2rem] flex items-center justify-center gap-6 shadow-2xl hover:scale-[1.005] active:scale-[0.995] transition-all disabled:opacity-50"
                                >
                                  {loading ? <RefreshCw size={24} className="animate-spin" /> : <BrainCircuit size={24} />}
                                  {loading ? 'Synthesizing...' : 'Update Intelligence Briefing'}
                                </button>
                              </div>
                            </div>

                            <div className="bg-surface border border-border rounded-[3rem] shadow-sm overflow-hidden min-h-[700px] flex flex-col relative">
                           {!isAIEnabled && <AIDisabledOverlay />}
                           <div className={cn("flex-1 p-16 markdown-body max-w-none transition-opacity duration-300", !isAIEnabled && "opacity-50 grayscale pointer-events-none")}>
                               {loading ? (
                                    <div className="h-[500px] flex flex-col items-center justify-center gap-10">
                                       <RefreshCw size={72} className="animate-spin text-accent/10" />
                                    </div>
                                  ) : narrative ? (
                                    <Markdown>{ui?.isRedactedMode ? redactText(narrative) : narrative}</Markdown>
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
                             <div className="bg-panel/40 border border-border rounded-[3rem] p-8 backdrop-blur-sm sticky top-8">
                                <h4 className="text-[10px] font-black uppercase tracking-[3px] text-muted mb-6">Briefing Metrics</h4>
                                <div className="space-y-6">
                                   <div className="flex items-center justify-between">
                                      <span className="text-xs text-muted uppercase tracking-wider">Word Count</span>
                                      <span className="text-sm font-bold">{ui?.isRedactedMode ? "███" : narrative.split(/\s+/).filter(Boolean).length}</span>
                                   </div>
                                   <div className="flex items-center justify-between">
                                      <span className="text-xs text-muted uppercase tracking-wider">Versions</span>
                                      <span className="text-sm font-bold">{ui?.isRedactedMode ? "█" : ((project.briefingHistory?.length || 0) + 1)}</span>
                                   </div>
                                   <div className="pt-6 border-t border-border">
                                       <button 
                                          onClick={downloadBriefing}
                                          className="w-full py-4 bg-accent/10 text-accent rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-accent/20 transition-all"
                                       >
                                          <Download size={14} /> Export Report
                                       </button>
                                   </div>
                                </div>
                             </div>
                          </div>
                        </div>
                      </div>
                  </div>
                </div>
              )}

              {activeSubTab === 'nexus' && (
                <div className="p-8 max-w-5xl mx-auto h-full flex flex-col pt-12 pb-20">
                   <div className="mb-8">
                      <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">Network Nexus</h2>
                      <p className="text-[13px] text-muted font-serif italic">Relational synthesis graph highlighting gravitational bridge nodes and emerging clusters.</p>
                   </div>
                   <NetworkNexus project={project} onSelectNode={onSelectNode} className="flex-1 min-h-[600px] border border-border rounded-[3rem] bg-surface-secondary shadow-inner overflow-hidden" />
                </div>
              )}

              {activeSubTab === 'leads' && (
                <div className="h-full overflow-hidden">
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
              )}

              {activeSubTab === 'foia' && (
                <div className="p-8 max-w-4xl mx-auto space-y-10 pb-20 pt-16 relative">
                   {!isAIEnabled && <AIDisabledOverlay message="Enable AI in settings to unlock FOIA request generation." />}
                   <div className={cn("bg-panel border border-border rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group transition-opacity duration-300", !isAIEnabled && "opacity-50 grayscale pointer-events-none")}>
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                          <Scale size={32} />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold uppercase tracking-[4px] leading-tight">FOIA Verify</h2>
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
                      <button onClick={handleGenerateFoia} disabled={isGeneratingFoia || !foiaTarget || !foiaRecordType || !isAIEnabled} className="w-full py-5 bg-text text-bg font-bold text-[13px] uppercase tracking-[5px] rounded-2xl flex items-center justify-center gap-4 transition-all">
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
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {isHistoryOpen && (
          <div 
            className="fixed inset-0 z-[300] flex items-center justify-center p-8 bg-bg/80 backdrop-blur-md"
            onClick={() => setIsHistoryOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-4xl bg-surface border border-border rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8 border-b border-border bg-panel flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <Clock className="text-accent" />
                    <h3 className="text-xl font-bold uppercase tracking-tight">Briefing History</h3>
                 </div>
                 <button onClick={() => setIsHistoryOpen(false)} className="p-2 hover:bg-bg rounded-xl transition-all">
                    <X size={20} />
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                 {(!project.briefingHistory || project.briefingHistory.length === 0) ? (
                   <div className="text-center py-20 opacity-30 italic">No historical iterations recorded.</div>
                 ) : (
                   project.briefingHistory.map((item) => (
                     <div key={item.id} className="p-6 bg-bg border border-border rounded-2xl hover:border-accent/40 transition-all group">
                        <div className="flex items-center justify-between mb-4">
                           <div className="text-[10px] font-bold uppercase tracking-widest text-muted">
                              {new Date(item.timestamp).toLocaleString()}
                           </div>
                           <button 
                             onClick={() => {
                               saveBriefingWithHistory(item.content);
                               setIsHistoryOpen(false);
                             }}
                             className="px-3 py-1 bg-accent/10 text-accent text-[9px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                           >
                              Restore
                           </button>
                        </div>
                        <div className="text-xs text-text-secondary line-clamp-3 font-serif italic mb-4">
                           {item.content}
                        </div>
                     </div>
                   ))
                 )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
