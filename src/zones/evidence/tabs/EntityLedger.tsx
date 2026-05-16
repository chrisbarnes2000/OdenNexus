import React, { useState } from 'react';
import { 
  ProjectData, 
  NodeData, 
  NodeType 
} from '../../../shared/types';
import RegistryTable from '../../../shared/components/integrity/RegistryTable';
import RegistrySidebar from '../../../shared/components/integrity/RegistrySidebar';
import EntityEditorDrawer from '../../../shared/components/integrity/EntityEditorDrawer';
import EdgeManagerDrawer from '../../../shared/components/integrity/EdgeManagerDrawer';
import { runMethodologyCheck, getFailingNodesMap } from '../../../shared/lib/integrityUtils';
import { addSystemLog } from '../../../shared/services/geminiService';

interface EntityRegistryProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  initialNodeId?: string | null;
  onClearInitialNodeId?: () => void;
}

export default function EntityLedger({
  project,
  setProject,
  onSelectNode,
  initialNodeId,
  onClearInitialNodeId
}: EntityRegistryProps) {
  const [registrySearch, setRegistrySearch] = useState('');
  const [selectedMergeId, setSelectedMergeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(initialNodeId || null);
  const [showEdgeEditor, setShowEdgeEditor] = useState(false);
  const [registryMessage, setRegistryMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const [newNode, setNewNode] = useState<Partial<NodeData>>({
    label: '',
    type: 'actor',
    description: '',
    tags: [],
    sources: [],
    placeholder: false,
    sectionId: '',
    phaseId: '',
  });

  const [sourceInput, setSourceInput] = useState('');

  React.useEffect(() => {
    if (initialNodeId) {
      setEditingNodeId(initialNodeId);
      const node = project.nodes.find(n => n.id === initialNodeId);
      if (node) {
        setNewNode({ ...node });
        setSourceInput(node.sources.map(s => s.url ? `${s.label} | ${s.url}` : s.label).join('\n'));
      }
    }
  }, [initialNodeId, project.nodes]);

  const handleEditNode = (id: string) => {
    const node = project.nodes.find(n => n.id === id);
    if (node) {
      setEditingNodeId(id);
      setShowEdgeEditor(false);
      setNewNode({ ...node });
      setSourceInput(node.sources.map(s => s.url ? `${s.label} | ${s.url}` : s.label).join('\n'));
    }
  };

  const handleCreateNewNode = () => {
    setEditingNodeId(null);
    setShowEdgeEditor(false);
    setNewNode({ 
      label: '', 
      type: 'actor', 
      description: '', 
      tags: [], 
      sources: [], 
      placeholder: false, 
      sectionId: '', 
      phaseId: '',
      confidence: 'medium',
      date: '',
      sentiment: '',
      eventType: ''
    });
    setSourceInput('');
    setEditingNodeId('NEW');
  };

  const handleSaveNode = () => {
    if (!newNode.label?.trim()) {
      setRegistryMessage({ text: "Label is required for registration.", type: 'error' });
      return;
    }
    
    const sources = sourceInput.trim() ? sourceInput.split('\n').map(line => {
      const [label, url] = line.split('|').map(s => s.trim());
      return { label: label || line, url: url || '' };
    }) : [];

    const isNew = !editingNodeId || editingNodeId === 'NEW';
    const finalId = isNew ? crypto.randomUUID() : editingNodeId;
    const existingNode = project.nodes.find(n => n.id === editingNodeId);

    const node: NodeData = {
      id: finalId,
      label: newNode.label,
      type: newNode.type as NodeType || 'actor',
      description: newNode.description || '',
      tags: newNode.tags || [],
      sources: sources,
      placeholder: newNode.placeholder || false,
      sectionId: newNode.sectionId || undefined,
      phaseId: newNode.phaseId || undefined,
      confidence: newNode.confidence || 'medium',
      date: newNode.date || '',
      sentiment: newNode.sentiment || '',
      eventType: newNode.eventType || '',
      isLocked: newNode.isLocked || false,
      x: existingNode?.x || 0,
      y: existingNode?.y || 0,
    };

    setProject(prev => {
      const alreadyExists = prev.nodes.some(n => n.id === finalId);
      return {
        ...prev,
        nodes: (!isNew && alreadyExists)
          ? prev.nodes.map(n => n.id === finalId ? node : n)
          : [...prev.nodes, node],
      };
    });

    setRegistryMessage({ 
      text: isNew ? `Successfully registered ${node.label}` : `Updated ${node.label} in global registry`, 
      type: 'success' 
    });

    setTimeout(() => {
      setEditingNodeId(null);
      setRegistryMessage(null);
      if (onClearInitialNodeId) onClearInitialNodeId();
    }, 1000);
  };

  const deleteNodeInRegistry = (id: string) => {
    const node = project.nodes.find(n => n.id === id);
    if (node?.isLocked) return;

    setProject(prev => ({
      ...prev,
      nodes: prev.nodes.filter(n => n.id !== id),
      edges: prev.edges.filter(e => e.from !== id && e.to !== id),
    }));
    setEditingNodeId(null);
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
    <div className="flex-1 flex overflow-hidden">
      <RegistrySidebar 
        project={project}
        setProject={setProject}
        registrySearch={registrySearch}
        setRegistrySearch={setRegistrySearch}
        selectedMergeId={selectedMergeId}
        setSelectedMergeId={setSelectedMergeId}
        onCreateNewNode={handleCreateNewNode}
        onManageConnections={() => setShowEdgeEditor(true)}
      />

      <div className="flex-1 flex flex-col overflow-hidden bg-bg/50 relative">
        <div className="flex-1 flex flex-col p-6 lg:p-10">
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
              registrySearch={registrySearch}
              setRegistrySearch={setRegistrySearch}
              failingNodesMap={failingNodesMap}
              onEditNode={handleEditNode}
              mergeNodes={mergeNodes}
              toggleLockNode={toggleLockNode}
              selectedMergeId={selectedMergeId}
              setSelectedMergeId={setSelectedMergeId}
              editingNodeId={editingNodeId}
              onSelectNode={onSelectNode}
            />
          </div>
        </div>

        <EntityEditorDrawer 
          editingNodeId={editingNodeId}
          onClose={() => { setEditingNodeId(null); if (onClearInitialNodeId) onClearInitialNodeId(); }}
          newNode={newNode}
          setNewNode={setNewNode}
          sourceInput={sourceInput}
          setSourceInput={setSourceInput}
          project={project}
          onSave={handleSaveNode}
          onDelete={deleteNodeInRegistry}
          onToggleLock={toggleLockNode}
          registryMessage={registryMessage}
          setProject={setProject}
        />

        <EdgeManagerDrawer 
          isOpen={showEdgeEditor}
          onClose={() => setShowEdgeEditor(false)}
          project={project}
          setProject={setProject}
          registryMessage={registryMessage}
          setRegistryMessage={setRegistryMessage}
        />
      </div>
    </div>
  );
}
