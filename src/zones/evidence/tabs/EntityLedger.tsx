import React, { useState } from 'react';
import { 
  ProjectData, 
  NodeData, 
  NodeType 
} from '../../../shared/types';
import RegistryTable from '../../../shared/components/integrity/RegistryTable';
import { runMethodologyCheck, getFailingNodesMap } from '../../../shared/lib/integrityUtils';
import { addSystemLog } from '../../../shared/services/geminiService';
import { ProjectOperators } from '../../../shared/lib/projectOperators';
import { Calendar, GitMerge, FileCheck, Link as LinkIcon, X } from 'lucide-react';
import { cn } from '../../../shared/lib/utils';

interface EntityRegistryProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  initialNodeId?: string | null;
  onClearInitialNodeId?: () => void;
  ui: any;
}

export default function EntityLedger({
  project,
  setProject,
  onSelectNode,
  initialNodeId,
  onClearInitialNodeId,
  ui
}: EntityRegistryProps) {
  const [registrySearch, setRegistrySearch] = useState('');
  const [selectedMergeId, setSelectedMergeId] = useState<string | null>(null);
  const [pendingResolution, setPendingResolution] = useState<{ masterId: string, slaveId: string } | null>(null);

  React.useEffect(() => {
    if (initialNodeId) {
      ui.setEditingNodeIdFromPanel(initialNodeId);
    }
  }, [initialNodeId]);

  const handleEditNode = (id: string) => {
    ui.setEditingNodeIdFromPanel(id);
    ui.setIsEdgeManagerOpen(false);
  };

  const handleCreateNewNode = () => {
    ui.setIsEdgeManagerOpen(false);
    ui.setEditingNodeIdFromPanel('NEW');
  };

  const toggleLockNode = (id: string) => {
    setProject(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => n.id === id ? { ...n, isLocked: !n.isLocked } : n)
    }));
  };

  const handleAuditTemporalAnchors = () => {
    const updated = ProjectOperators.syncTemporalAnchors(project);
    let upgraded = 0;
    let added = 0;
    
    updated.nodes.forEach((n, i) => {
      const prev = project.nodes[i];
      if (n.date !== prev.date) {
        if (!prev.date || prev.date.trim() === "") added++;
        else if (n.date.length > prev.date.length) upgraded++;
      }
    });
    
    if (added > 0 || upgraded > 0) {
      setProject(updated);
      addSystemLog(
        'Temporal Synchronized', 
        `Audit complete. ${added} entities anchored, ${upgraded} precision upgrades performed.`, 
        'Case chronological depth improved.'
      );
    } else {
      addSystemLog('Temporal Audit Complete', 'No further chronological patterns detected in current registry.', 'Identity markers are grounded.');
    }
  };

  const resolveConflictAction = (action: 'merge' | 'alias' | 'link' | 'distinct') => {
    if (!pendingResolution) return;
    const { masterId, slaveId } = pendingResolution;
    
    setProject(prev => ProjectOperators.resolveCohesionConflict(prev, action, slaveId, masterId));
    
    const master = project.nodes.find(n => n.id === masterId);
    const slave = project.nodes.find(n => n.id === slaveId);
    
    addSystemLog('Identity Reconciled', `Resolved "${slave?.label}" vs "${master?.label}" via ${action.toUpperCase()} strategy.`, 'Nexus logic updated.');
    
    setPendingResolution(null);
    setSelectedMergeId(null);
  };

  const results = runMethodologyCheck(project);
  const failingNodesMap = getFailingNodesMap(results);

  return (
    <div className="flex-1 flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-bg/50 relative">
        <div className="flex-1 flex flex-col h-full min-h-0 p-6 lg:p-10">
          <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col min-h-0">
            <div className="mb-6 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-widest text-text">Evidence Entity Ledger</h2>
                <p className="text-[11px] text-muted font-serif italic mt-1 uppercase tracking-widest opacity-60">Source of Truth & Identity Reconciliation</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleAuditTemporalAnchors}
                  className="px-4 py-2 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-amber-500 hover:text-white transition-all shadow-sm flex items-center gap-2"
                >
                  <Calendar size={14} />
                  Sync Temporal Anchors
                </button>
                <div className="px-3 py-1 bg-surface border border-border rounded-lg text-[10px] font-bold text-muted flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  {project.nodes.length} Entities
                </div>
              </div>
            </div>

            <RegistryTable 
              project={project}
              setProject={setProject}
              registrySearch={registrySearch}
              setRegistrySearch={setRegistrySearch}
              failingNodesMap={failingNodesMap}
              onEditNode={handleEditNode}
              mergeNodes={(masterId, slaveId) => setPendingResolution({ masterId, slaveId })}
              toggleLockNode={toggleLockNode}
              selectedMergeId={selectedMergeId}
              setSelectedMergeId={setSelectedMergeId}
              editingNodeId={ui.editingNodeIdFromPanel}
              onSelectNode={onSelectNode}
              onCreateNewNode={handleCreateNewNode}
              onManageConnections={() => ui.setIsEdgeManagerOpen(true)}
            />
          </div>
        </div>

        {/* Resolution Strategy Modal Overlay */}
        {pendingResolution && (
          <div className="absolute inset-0 bg-bg/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <div className="bg-panel border border-border rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
               <div className="p-8 border-b border-border bg-gradient-to-br from-accent/5 to-bg">
                  <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                        <GitMerge size={24} />
                     </div>
                     <div>
                        <h3 className="text-lg font-bold uppercase tracking-widest">Resolution Strategy</h3>
                        <p className="text-[10px] text-muted font-serif italic mt-0.5">Select a structural integration pattern for identity reconciliation.</p>
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-surface rounded-xl border border-border/50">
                     <div className="flex-1">
                        <div className="text-[9px] font-black text-muted uppercase tracking-widest mb-1">Source Record</div>
                        <div className="text-sm font-bold text-text truncate">{project.nodes.find(n => n.id === pendingResolution.slaveId)?.label}</div>
                     </div>
                     <div className="text-accent-primary flex items-center animate-pulse px-2">
                        <GitMerge size={16} />
                     </div>
                     <div className="flex-1 text-right">
                        <div className="text-[9px] font-black text-muted uppercase tracking-widest mb-1">Master Anchor</div>
                        <div className="text-sm font-bold text-accent truncate">{project.nodes.find(n => n.id === pendingResolution.masterId)?.label}</div>
                     </div>
                  </div>
               </div>

               <div className="p-8 grid grid-cols-1 gap-3">
                  <button 
                    onClick={() => resolveConflictAction('merge')}
                    className="flex items-center justify-between p-4 bg-surface border border-border rounded-xl hover:border-accent group transition-all"
                  >
                    <div className="text-left">
                       <div className="text-xs font-bold text-text group-hover:text-accent uppercase tracking-widest">Hard Merge</div>
                       <div className="text-[10px] text-muted italic mt-1 leading-tight">Consolidate all data and edges. Source is consumed.</div>
                    </div>
                    <GitMerge size={18} className="text-muted group-hover:text-accent" />
                  </button>

                  <button 
                    onClick={() => resolveConflictAction('alias')}
                    className="flex items-center justify-between p-4 bg-surface border border-border rounded-xl hover:border-accent group transition-all"
                  >
                    <div className="text-left">
                       <div className="text-xs font-bold text-text group-hover:text-accent uppercase tracking-widest">Alias Routing</div>
                       <div className="text-[10px] text-muted italic mt-1 leading-tight">Redirect edges and store label as a variant. Record disappears.</div>
                    </div>
                    <FileCheck size={18} className="text-muted group-hover:text-accent" />
                  </button>

                  <button 
                    onClick={() => resolveConflictAction('link')}
                    className="flex items-center justify-between p-4 bg-surface border border-border rounded-xl hover:border-accent group transition-all"
                  >
                    <div className="text-left">
                       <div className="text-xs font-bold text-text group-hover:text-accent uppercase tracking-widest">Identity Link</div>
                       <div className="text-[10px] text-muted italic mt-1 leading-tight">Keep both nodes but establish a "SAME_AS" structural edge.</div>
                    </div>
                    <LinkIcon size={18} className="text-muted group-hover:text-accent" />
                  </button>

                  <button 
                    onClick={() => resolveConflictAction('distinct')}
                    className="flex items-center justify-between p-4 bg-surface border border-border rounded-xl hover:border-red-500 group transition-all"
                  >
                    <div className="text-left">
                       <div className="text-xs font-bold text-text group-hover:text-red-500 uppercase tracking-widest">Verified Distinct</div>
                       <div className="text-[10px] text-muted italic mt-1 leading-tight">Explicitly mark these entities as separate in the nexus.</div>
                    </div>
                    <X size={18} className="text-muted group-hover:text-red-500" />
                  </button>
               </div>

               <div className="px-8 py-6 bg-surface-secondary flex items-center justify-end border-t border-border">
                  <button 
                    onClick={() => setPendingResolution(null)}
                    className="text-[10px] font-black tracking-[2px] text-muted hover:text-text uppercase transition-colors"
                  >
                    Abort Resolution
                  </button>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
