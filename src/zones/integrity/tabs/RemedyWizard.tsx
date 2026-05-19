import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  FileText, 
  Database, 
  AlertTriangle,
  Search,
  Filter,
  Check,
  LayoutGrid,
  List as ListIcon,
  Eye,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Fingerprint,
  Activity,
  RefreshCw,
  Zap,
  Sparkles,
  Link
} from 'lucide-react';
import { ProjectData, PendingImport, NodeData, NodeType } from '../../../shared/types';
import { useWorkflows } from '../../../shared/context/WorkflowContext';
import { cn, normalizeText } from '../../../shared/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { AuditResult, runQuickFix } from '../../../shared/lib/integrityUtils';
import { IdentityManager } from '../../../shared/lib/IdentityManager';
import { ProjectOperators } from '../../../shared/lib/projectOperators';

interface RemedyWizardProps {
  project: ProjectData;
  results: AuditResult[];
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  onGoToPhase?: (phaseId: string) => void;
}

export default function RemedyWizard({ project, results, setProject, onSelectNode, onGoToPhase }: RemedyWizardProps) {
  const { import: importWorkflow, ai: aiWorkflow } = useWorkflows();
  const { applyPendingImport, dismissPendingImport } = importWorkflow;
  const { recoveryProposals, setRecoveryProposals, isGeneratingProposals: isAuditing } = aiWorkflow;
  
  const [activeTab, setActiveTab] = useState<'pending' | 'structural' | 'recovery' | 'conflicts' | 'protocols'>('pending');
  const [selectedImportId, setSelectedImportId] = useState<string | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [cohesionConflicts, setCohesionConflicts] = useState<any[]>([]);
  const [selectedConflictId, setSelectedConflictId] = useState<string | null>(null);
  const [cohesionMode, setCohesionMode] = useState<'internal' | 'import' | 'audit'>('internal');
  const [itemPage, setItemPage] = useState(1);
  const itemsPerPage = 8;

  const [editingProposalIdx, setEditingProposalIdx] = useState<number | null>(null);
  const [editingPendingNodeIdx, setEditingPendingNodeIdx] = useState<number | null>(null);
  const [overrideSearch, setOverrideSearch] = useState("");
  
  const pendingImports = project.pendingImports?.filter(p => p.status === 'pending') || [];
  const failingRulesList = results.filter(r => !r.pass);
  const sortedAuditResults = [...results].sort((a, b) => {
    if (a.pass !== b.pass) return a.pass ? 1 : -1;
    // Secondary sort by impact
    const impactOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    const impactA = (a as any).impact || 'info';
    const impactB = (b as any).impact || 'info';
    return (impactOrder[impactA as keyof typeof impactOrder] || 0) - (impactOrder[impactB as keyof typeof impactOrder] || 0);
  });
  
  const recoveredNodes = project.nodes.filter(n => n.tags?.includes('recovered'));

  useEffect(() => {
    if (activeTab === 'recovery' && (recoveryProposals || []).length === 0 && (recoveredNodes || []).length > 0) {
      handleRunRecoveryAudit();
    }
    if (activeTab === 'conflicts' && cohesionMode === 'internal') {
      const conflicts = IdentityManager.findCohesionConflicts(project);
      setCohesionConflicts(conflicts);
    }
  }, [activeTab, cohesionMode]);

  const handleRunRecoveryAudit = async () => {
    try {
      await aiWorkflow.handleRunRecoveryAudit();
    } catch (err) {
      console.error("Recovery audit failed:", err);
    }
  };

  const handleApplyProposal = (proposal: any) => {
    // Logic to merge based on proposal
    setProject(prev => {
      // Find the source of truth node - prefer ID match, then label
      const targetNode = prev.nodes.find(n => n.id === proposal.targetId) || 
                         prev.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.targetLabel));
      const recoveryNode = prev.nodes.find(n => n.id === proposal.sourceId) ||
                           prev.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.sourceLabel));
      
      console.log("Attempting Recovery Merge:", { proposal, targetNode, recoveryNode });

      if (!targetNode || !recoveryNode) {
        console.warn("Could not execute recovery merge: Missing node reference.");
        return prev;
      }

      // Perform merge
      const nextProject = {
        ...prev,
        nodes: prev.nodes.filter(n => n.id !== recoveryNode.id),
        edges: prev.edges.map(e => ({
          ...e,
          from: e.from === recoveryNode.id ? targetNode.id : e.from,
          to: e.to === recoveryNode.id ? targetNode.id : e.to
        })).filter(e => e.from !== e.to),
        // Sync documents
        documents: prev.documents.map(d => ({
          ...d,
          nodeIds: d.nodeIds.map(id => id === recoveryNode.id ? targetNode.id : id)
        }))
      };

      return nextProject;
    });
    
    // Remove from proposals list
    setRecoveryProposals(prev => prev.filter(p => p !== proposal));
  };

  const handleOverridePendingNode = (importId: string, nodeIdx: number, targetNode: NodeData | { id: string, label: string } | null) => {
    setProject(prev => ({
      ...prev,
      pendingImports: prev.pendingImports?.map(p => p.id === importId ? {
        ...p,
        result: {
          ...p.result,
          nodes: p.result.nodes.map((n, i) => i === nodeIdx ? {
            ...n,
            linkedId: targetNode?.id || undefined,
          } : n)
        }
      } : p)
    }));
    setEditingPendingNodeIdx(null);
    setOverrideSearch("");
  };

  const handleOverrideTarget = (proposalIdx: number, targetNode: NodeData) => {
    setRecoveryProposals(prev => prev.map((p, i) => i === proposalIdx ? {
      ...p,
      targetId: targetNode.id,
      targetLabel: targetNode.label,
      mappingStrength: 1.0,
      justification: "Manual Investigator Override: User identified Source of Truth."
    } : p));
    setEditingProposalIdx(null);
    setOverrideSearch("");
  };
  const totalPages = Math.ceil(pendingImports.length / itemsPerPage);
  const paginatedImports = pendingImports.slice((itemPage - 1) * itemsPerPage, itemPage * itemsPerPage);
  const selectedImport = pendingImports.find(p => p.id === selectedImportId);

  const selectedRule = failingRulesList.find(r => r.id === selectedRuleId);

  const handleApply = (id: string) => {
    applyPendingImport(id);
    if (selectedImportId === id) setSelectedImportId(null);
  };

  const handleDismiss = (id: string) => {
    dismissPendingImport(id);
    if (selectedImportId === id) setSelectedImportId(null);
  };

  const handleApplyAll = () => {
    pendingImports.forEach(p => applyPendingImport(p.id));
    setSelectedImportId(null);
  };

  const handleQuickFix = (ruleId: string) => {
    setProject(prev => runQuickFix(prev, ruleId));
  };

  const handleResolveCohesion = (action: 'merge' | 'alias' | 'link' | 'distinct', sourceId: string, targetId: string) => {
    const conflict = cohesionConflicts.find(c => c.id === selectedConflictId);
    
    if (conflict?.isIncoming && selectedImportId) {
      // Handle Incoming Node Resolution (Update Pending Import)
      if (action === 'merge' || action === 'alias') {
        const nodeIdx = selectedImport?.result.nodes.findIndex(n => n.label === conflict.nodes[0].label);
        if (nodeIdx !== undefined && nodeIdx !== -1) {
           handleOverridePendingNode(selectedImportId, nodeIdx, { id: targetId, label: "" });
        }
      } else if (action === 'distinct') {
        const nodeIdx = selectedImport?.result.nodes.findIndex(n => n.label === conflict.nodes[0].label);
        if (nodeIdx !== undefined && nodeIdx !== -1) {
           handleOverridePendingNode(selectedImportId, nodeIdx, { id: '__FORCE_NEW__', label: "" });
        }
      }
      
      setCohesionConflicts(prev => prev.filter(c => c.id !== selectedConflictId));
      setSelectedConflictId(null);
      return;
    }

    setProject(prev => ProjectOperators.resolveCohesionConflict(prev, action, sourceId, targetId));
    
    // Optimistic UI update: remove the conflict and any others involving the merged/aliased nodeB
    setCohesionConflicts(prev => prev.filter(c => {
      if (c.id === selectedConflictId) return false;
      if (action === 'merge' || action === 'alias') {
        // If we merged sourceId into targetId, any other conflict involving sourceId is now invalid
        return c.nodes[0].id !== sourceId && c.nodes[1].id !== sourceId;
      }
      return true;
    }));

    setSelectedConflictId(null);
    
    // If we were in internal mode, a standard refresh happens via useEffect anyway
  };

  const handleApproveProposal = (proposal: any) => {
    setProject(prev => {
      let next = { ...prev };
      
      if (proposal.type === 'create_node') {
        const newNode: NodeData = {
          id: proposal.data.linkedId || crypto.randomUUID(),
          label: proposal.data.label,
          type: proposal.data.type as NodeType,
          description: proposal.data.description || '',
          tags: [...(proposal.data.tags || []), 'ai_generated'],
          sources: proposal.sourceDocId ? [{ label: prev.documents.find(d => d.id === proposal.sourceDocId)?.title || 'Link', url: '' }] : [],
          x: Math.random() * 800,
          y: Math.random() * 600,
        };
        
        if (!prev.nodes.some(n => n.id === newNode.id)) {
          next.nodes = [...prev.nodes, newNode];
        }
      } else if (proposal.type === 'create_edge') {
        const newEdge = {
          from: proposal.data.fromId || prev.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.data.fromLabel))?.id || '',
          to: proposal.data.toId || prev.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.data.toLabel))?.id || '',
          type: 'relation',
          label: proposal.data.label,
          weight: 1,
        };
        
        if (newEdge.from && newEdge.to && !prev.edges.some(e => e.from === newEdge.from && e.to === newEdge.to && e.label === newEdge.label)) {
          next.edges = [...prev.edges, newEdge];
        }
      }
      
      // Update proposal status
      next.proposals = prev.proposals.map(p => p.id === proposal.id ? { ...p, status: 'approved' } : p);
      
      return next;
    });
  };

  const handleDismissProposal = (id: string) => {
    setProject(prev => ({
      ...prev,
      proposals: prev.proposals.map(p => p.id === id ? { ...p, status: 'dismissed' } : p)
    }));
  };

  const handleClearAllProposals = () => {
    setProject(prev => ({
      ...prev,
      proposals: []
    }));
  };

  const handleAuditImportCohesion = (imp: PendingImport) => {
    const conflicts = IdentityManager.findCohesionConflicts(project, imp.result.nodes as NodeData[]);
    setCohesionConflicts(conflicts);
    setCohesionMode('import');
    setActiveTab('conflicts');
    setSelectedConflictId(null);
  };

  const handleAuditRuleNodes = (rule: AuditResult) => {
    const failingNodes = (rule.failingNodeIds || [])
      .map(id => project.nodes.find(n => n.id === id))
      .filter(Boolean) as NodeData[];
    
    if (failingNodes.length === 0) return;

    const conflicts = IdentityManager.findCohesionConflicts(project, failingNodes);
    setCohesionConflicts(conflicts);
    setCohesionMode('audit');
    setActiveTab('conflicts');
    setSelectedConflictId(null);
  };

  const selectedConflict = cohesionConflicts.find(c => c.id === selectedConflictId);
  const pendingProposals = project.proposals?.filter(p => p.status === 'pending') || [];
  const selectedProposal = pendingProposals.find(p => p.id === selectedConflictId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium text-text-primary">Integrity Remedy Wizard</h2>
          <p className="text-text-secondary mt-1">Batch validate and resolve structural intelligence issues.</p>
        </div>
        <div className="flex bg-surface-secondary/80 p-1.5 rounded-xl border border-border/50 backdrop-blur-sm shadow-inner group/tabs">
          <button 
            onClick={() => setActiveTab('pending')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-[2px] transition-all relative flex items-center gap-2",
              activeTab === 'pending' ? "bg-bg text-accent-primary shadow-lg ring-1 ring-border" : "text-text-secondary hover:text-text-primary hover:bg-bg/40"
            )}
          >
            Pending
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-primary/10 text-accent-primary font-mono">{pendingImports.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('structural')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-[2px] transition-all relative flex items-center gap-2 ml-1",
              activeTab === 'structural' ? "bg-bg text-text-primary shadow-lg ring-1 ring-border" : "text-text-secondary hover:text-text-primary hover:bg-bg/40"
            )}
          >
            Structural
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-mono">{failingRulesList.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('recovery')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-[2px] transition-all relative flex items-center gap-2 ml-1 group/tab overflow-hidden",
              activeTab === 'recovery' ? "bg-bg text-text-primary shadow-lg ring-1 ring-border" : "text-text-secondary hover:text-text-primary hover:bg-bg/40",
              recoveredNodes.length === 0 && "opacity-30 cursor-not-allowed grayscale"
            )}
            disabled={recoveredNodes.length === 0}
          >
            Recovery
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-mono">{recoveredNodes.length}</span>
            {recoveredNodes.length > 0 && (
              <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-ping absolute top-1 right-1" />
            )}
            {recoveredNodes.length === 0 && (
              <div className="absolute inset-0 bg-bg/80 opacity-0 group-hover/tab:opacity-100 transition-all duration-300 flex items-center justify-center rounded-lg backdrop-blur-md pointer-events-none border border-border/50 shadow-inner">
                 <div className="flex flex-col items-center gap-1 scale-90 group-hover/tab:scale-100 transition-transform duration-300">
                    <ShieldCheck size={12} className="text-muted/60" />
                    <span className="text-[7px] font-black uppercase tracking-[3px] text-muted/60">IDLE_LOCKED</span>
                 </div>
              </div>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('conflicts')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-[2px] transition-all relative flex items-center gap-2 ml-1",
              activeTab === 'conflicts' ? "bg-bg text-red-500 shadow-lg ring-1 ring-border" : "text-text-secondary hover:text-text-primary hover:bg-bg/40"
            )}
          >
            Cohesion Hub
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 font-mono">{cohesionConflicts.length}</span>
            {cohesionConflicts.length > 0 && (
               <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping absolute top-1 right-1" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('protocols')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-[2px] transition-all relative flex items-center gap-2 ml-1",
              activeTab === 'protocols' ? "bg-bg text-accent-primary shadow-lg ring-1 ring-border" : "text-text-secondary hover:text-text-primary hover:bg-bg/40"
            )}
          >
            Protocols
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-primary/10 text-accent-primary font-mono">{project.proposals?.filter(p => p.status === 'pending').length || 0}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[600px]">
        {/* Sidebar: List of issues */}
        <div className="lg:col-span-4 border border-border rounded-xl bg-surface-primary overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border bg-surface-secondary flex items-center justify-between">
             <div className="flex items-center gap-2">
                <LayoutGrid size={18} className="text-accent-primary" />
                <span className="font-medium text-sm">Task Queue</span>
             </div>
             {activeTab === 'pending' && pendingImports.length > 1 && (
               <button 
                 onClick={handleApplyAll}
                 className="text-xs font-semibold text-accent-primary hover:underline px-2 py-1"
               >
                 Approve All
               </button>
             )}
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {activeTab === 'pending' ? (
              pendingImports.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <CheckCircle2 size={40} className="text-green-500/50 mb-3" />
                  <p className="text-sm font-medium text-text-secondary text-balance">The Integrity Stream is clear.</p>
                  <p className="text-xs text-text-tertiary mt-1">All tactical imports have been validated.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {paginatedImports.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedImportId(item.id)}
                      className={cn(
                        "w-full p-4 flex items-start gap-4 text-left transition-colors",
                        selectedImportId === item.id ? "bg-accent-primary/5" : "hover:bg-surface-secondary"
                      )}
                    >
                      <div className={cn(
                        "mt-1 p-2 rounded-lg",
                        selectedImportId === item.id ? "bg-accent-primary text-white" : "bg-bg text-text-secondary border border-border"
                      )}>
                         <FileText size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={cn("font-medium text-sm text-text-primary", (project.settings.display.compactMode) ? "truncate" : "break-words")}>{item.title}</h4>
                          <span className="text-[10px] uppercase tracking-wider font-bold text-accent-primary shrink-0 bg-accent-primary/10 px-1.5 rounded">
                            {(item.result.nodes || []).length} entities
                          </span>
                        </div>
                        <p className="text-xs text-text-tertiary mt-1 line-clamp-2 leading-relaxed">
                          {item.result.context}
                        </p>
                      </div>
                    </button>
                  ))}
                  
                    {totalPages > 1 && (
                    <div className="p-3 bg-surface-secondary/50 flex items-center justify-between border-t border-border mt-auto backdrop-blur-sm">
                      <button 
                        disabled={itemPage === 1}
                        onClick={() => setItemPage(p => Math.max(1, p - 1))}
                        className="px-3 py-1 text-[9px] font-black uppercase tracking-widest transition-all bg-bg border border-border rounded-lg hover:border-accent-primary hover:text-accent-primary disabled:opacity-20 disabled:hover:border-border disabled:hover:text-muted"
                      >PREV_VEC</button>
                      <div className="flex flex-col items-center">
                        <span className="text-[9px] font-mono font-bold text-text-tertiary tracking-widest uppercase mb-1">
                          REMEDY_VECTOR
                        </span>
                        <span className="text-[8px] font-mono font-bold text-muted/40 tracking-widest leading-none">SEGMENT {itemPage} / {totalPages}</span>
                      </div>
                      <button 
                        disabled={itemPage === totalPages}
                        onClick={() => setItemPage(p => Math.min(totalPages, p + 1))}
                        className="px-3 py-1 text-[9px] font-black uppercase tracking-widest transition-all bg-bg border border-border rounded-lg hover:border-accent-primary hover:text-accent-primary disabled:opacity-20 disabled:hover:border-border disabled:hover:text-muted"
                      >NEXT_VEC</button>
                    </div>
                  )}
                </div>
              )
            ) : activeTab === 'structural' ? (
              sortedAuditResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <ShieldCheck size={40} className="text-green-500/50 mb-3" />
                  <p className="text-sm font-medium text-text-secondary text-balance">Case Integrity Optimal.</p>
                  <p className="text-xs text-text-tertiary mt-1">All methodology protocols are satisfied.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {sortedAuditResults.map((rule) => (
                    <button
                      key={rule.id}
                      onClick={() => setSelectedRuleId(rule.id)}
                      className={cn(
                        "w-full p-4 flex items-start gap-4 text-left transition-colors",
                        selectedRuleId === rule.id ? (rule.pass ? "bg-accent-primary/5" : "bg-amber-500/5") : "hover:bg-surface-secondary"
                      )}
                    >
                      <div className={cn(
                        "mt-1 p-2 rounded-lg",
                        selectedRuleId === rule.id 
                          ? (rule.pass ? "bg-accent-primary text-white" : "bg-amber-500 text-white") 
                          : (rule.pass ? "bg-green-500/10 text-green-500" : "bg-bg text-text-secondary border border-border")
                      )}>
                         {rule.pass ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={cn("font-medium text-sm truncate", rule.pass ? "text-text-tertiary" : "text-text-primary")}>{rule.title}</h4>
                          <span className={cn(
                            "text-[10px] uppercase tracking-wider font-bold shrink-0 px-1.5 rounded",
                            rule.pass ? "bg-green-500/10 text-green-500" : (rule.impact === 'critical' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500")
                          )}>
                            {rule.pass ? 'PASS' : rule.impact}
                          </span>
                        </div>
                        <p className="text-xs text-text-tertiary mt-1 line-clamp-2 leading-relaxed">
                          {rule.detail}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )
            ) : activeTab === 'recovery' ? (
              <div className="divide-y divide-border">
                {recoveredNodes.map((node) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                    className="w-full p-4 flex items-start gap-4 text-left hover:bg-amber-500/5 transition-colors"
                  >
                    <div className="mt-1 p-2 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
                       <Activity size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                       <h4 className="font-medium text-sm text-text-primary truncate">{node.label}</h4>
                       <p className="text-[10px] font-mono text-muted mt-1 uppercase tracking-tighter truncate opacity-60 italic">
                         Nexus ID: {node.id.slice(0, 16)}...
                       </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : activeTab === 'conflicts' ? (
              <div className="divide-y divide-border">
                {cohesionConflicts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-10 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-surface-secondary border border-border flex items-center justify-center">
                       <ShieldCheck size={32} className="text-muted/40" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text-primary uppercase tracking-tight">Identity Cohesion Stable</p>
                      <p className="text-xs text-text-tertiary mt-2 max-w-[200px] mx-auto leading-relaxed italic">
                        No overlapping entity patterns detected in global registry.
                      </p>
                    </div>
                    {failingRulesList.some(r => r.id === 'network-cohesion') && (
                      <button 
                        onClick={() => {
                          const rule = failingRulesList.find(r => r.id === 'network-cohesion');
                          if (rule) handleAuditRuleNodes(rule);
                        }}
                        className="text-[9px] font-black text-accent-primary hover:underline uppercase tracking-widest"
                      >
                        Audit Isolated Anchors
                      </button>
                    )}
                  </div>
                ) : (
                  cohesionConflicts.map((conflict) => (
                    <button
                      key={conflict.id}
                      onClick={() => setSelectedConflictId(conflict.id)}
                      className={cn(
                        "w-full p-4 flex items-start gap-4 text-left transition-colors",
                        selectedConflictId === conflict.id ? "bg-red-500/5" : "hover:bg-surface-secondary"
                      )}
                    >
                      <div className={cn(
                        "mt-1 p-2 rounded-lg",
                        selectedConflictId === conflict.id ? "bg-red-500 text-white" : "bg-bg text-red-500 border border-border"
                      )}>
                         <Fingerprint size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                         <h4 className="font-medium text-sm text-text-primary truncate">{conflict.nodes[0].label} : {conflict.nodes[1].label}</h4>
                         <p className="text-[10px] font-mono text-muted mt-1 uppercase tracking-tighter truncate opacity-60">
                           SIMILARITY: {Math.round(conflict.similarity * 100)}%
                         </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : activeTab === 'protocols' ? (
              <div className="divide-y divide-border">
                {pendingProposals.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-10 text-center space-y-4">
                     <BrainCircuit size={40} className="text-muted/40" />
                     <p className="text-sm font-bold text-text-primary uppercase tracking-tight">Protocols Inactive</p>
                     <p className="text-xs text-text-tertiary mt-2">No pending AI structural protocols found.</p>
                  </div>
                ) : (
                  pendingProposals.map((prop) => (
                    <button
                      key={prop.id}
                      onClick={() => setSelectedConflictId(prop.id)}
                      className={cn(
                        "w-full p-4 flex items-start gap-4 text-left transition-colors",
                        selectedConflictId === prop.id ? "bg-accent-primary/5" : "hover:bg-surface-secondary"
                      )}
                    >
                      <div className={cn(
                        "mt-1 p-2 rounded-lg",
                        selectedConflictId === prop.id ? "bg-accent-primary text-white" : "bg-bg text-accent-primary border border-border"
                      )}>
                         <Sparkles size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                         <h4 className="font-medium text-sm text-text-primary truncate capitalize">{prop.type.replace('_', ' ')}</h4>
                         <p className="text-[10px] font-mono text-muted mt-1 uppercase tracking-tighter truncate opacity-60">
                           CONFIDENCE: {prop.confidence || 'MED'}
                         </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Content Area: Details & Actions */}
        <div className="lg:col-span-8 border border-border rounded-xl bg-surface-primary overflow-hidden flex flex-col">
          {activeTab === 'pending' && selectedImport ? (
            <AnimatePresence mode="wait">
              <motion.div 
                key={selectedImport.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {/* Header */}
                <div className="p-10 border-b border-border bg-gradient-to-br from-surface-secondary/80 to-bg flex flex-col gap-8 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                      <Zap size={160} className="text-accent-primary" />
                   </div>
                   
                   <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-3">
                        <h3 className="text-3xl font-bold tracking-tighter text-text-primary leading-none">{selectedImport.title}</h3>
                        <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[9px] font-black uppercase tracking-[3px] text-amber-500 shadow-sm whitespace-nowrap">
                           {selectedImport.file?.mimeType?.split('/')[1]?.toUpperCase() || 'DATA_VEC'}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary font-serif italic uppercase tracking-[3.5px] opacity-60 max-w-2xl leading-relaxed">
                        {selectedImport.result.context || "Intelligent extraction protocol for technical evidence integration."}
                      </p>
                   </div>

                   <div className="flex items-center gap-4 relative z-10">
                      <button 
                        onClick={() => handleDismiss(selectedImport.id)}
                        className="flex-1 py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] font-black uppercase tracking-[4px] hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-xl shadow-red-500/10 flex items-center justify-center gap-3 group/discard active:scale-[0.98]"
                      >
                        <Trash2 size={16} className="group-hover/discard:-rotate-12 transition-transform" />
                        Discard Protocol
                      </button>
                      <button 
                        onClick={() => handleApply(selectedImport.id)}
                        className="flex-[2] py-4 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-500 text-[11px] font-black uppercase tracking-[4px] hover:bg-green-500 hover:text-white hover:border-green-500 transition-all shadow-xl shadow-green-500/10 flex items-center justify-center gap-3 group/approve active:scale-[0.98]"
                      >
                        <CheckCircle2 size={18} className="group-hover/approve:scale-110 transition-transform" />
                        Approve & Sync Integral
                      </button>
                   </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                   {/* Context / Summary */}
                   <section className="relative group/atmospheric">
                      <div className="flex items-center gap-3 mb-5 text-accent-primary">
                        <div className="p-2 bg-accent-primary/5 rounded-xl border border-accent-primary/10">
                          <Database size={18} />
                        </div>
                        <h4 className="font-black text-[10px] uppercase tracking-[5px]">Atmospheric Analysis</h4>
                      </div>
                      <div className="bg-surface-secondary/30 backdrop-blur-sm border border-border rounded-3xl p-10 leading-loose text-text-secondary text-[15px] font-serif italic shadow-inner border-l-accent-primary/40 border-l-[6px] group-hover/atmospheric:border-l-accent-primary transition-all relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.02] pointer-events-none">
                           <Database size={120} />
                        </div>
                        {selectedImport.result.context}
                      </div>
                   </section>

                   {/* Proposed Entities */}
                   <section className="bg-bg/50 border border-border/50 rounded-3xl p-6 shadow-sm overflow-hidden relative group/section">
                      <div className="absolute top-0 right-0 p-3 opacity-5 group-hover/section:opacity-10 transition-opacity pointer-events-none">
                        <Fingerprint size={120} className="text-accent-primary" />
                      </div>
                      <div className="flex items-center justify-between mb-6 relative">
                         <div className="flex items-center gap-3">
                          <div className="p-2 bg-accent-primary/10 rounded-xl">
                           <CheckCircle2 size={20} className="text-accent-primary" />
                          </div>
                          <div>
                           <h3 className="font-bold text-xs uppercase tracking-[3px] text-accent-primary">Proposed Entities</h3>
                           <p className="text-[10px] text-muted mt-0.5 font-medium">Tactical intelligence extracted for case integration.</p>
                          </div>
                         </div>
                         <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handleAuditImportCohesion(selectedImport)}
                              className="px-3 py-1 bg-red-500/10 text-red-500 border border-red-500/30 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-sm flex items-center gap-1.5"
                            >
                              <Fingerprint size={10} />
                              Audit Cohesion Hub
                            </button>
                            <span className="text-[10px] font-mono text-muted bg-surface-secondary px-2.5 py-1 rounded-full border border-border/50 shadow-inner">
                                {(selectedImport.result.nodes || []).length} NODES IDENTIFIED
                            </span>
                         </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                        {(selectedImport.result.nodes || []).map((node, i) => {
                          const exists = IdentityManager.resolveCanonical(project, node.label);
                          const mergeProposal = selectedImport.result.mergeProposals?.find(mp => mp.incomingNodeIndex === i);
                          const isExact = exists && (exists.label || "").toLowerCase() === (node.label || "").toLowerCase();
                          
                          return (
                            <div 
                              key={i} 
                              className="p-5 rounded-2xl bg-bg border border-border hover:border-accent-primary/40 hover:shadow-xl hover:shadow-accent-primary/5 transition-all group/node relative overflow-hidden"
                            >
                               <div className="absolute top-0 right-0 w-1 h-full bg-accent-primary/0 group-hover/node:bg-accent-primary/40 transition-all" />
                              <div className="mt-1 p-2.5 rounded-xl bg-accent-primary/5 text-accent-primary group-hover/node:bg-accent-primary group-hover/node:text-white transition-all transform group-hover/node:scale-105 shadow-sm relative shrink-0">
                                 <div className="w-5 h-5 flex items-center justify-center font-bold text-[10px] tracking-tighter">
                                  {node.type?.substring(0, 2).toUpperCase() || 'E'}
                                 </div>
                                 <button 
                                  onClick={() => setEditingPendingNodeIdx(editingPendingNodeIdx === i ? null : i)}
                                  className="absolute -top-1 -right-1 p-1 bg-surface-secondary border border-border rounded-lg text-muted opacity-0 group-hover/node:opacity-100 hover:text-accent-primary transition-all shadow-sm"
                                  title="Override Identity Match"
                                 >
                                   <Fingerprint size={10} />
                                 </button>
                              </div>
                              <div className="flex-1 min-w-0">
                                 <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                  <span className={cn("font-bold text-sm text-text-primary capitalize tracking-tight", (project.settings.display.compactMode) ? "truncate" : "break-words")}>
                                    {node.label}
                                  </span>
                                  
                                  {node.linkedId === '__FORCE_NEW__' ? (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-secondary text-muted border border-border rounded-lg text-[8px] font-black uppercase tracking-widest shadow-sm">
                                       <XCircle size={10} /> IDENTITY ISOLATION
                                    </div>
                                  ) : node.linkedId ? (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-accent-primary/10 text-accent-primary border border-accent-primary/30 rounded-lg text-[8px] font-black uppercase tracking-widest shadow-sm">
                                       <Fingerprint size={10} /> MANUAL RESOLUTION
                                    </div>
                                  ) : mergeProposal ? (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/30 rounded-lg text-[8px] font-black uppercase tracking-widest shadow-sm animate-pulse">
                                       <Zap size={10} /> INTELLIGENT MERGE
                                    </div>
                                  ) : exists ? (
                                     <div className={cn(
                                       "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border shadow-sm transition-all",
                                       isExact ? "bg-blue-500/10 text-blue-400 border-blue-500/30" : "bg-red-500/10 text-red-500 border-red-500/30 animate-pulse"
                                     )}>
                                       {isExact ? <Check size={10} /> : <AlertTriangle size={10} />}
                                       {isExact ? 'OPTIMAL MATCH' : 'CONFLICT_SUSPECT'}
                                     </div>
                                  ) : null}

                                  <span className={cn(
                                    "text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest ml-auto opacity-70",
                                    node.confidence === 'high' ? "bg-green-500/10 text-green-500" :
                                    node.confidence === 'low' ? "bg-yellow-500/10 text-yellow-500" :
                                    "bg-blue-500/10 text-blue-500"
                                  )}>
                                    {node.confidence || 'med'}
                                  </span>
                                 </div>
                                 <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2 opacity-80 italic font-serif group-hover/node:opacity-100 transition-opacity">
                                   {node.description || "No tactical details provided."}
                                 </p>

                                 {editingPendingNodeIdx === i && (
                                   <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-4 p-3 rounded-xl bg-surface-secondary border border-accent-primary/20"
                                   >
                                      <div className="flex items-center gap-2 mb-2">
                                        <Search size={10} className="text-muted" />
                                        <input 
                                          type="text"
                                          autoFocus
                                          className="bg-transparent border-none outline-none text-[10px] w-full placeholder:text-muted/50 font-mono"
                                          placeholder="SEARCH GLOBAL REGISTRY..."
                                          value={overrideSearch}
                                          onChange={e => setOverrideSearch(e.target.value)}
                                        />
                                        <div className="flex items-center gap-2 shrink-0">
                                          {node.linkedId !== '__FORCE_NEW__' && (
                                            <button 
                                              onClick={() => handleOverridePendingNode(selectedImport.id, i, { id: '__FORCE_NEW__', label: node.label })}
                                              className="text-[9px] font-bold text-accent-primary hover:underline"
                                              title="Prevent merging with existing entities"
                                            >
                                              FORCE NEW
                                            </button>
                                          )}
                                          {node.linkedId && (
                                            <button 
                                              onClick={() => handleOverridePendingNode(selectedImport.id, i, null)}
                                              className="text-[9px] font-bold text-red-500 hover:underline"
                                            >
                                              {node.linkedId === '__FORCE_NEW__' ? 'RESET' : 'CLEAR'}
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                      <div className="max-h-32 overflow-y-auto space-y-1 custom-scrollbar">
                                        {project.nodes
                                          .filter(n => (n.label || "").toLowerCase().includes((overrideSearch || "").toLowerCase()))
                                          .filter(n => n.id !== node.linkedId)
                                          .slice(0, 10)
                                          .map(n => (
                                            <button
                                              key={n.id}
                                              onClick={() => handleOverridePendingNode(selectedImport.id, i, n)}
                                              className="w-full text-left p-1.5 rounded hover:bg-accent-primary/10 text-[9px] font-bold flex items-center justify-between group/item"
                                            >
                                              <span className="truncate">{n.label} <span className="opacity-40 italic">({n.type})</span></span>
                                              <span className="opacity-0 group-hover/item:opacity-100 text-accent-primary text-[8px] uppercase">LINK</span>
                                            </button>
                                          ))
                                        }
                                      </div>
                                   </motion.div>
                                 )}

                                 {(node.linkedId || (exists && !isExact)) && (
                                   <div className={cn(
                                     "mt-2 text-[9px] italic border-l-2 pl-2 py-1 rounded-r",
                                     node.linkedId === '__FORCE_NEW__' ? "text-muted bg-surface-secondary border-border" :
                                     node.linkedId ? "text-accent-primary bg-accent-primary/5 border-accent-primary/30" : "text-blue-400/80 bg-blue-500/5 border-blue-400/20"
                                   )}>
                                     {node.linkedId === '__FORCE_NEW__'
                                       ? "Identity Isolation: Will be created as a new entity."
                                       : node.linkedId 
                                         ? `Linked to: "${project.nodes.find(n => n.id === node.linkedId)?.label}"` 
                                         : `Canonical match detect: "${exists.label}"`
                                     }
                                   </div>
                                 )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                   </section>

                   {/* Proposed Relationships */}
                   <section>
                      <div className="flex items-center gap-2 mb-4 text-accent-primary">
                        <ArrowRight size={18} />
                        <h4 className="font-semibold text-sm uppercase tracking-wider">Relational Mapping</h4>
                      </div>
                      <div className="bg-bg border border-border rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead className="bg-surface-secondary border-b border-border">
                            <tr>
                              <th className="px-4 py-2 font-medium text-text-tertiary text-[10px] uppercase tracking-widest">Subject</th>
                              <th className="px-4 py-2 font-medium text-text-tertiary text-[10px] uppercase tracking-widest text-center">Protocol</th>
                              <th className="px-4 py-2 font-medium text-text-tertiary text-[10px] uppercase tracking-widest">Object</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {(selectedImport.result.edges || []).map((edge, i) => (
                              <tr key={i} className="hover:bg-accent-primary/5 transition-colors">
                                <td className="px-4 py-3 font-medium text-text-primary">{edge.from}</td>
                                <td className="px-4 py-3 text-center">
                                  <span className="px-2 py-0.5 rounded bg-surface-secondary border border-border text-[10px] text-text-secondary font-mono italic">
                                    {edge.label}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-medium text-text-primary">{edge.to}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {(selectedImport.result.edges || []).length === 0 && (
                          <div className="p-8 text-center text-text-tertiary text-xs italic">
                            No direct relational proposals recorded.
                          </div>
                        )}
                      </div>
                   </section>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : activeTab === 'recovery' ? (
            <AnimatePresence mode="wait">
              <motion.div 
                key="recovery-lab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                <div className="p-8 border-b border-border bg-gradient-to-r from-amber-500/5 to-bg flex items-center justify-between">
                   <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-inner">
                         <Zap size={28} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold tracking-tight uppercase">Rapid Intel Protocol</h3>
                        <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">
                           Autonomous Structural Identification & Evidence Matching
                        </p>
                      </div>
                   </div>
                   <button 
                    disabled={isAuditing}
                    onClick={handleRunRecoveryAudit}
                    className="px-6 py-2.5 rounded-xl bg-bg border border-border text-xs font-bold uppercase tracking-widest hover:border-amber-500 hover:text-amber-500 transition-all flex items-center gap-2 group/audit shadow-sm"
                   >
                     {isAuditing ? (
                        <>
                          <Activity size={16} className="animate-spin" />
                          Analyzing Structural Nexus...
                        </>
                     ) : (
                        <>
                          <Sparkles size={16} className="group-hover/audit:scale-110 transition-transform" />
                          Re-Run Protocol
                        </>
                     )}
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                   {isAuditing && (recoveryProposals || []).length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full space-y-6 py-20">
                         <div className="relative">
                            <Activity size={60} className="text-amber-500/20 animate-pulse" />
                            <div className="absolute inset-0 flex items-center justify-center">
                               <ShieldCheck size={30} className="text-amber-500 animate-bounce" />
                            </div>
                         </div>
                         <div className="text-center">
                            <h4 className="text-lg font-medium text-text-primary">Tracing Digital Archive Sources</h4>
                            <p className="text-sm text-text-tertiary mt-2">Cross-referencing orphaned edges with canonical identity patterns...</p>
                         </div>
                      </div>
                   ) : (recoveryProposals || []).length > 0 ? (
                      <div className="space-y-6">
                         <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-black uppercase tracking-widest text-text-tertiary">Extraction Proposals ({(recoveryProposals || []).length})</h4>
                            <span className="text-[10px] text-muted font-mono italic">AI identified potential Source of Truth matches.</span>
                         </div>
                         <div className="grid gap-4">
                           {(recoveryProposals || []).filter(p => project.nodes.some(n => n.id === p.sourceId)).map((proposal, idx) => (
                             <div key={idx} className="p-6 rounded-2xl bg-bg border border-border hover:border-amber-500/40 transition-all group/prop relative overflow-hidden">
                               <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover/prop:opacity-10 transition-opacity">
                                  <Link size={80} />
                               </div>
                               <div className="flex items-start justify-between mb-4">
                                  <div className="flex items-center gap-3">
                                     <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
                                        <Activity size={18} />
                                     </div>
                                     <div>
                                        <div className="text-[10px] text-muted font-bold uppercase tracking-tighter mb-0.5">Recovery Target</div>
                                        <div className="text-sm font-bold text-text-primary">{proposal.sourceLabel || "Unknown Resource"}</div>
                                     </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                     <div className="h-0.5 w-12 bg-border relative">
                                        <ChevronRight size={14} className="absolute -right-2 -top-1.5 text-border" />
                                     </div>
                                  </div>
                                  <div className="flex items-center gap-3 text-right">
                                     <div>
                                        <div className="text-[10px] text-muted font-bold uppercase tracking-tighter mb-0.5">Source of Truth</div>
                                        <div className="text-sm font-bold text-accent-primary">{proposal.targetLabel || "New Identity Pattern"}</div>
                                     </div>
                                     <button 
                                      onClick={() => setEditingProposalIdx(editingProposalIdx === idx ? null : idx)}
                                      className={cn(
                                        "p-2 rounded-xl border transition-all",
                                        editingProposalIdx === idx ? "bg-accent-primary text-white border-accent-primary" : "bg-accent-primary/10 text-accent-primary border-accent-primary/20 hover:bg-accent-primary hover:text-white"
                                      )}
                                     >
                                        <Fingerprint size={18} />
                                     </button>
                                  </div>
                               </div>

                               {editingProposalIdx === idx && (
                                 <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="mb-6 p-4 rounded-xl bg-surface-secondary border border-accent-primary/30"
                                 >
                                    <div className="flex items-center gap-2 mb-3">
                                      <Search size={12} className="text-muted" />
                                      <input 
                                        type="text"
                                        autoFocus
                                        className="bg-transparent border-none outline-none text-xs w-full placeholder:text-muted/50"
                                        placeholder="SEARCH GLOBAL REGISTRY FOR CORRECT TARGET..."
                                        value={overrideSearch}
                                        onChange={e => setOverrideSearch(e.target.value)}
                                      />
                                    </div>
                                    <div className="max-h-40 overflow-y-auto space-y-1 custom-scrollbar">
                                      {project.nodes
                                        .filter(n => !n.tags?.includes('recovered') && n.id !== proposal.sourceId)
                                        .filter(n => normalizeText(n.label).includes(normalizeText(overrideSearch)))
                                        .slice(0, 10)
                                        .map(n => (
                                          <button
                                            key={n.id}
                                            onClick={() => handleOverrideTarget(idx, n)}
                                            className="w-full text-left p-2 rounded hover:bg-accent-primary/10 text-[10px] font-bold flex items-center justify-between group/item"
                                          >
                                            <span>{n.label} <span className="text-muted opacity-50 ml-1">({n.type})</span></span>
                                            <span className="opacity-0 group-hover/item:opacity-100 text-accent-primary transition-opacity">CHOOSE TARGET</span>
                                          </button>
                                        ))
                                      }
                                    </div>
                                 </motion.div>
                               )}

                               <div className="grid grid-cols-2 gap-4 mt-6">
                                  <div className="bg-surface-secondary/50 p-4 rounded-xl border border-border/50">
                                     <div className="text-[9px] font-black uppercase text-muted tracking-widest mb-2 flex items-center gap-1.5">
                                        <Database size={10} /> Structural Nexus
                                     </div>
                                     <p className="text-xs text-text-secondary leading-relaxed italic">
                                        {proposal.justification || "Structural bridge detected between evidence silos."}
                                     </p>
                                  </div>
                                  <div className="bg-accent-primary/[0.02] p-4 rounded-xl border border-accent-primary/10">
                                     <div className="text-[9px] font-black uppercase text-accent-primary tracking-widest mb-2 flex items-center gap-1.5">
                                        <Sparkles size={10} /> Intelligence Signal
                                     </div>
                                     <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
                                           <div 
                                              className="h-full bg-accent-primary" 
                                              style={{ width: `${(proposal.mappingStrength || 0.8) * 100}%` }} 
                                           />
                                        </div>
                                        <span className="text-[10px] font-mono font-bold text-accent-primary">
                                           {Math.round((proposal.mappingStrength || 0.8) * 100)}%
                                        </span>
                                     </div>
                                     <div className="mt-2 flex flex-wrap gap-1">
                                        {proposal.evidenceTraces?.map((trace: string, i: number) => (
                                          <span key={i} className="text-[8px] px-1.5 py-0.5 bg-accent-primary/5 text-accent-primary rounded font-bold border border-accent-primary/10 uppercase italic">
                                             {trace}
                                          </span>
                                        ))}
                                     </div>
                                  </div>
                               </div>

                               <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-border/50">
                                  <button 
                                    onClick={() => proposal.targetId && onSelectNode(proposal.targetId)}
                                    className="px-4 py-2 text-xs font-bold text-muted hover:text-text-primary transition-colors flex items-center gap-2"
                                  >
                                     <Eye size={14} />
                                     Inspect Target
                                  </button>
                                  <button 
                                    onClick={() => handleApplyProposal(proposal)}
                                    className="px-6 py-2 bg-accent-primary text-white text-[11px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-accent-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                  >
                                     Authorize Merge
                                  </button>
                               </div>
                             </div>
                           ))}
                         </div>
                      </div>
                   ) : (
                      <div className="flex flex-col items-center justify-center h-full space-y-8 py-20">
                         <div className="w-24 h-24 bg-surface-secondary rounded-full flex items-center justify-center border border-border group">
                            <Activity size={40} className="text-muted group-hover:text-amber-500 transition-colors" />
                         </div>
                         <div className="text-center max-w-sm">
                            <h4 className="text-lg font-bold text-text-primary uppercase tracking-tight">System Ready for Protocol</h4>
                            <p className="text-sm text-text-secondary mt-3 leading-relaxed">
                               The Integrity Lab has detected <b>{recoveredNodes.length}</b> entities in technical recovery. 
                               Execute the Rapid Intel Protocol to reconcile these placeholders with their investigative counterparts.
                            </p>
                            <button 
                              onClick={handleRunRecoveryAudit}
                              className="mt-8 px-10 py-3 bg-amber-500 text-bg text-[11px] font-black uppercase tracking-[3px] rounded-xl shadow-xl shadow-amber-500/20 hover:bg-amber-400 transition-all font-sans"
                            >
                               Initialize Audit
                            </button>
                         </div>
                      </div>
                   )}
                </div>
              </motion.div>
            </AnimatePresence>
          ) : activeTab === 'structural' && selectedRule ? (
            <AnimatePresence mode="wait">
              <motion.div 
                key={selectedRule.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-500",
                  selectedRule.pass ? "bg-green-500 text-white shadow-green-500/20" : 
                  (selectedRule.impact === 'critical' ? "bg-red-500 text-white shadow-red-500/20" : "bg-amber-500 text-white shadow-amber-500/20")
                )}>
                  {selectedRule.pass ? <CheckCircle2 size={32} /> : <AlertTriangle size={32} />}
                </div>
                <div>
                   <h3 className="text-3xl font-bold tracking-tight text-text-primary uppercase leading-tight">{selectedRule.title}</h3>
                   <div className="flex items-center justify-center gap-2 mt-2">
                     <div className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest", selectedRule.pass ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500")}>
                        {selectedRule.pass ? "Condition Satisfied" : "Remediation Required"}
                     </div>
                   </div>
                   <p className="text-base text-text-secondary mt-5 max-w-xl mx-auto leading-relaxed italic font-serif opacity-80">
                     "{selectedRule.detail}"
                   </p>
                </div>
                
                {(!selectedRule.pass || (selectedRule.failingNodeIds || []).length > 0) && (
                  <div className="bg-surface-secondary/50 border border-border/80 rounded-2xl p-8 w-full max-w-2xl text-left backdrop-blur-sm shadow-inner">
                     <h4 className="text-[9px] uppercase tracking-[4px] font-black text-text-tertiary mb-5 flex items-center gap-3">
                       <div className="h-px flex-1 bg-border/50"></div>
                       {selectedRule.pass ? "Validated Entities" : "Compromised Entities"} ({selectedRule.failingNodeIds?.length || 0})
                       <div className="h-px flex-1 bg-border/50"></div>
                     </h4>
                     <div className="flex flex-wrap gap-2">
                        {(selectedRule.failingNodeIds || []).map(id => {
                          const node = project.nodes.find(n => n.id === id);
                          if (!node) return null;
                          const hasMatch = project.nodes.some(n => n.id !== node.id && IdentityManager.isFuzzyMatch(n.label, node.label));
                          return (
                            <button 
                              key={id} 
                              onClick={() => onSelectNode(id)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg bg-bg border transition-all flex items-center gap-2 group/ent",
                                !selectedRule.pass && hasMatch ? "border-red-500/30 hover:border-red-500" : "border-border hover:border-accent-primary"
                              )}
                            >
                              <span className="text-xs text-text-primary font-medium">{node.label}</span>
                              {!selectedRule.pass && hasMatch && (
                                <div className="flex items-center gap-1 px-1 py-0.5 bg-red-500/10 rounded text-[7px] font-black text-red-500 uppercase tracking-tighter animate-pulse">
                                   <AlertTriangle size={8} /> DUPLICATE
                                </div>
                              )}
                              {node.tags?.includes('recovered') && (
                                <div className="flex items-center gap-1.5 px-1.5 py-1 bg-amber-500/10 rounded-lg text-[7px] font-black text-amber-500 uppercase tracking-widest border border-amber-500/20 shadow-sm animate-in fade-in zoom-in duration-300">
                                   <Activity size={10} className="animate-pulse" /> SCAN_RECOVERED
                                </div>
                              )}
                            </button>
                          );
                        })}
                        {(selectedRule.failingNodeIds || []).length === 0 && (
                          <div className="w-full text-center py-4 bg-bg/40 rounded-xl border border-dashed border-border/50">
                             <p className="text-[10px] font-bold text-muted uppercase tracking-widest">No target identifiers linked to this audit rule.</p>
                          </div>
                        )}
                     </div>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-6">
                  {selectedRule.targetPhaseId && (
                    <button 
                      onClick={() => onGoToPhase?.(selectedRule.targetPhaseId!)}
                      className="px-8 py-3 rounded-xl bg-accent-primary/10 border border-accent-primary/30 text-accent-primary font-bold text-[11px] uppercase tracking-[2px] hover:bg-accent-primary hover:text-white transition-all flex items-center gap-3 group/nav shadow-lg shadow-accent-primary/10"
                    >
                      <Fingerprint size={16} />
                      Navigate to {selectedRule.targetPhaseId === 'ph1' ? 'Phase 01: Baseline' : `Phase ${selectedRule.targetPhaseId.replace('ph', '')}`}
                      <ChevronRight size={16} className="group-hover/nav:translate-x-1 transition-transform" />
                    </button>
                  )}
                  {selectedRule.hasFix && (
                    <button 
                      onClick={() => handleQuickFix(selectedRule.id)}
                      className="px-8 py-3 rounded-xl bg-bg border border-border text-text-primary font-bold text-[11px] uppercase tracking-[2px] hover:border-accent-primary hover:text-accent-primary transition-all shadow-sm"
                    >
                      Apply Automated Fix
                    </button>
                  )}
                  {(selectedRule.failingNodeIds || []).length > 0 && (
                    <button 
                      onClick={() => handleAuditRuleNodes(selectedRule)}
                      className="px-8 py-3 rounded-xl bg-accent-primary text-white font-black text-[11px] uppercase tracking-[3px] hover:bg-accent-primary/90 transition-all shadow-lg shadow-accent-primary/20 flex items-center gap-2 group/audit"
                    >
                      <Fingerprint size={16} className="group-hover/audit:scale-110 transition-transform" />
                      Suggest Connections
                    </button>
                  )}
                  <button className="px-8 py-3 rounded-xl border border-border text-text-secondary font-medium hover:bg-surface-secondary transition-all">
                    Dismiss Warning
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : activeTab === 'conflicts' && selectedConflict ? (
            <AnimatePresence mode="wait">
               <motion.div 
                key={selectedConflict.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                <div className="p-10 border-b border-border bg-gradient-to-br from-red-500/5 to-bg flex flex-col gap-8">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 border border-red-500/20 shadow-inner">
                             <Fingerprint size={28} />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold tracking-tight uppercase">Cohesion Collision</h3>
                            <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">
                               Structural Identity overlap detected between global registry modules.
                            </p>
                          </div>
                       </div>
                       <div className="text-right">
                          {(cohesionMode === 'import' || cohesionMode === 'audit') && (
                             <button 
                               onClick={() => {
                                 setCohesionMode('internal');
                                 setSelectedConflictId(null);
                               }}
                               className="text-[9px] font-black text-accent-primary hover:underline uppercase tracking-widest block mb-4"
                             >
                               RETURN TO INTERNAL HUB
                             </button>
                          )}
                          <div className="text-[10px] font-black tracking-widest text-text-tertiary mb-1">PROBABILITY</div>
                          <div className="text-3xl font-mono font-bold text-red-500">
                            {Math.round(selectedConflict.similarity * 100)}%
                          </div>
                       </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block">
                         <div className="w-12 h-12 bg-bg border border-border rounded-full flex items-center justify-center text-red-500 shadow-xl group">
                            <Activity size={20} className="animate-pulse" />
                         </div>
                      </div>

                      {selectedConflict.nodes.map((node: NodeData, idx: number) => (
                        <div key={node.id} className="p-8 rounded-3xl bg-bg border border-border relative overflow-hidden group/conf">
                           <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover/conf:opacity-10 transition-opacity">
                              <span className="text-8xl font-black">{idx + 1}</span>
                           </div>
                           <div className="flex items-center gap-3 mb-4">
                              <span className="px-3 py-1 bg-accent-primary/10 text-accent-primary text-[10px] font-black uppercase tracking-widest rounded-lg">
                                 {node.type}
                              </span>
                              <span className="text-[10px] font-mono text-muted">ID: {node.id.slice(0, 8)}</span>
                           </div>
                           <h3 className="text-2xl font-bold tracking-tight uppercase group-hover/conf:text-accent-primary transition-colors">{node.label}</h3>
                           <p className="text-xs text-text-secondary leading-relaxed line-clamp-4 italic mb-6 border-l-2 border-border/40 pl-4 py-1 group-hover/conf:border-accent-primary/40 transition-colors">
                              {node.description || "No foundational tactical data recorded for this identification pattern."}
                           </p>
                           <div className="flex flex-wrap gap-2">
                             {node.tags.map(tag => (
                               <span key={tag} className="px-2 py-0.5 bg-surface-secondary text-[9px] font-bold text-text-tertiary rounded border border-border uppercase">
                                  {tag}
                               </span>
                             ))}
                             {node.aliases?.map(alias => (
                               <span key={alias} className="px-2 py-0.5 bg-blue-500/10 text-[9px] font-bold text-blue-400 rounded border border-blue-500/20 uppercase italic">
                                  {alias}
                               </span>
                             ))}
                           </div>
                        </div>
                      ))}
                   </div>

                   <section className="pt-8 border-t border-border">
                      <h4 className="text-xs font-black uppercase tracking-[3px] text-text-tertiary mb-8 text-center">Resolution Strategy</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         <button 
                           onClick={() => handleResolveCohesion('merge', selectedConflict.nodes[1].id, selectedConflict.nodes[0].id)}
                           className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-accent-primary text-white hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-accent-primary/20 text-center"
                         >
                            <Sparkles size={24} />
                            <div>
                               <div className="text-[11px] font-black uppercase tracking-widest mb-1">Hard Merge</div>
                               <div className="text-[10px] opacity-70 leading-tight">Consolidate all structure, sources, and tags into one node.</div>
                            </div>
                         </button>

                         <button 
                           onClick={() => handleResolveCohesion('alias', selectedConflict.nodes[1].id, selectedConflict.nodes[0].id)}
                           className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-surface-secondary border border-border hover:border-accent-primary hover:text-accent-primary transition-all text-center"
                         >
                            <Fingerprint size={24} className="text-accent-primary" />
                            <div>
                               <div className="text-[11px] font-black uppercase tracking-widest mb-1">Soft Alias</div>
                               <div className="text-[10px] text-text-secondary leading-tight">Link as an internal name variant. Repaint edges but hide second node.</div>
                            </div>
                         </button>

                         <button 
                           onClick={() => handleResolveCohesion('link', selectedConflict.nodes[1].id, selectedConflict.nodes[0].id)}
                           className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-surface-secondary border border-border hover:border-accent-primary hover:text-accent-primary transition-all text-center"
                         >
                            <Link size={24} className="text-amber-500" />
                            <div>
                               <div className="text-[11px] font-black uppercase tracking-widest mb-1">Identity Link</div>
                               <div className="text-[10px] text-text-secondary leading-tight">Preserve both nodes but link via "SAME_AS" structural edge.</div>
                            </div>
                         </button>

                         <button 
                           onClick={() => handleResolveCohesion('distinct', selectedConflict.nodes[1].id, selectedConflict.nodes[0].id)}
                           className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-surface-secondary border border-border hover:border-red-500 hover:text-red-500 transition-all text-center"
                         >
                            <ShieldCheck size={24} className="text-red-500" />
                            <div>
                               <div className="text-[11px] font-black uppercase tracking-widest mb-1">Mark Distinct</div>
                               <div className="text-[10px] text-text-secondary leading-tight">Whitelists this pair. Explictly declare them as separate entities.</div>
                            </div>
                         </button>
                      </div>
                   </section>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : activeTab === 'protocols' && selectedProposal ? (
            <AnimatePresence mode="wait">
               <motion.div 
                key={selectedProposal.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                <div className="p-10 border-b border-border bg-gradient-to-br from-accent-primary/5 to-bg flex flex-col gap-8">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-accent-primary/10 rounded-2xl flex items-center justify-center text-accent-primary border border-accent-primary/20 shadow-inner">
                             <Sparkles size={28} />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold tracking-tight uppercase">Remedy Protocol</h3>
                            <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">
                               Intelligent suggested structural update for investigation integrity.
                            </p>
                          </div>
                       </div>
                    </div>

                    <div className="flex items-center gap-4">
                       <button 
                         onClick={() => handleDismissProposal(selectedProposal.id)}
                         className="flex-1 py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] font-black uppercase tracking-[4px] hover:bg-red-500 hover:text-white transition-all shadow-xl shadow-red-500/10 flex items-center justify-center gap-3"
                       >
                         <Trash2 size={16} /> Discard Protocol
                       </button>
                       <button 
                         onClick={() => handleApproveProposal(selectedProposal)}
                         className="flex-[2] py-4 rounded-2xl bg-accent-primary text-white text-[11px] font-black uppercase tracking-[4px] hover:bg-accent-primary/90 transition-all shadow-xl shadow-accent-primary/20 flex items-center justify-center gap-3"
                       >
                         <Check size={18} /> Execute Protocol
                       </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                   <section>
                      <div className="text-[10px] font-black uppercase text-accent-primary tracking-[3px] mb-4 flex items-center gap-2">
                        <Database size={14} /> Methodology Justification
                      </div>
                      <div className="p-8 bg-bg border border-border rounded-3xl leading-loose text-text-secondary text-sm font-serif italic border-l-4 border-l-accent-primary">
                        "{selectedProposal.justification}"
                      </div>
                   </section>

                   <section>
                      <div className="text-[10px] font-black uppercase text-accent-primary tracking-[3px] mb-4 flex items-center gap-2">
                        <Fingerprint size={14} /> Structural Update
                      </div>
                      <div className="p-8 bg-surface-secondary border border-border rounded-3xl">
                         <div className="flex items-center gap-4 mb-6">
                            <span className="px-3 py-1 bg-accent-primary/10 text-accent-primary text-[10px] font-black uppercase tracking-widest rounded-lg border border-accent-primary/20">
                               {selectedProposal.type.toUpperCase()}
                            </span>
                            <span className="text-[10px] font-mono text-muted lowercase opacity-60 italic">
                               Ref: {selectedProposal.id.slice(0, 12)}...
                            </span>
                         </div>
                         
                         {selectedProposal.type === 'create_node' && (
                           <div className="space-y-4">
                              <div className="text-2xl font-bold tracking-tight text-text-primary uppercase">{selectedProposal.data.label}</div>
                              <div className="text-xs text-text-tertiary uppercase tracking-widest font-black flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-accent-primary" />
                                {selectedProposal.data.type}
                              </div>
                              <p className="text-sm text-text-secondary leading-relaxed border-t border-border pt-4 mt-4">
                                {selectedProposal.data.description}
                              </p>
                           </div>
                         )}

                         {selectedProposal.type === 'create_edge' && (
                           <div className="flex items-center justify-between gap-8 py-4">
                              <div className="flex-1 p-6 bg-bg border border-border rounded-2xl text-center">
                                 <div className="text-sm font-bold">{selectedProposal.data.fromLabel}</div>
                              </div>
                              <div className="flex flex-col items-center gap-2">
                                 <div className="text-[10px] font-black text-accent-primary uppercase tracking-widest">[{selectedProposal.data.label}]</div>
                                 <ArrowRight className="text-accent-primary" />
                              </div>
                              <div className="flex-1 p-6 bg-bg border border-border rounded-2xl text-center">
                                 <div className="text-sm font-bold">{selectedProposal.data.toLabel}</div>
                              </div>
                           </div>
                         )}
                      </div>
                   </section>

                   {selectedProposal.reasoning && (
                     <section>
                        <div className="text-[10px] font-black uppercase text-muted tracking-[3px] mb-4 flex items-center gap-2 opacity-60">
                          <Zap size={14} /> Cognitive Trace
                        </div>
                        <div className="p-6 bg-bg border border-border/50 rounded-2xl text-xs text-text-tertiary leading-relaxed font-mono">
                          {selectedProposal.reasoning}
                        </div>
                     </section>
                   )}
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-surface-secondary border border-border flex items-center justify-center mb-6">
                <ShieldCheck size={40} className="text-text-tertiary" />
              </div>
              <h3 className="text-xl font-medium text-text-primary mb-2">Awaiting Verification</h3>
              <p className="text-text-secondary text-sm max-w-sm mx-auto leading-relaxed">
                Select an issue from the queue to initiate structural remediation or intelligence integration.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
