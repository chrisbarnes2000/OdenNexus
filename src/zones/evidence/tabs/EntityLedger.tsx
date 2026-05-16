import React, { useState } from 'react';
import { 
  ProjectData, 
  NodeData, 
  NodeType 
} from '../../../shared/types';
import RegistryTable from '../../../shared/components/integrity/RegistryTable';
import { runMethodologyCheck, getFailingNodesMap } from '../../../shared/lib/integrityUtils';
import { addSystemLog } from '../../../shared/services/geminiService';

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

  React.useEffect(() => {
    if (initialNodeId) {
      ui.setEditingNodeIdFromPanel(initialNodeId);
      if (onClearInitialNodeId) onClearInitialNodeId();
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

  const mergeNodes = (masterId: string, slaveId: string) => {
    const master = project.nodes.find(n => n.id === masterId);
    const slave = project.nodes.find(n => n.id === slaveId);
    if (!master || !slave || slave.isLocked) return;

    setProject(prev => {
      const updatedEdges = prev.edges.map(edge => {
        let nEdge = { ...edge };
        if (edge.from === slaveId) nEdge.from = masterId;
        if (edge.to === slaveId) nEdge.to = masterId;
        return nEdge;
      });

      const combinedTags = Array.from(new Set([...(master.tags || []), ...(slave.tags || [])]));
      const combinedSources = [...(master.sources || []), ...(slave.sources || [])];

      const updatedNodes = prev.nodes.map(n => {
        if (n.id === masterId) {
          return {
            ...n,
            tags: combinedTags,
            sources: combinedSources,
            description: (n.description || '') + (slave.description ? `\n\n[Merged Content]: ${slave.description}` : '')
          };
        }
        return n;
      }).filter(n => n.id !== slaveId);

      return {
        ...prev,
        nodes: updatedNodes,
        edges: updatedEdges
      };
    });

    addSystemLog('Identity Reconciled', `Merged "${slave.label}" into master record "${master.label}"`, 'Nexus logic updated.');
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
              mergeNodes={mergeNodes}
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
      </div>
    </div>
  );
}
