import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Link as LinkIcon, X, User, Building, MapPin, Calendar, FileText, HelpCircle, Search, Filter, ArrowUpDown, ChevronRight, Share2, Settings, List, GitCommit, ChevronLeft } from 'lucide-react';
import { PHASES, COLORS, getNodeColor } from '../../constants';
import { ProjectData, NodeData, EdgeData, NodeType } from '../../types';
import { addSystemLog } from '../../services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'motion/react';

import { executeTransaction } from '../../lib/transactionUtils';
import { ProjectOperators } from '../../lib/projectOperators';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NodeExplorerProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  isOpen: boolean;
  onClose: () => void;
  initialEditingNodeId?: string | null;
}

export default function NodeExplorer({ project, setProject, isOpen, onClose, initialEditingNodeId }: NodeExplorerProps) {
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingEdgeIndex, setEditingEdgeIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'inventory' | 'create' | 'merge'>('inventory');
  const [activeListTab, setActiveListTab] = useState<'nodes' | 'edges'>('nodes');
  const [mergeSourceId, setMergeSourceId] = useState<string | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ message: string, onConfirm: () => void } | null>(null);

  const [nodeSearch, setNodeSearch] = useState('');
  const [edgeSearch, setEdgeSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<NodeType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'label' | 'type'>('label');
  const [showOnlyDuplicates, setShowOnlyDuplicates] = useState(true);

  const potentialDuplicates = React.useMemo(() => {
    const counts = new Map<string, number>();
    project.nodes.forEach(n => {
      const label = (n.label || "").toLowerCase().trim();
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return project.nodes.filter(n => (counts.get((n.label || "").toLowerCase().trim()) || 0) > 1);
  }, [project.nodes]);

  const filteredNodes = React.useMemo(() => {
    return project.nodes
      .filter(n => {
        const matchesSearch = (n.id || "").toLowerCase().includes(nodeSearch.toLowerCase()) ||
                             (n.label || "").toLowerCase().includes(nodeSearch.toLowerCase()) || 
                             (n.description || "").toLowerCase().includes(nodeSearch.toLowerCase()) ||
                             (n.tags || []).some(t => (t || "").toLowerCase().includes(nodeSearch.toLowerCase()));
        const matchesType = typeFilter === 'all' || n.type === typeFilter;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'label') return (a.label || "").localeCompare(b.label || "");
        if (sortBy === 'type') return (a.type || "").localeCompare(b.type || "");
        return 0;
      });
  }, [project.nodes, nodeSearch, typeFilter, sortBy]);

  const filteredEdges = React.useMemo(() => {
    return project.edges
      .map((e, index) => ({ ...e, originalIndex: index }))
      .filter(e => {
        const fromNode = project.nodes.find(n => n.id === e.from);
        const toNode = project.nodes.find(n => n.id === e.to);
        const q = edgeSearch.toLowerCase();
        return (e.label || "").toLowerCase().includes(q) ||
               (fromNode?.label || "").toLowerCase().includes(q) ||
               (toNode?.label || "").toLowerCase().includes(q);
      });
  }, [project.edges, project.nodes, edgeSearch]);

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

  const addNode = () => {
    if (!newNode.label?.trim()) return;
    
    const sources = sourceInput.trim() ? sourceInput.split('\n').map(line => {
      const [label, url] = line.split('|').map(s => s.trim());
      return { label: label || line, url: url || '' };
    }) : [];

    const node: NodeData = {
      id: editingNodeId || `node-${crypto.randomUUID()}`,
      label: newNode.label,
      type: newNode.type as NodeType || 'actor',
      description: newNode.description || '',
      tags: newNode.tags || [],
      sources: sources,
      placeholder: newNode.placeholder || false,
      sectionId: newNode.sectionId || undefined,
      phaseId: newNode.phaseId || undefined,
      isLocked: newNode.isLocked || false,
      x: editingNodeId ? (project.nodes.find(n => n.id === editingNodeId)?.x || 0) : Math.random() * 400 - 200,
      y: editingNodeId ? (project.nodes.find(n => n.id === editingNodeId)?.y || 0) : Math.random() * 400 - 200,
    };

    addSystemLog('System: Node Update', 
      `${editingNodeId ? 'Updating' : 'Creating'} node "${node.label}" (${node.id}). Type: ${node.type}.`,
      `Node data persistent. Sources: ${node.sources.length}. Tags: ${node.tags.length}.`
    );

    setProject(prev => executeTransaction(
      prev,
      p => ProjectOperators.upsertNode(p, node),
      'manual',
      `${editingNodeId ? 'Updated' : 'Created'} node: ${node.label}`
    ));

    setNewNode({ label: '', type: 'actor', description: '', tags: [], sources: [], placeholder: false, sectionId: '', phaseId: '' });
    setSourceInput('');
    setEditingNodeId(null);
    setToast({ message: editingNodeId ? 'Node updated.' : 'Node added.', type: 'success' });
  };


  const [newEdge, setNewEdge] = useState<Partial<EdgeData>>({
    from: '',
    to: '',
    type: 'other',
    label: '',
    weight: 2,
  });

  const addEdge = () => {
    if (!newEdge.from || !newEdge.to) return;
    
    const isDuplicate = project.edges.some(e => 
      e.from === newEdge.from && e.to === newEdge.to && e.label === newEdge.label
    );

    if (isDuplicate) {
      setToast({ message: 'This connection already exists.', type: 'error' });
      return;
    }

    const edge: EdgeData = {
      from: newEdge.from || '',
      to: newEdge.to || '',
      type: newEdge.type || 'other',
      label: newEdge.label || '',
      weight: newEdge.weight || 2,
    };

    setProject(prev => executeTransaction(
      prev,
      p => ProjectOperators.addEdge(p, edge),
      'manual',
      `Establish link: ${edge.label}`
    ));

    setNewEdge({ from: '', to: '', type: 'other', label: '', weight: 2 });
    setEditingEdgeIndex(null);
    setToast({ message: editingEdgeIndex !== null ? 'Connection updated.' : 'Connection added.', type: 'success' });
  };

  const deleteNode = (id: string) => {
    const node = project.nodes.find(n => n.id === id);
    if (node?.isLocked) {
      setToast({ message: 'Cannot delete a protected node.', type: 'error' });
      return;
    }

    setConfirmAction({
      message: 'Delete this node and all its connections?',
      onConfirm: () => {
        addSystemLog('System: Delete Node', 
          `Deleting node "${node?.label}" (${id}).`,
          `Node removed from inventory. Associated edges purged.`
        );
        setProject(prev => executeTransaction(
          prev,
          p => ProjectOperators.removeNode(p, id),
          'manual',
          `Decommissioned node: ${node?.label}`
        ));
        setEditingNodeId(null);
        setToast({ message: 'Node deleted successfully.', type: 'success' });
      }
    });
  };

  const editNode = (n: NodeData) => {
    setEditingNodeId(n.id);
    setEditingEdgeIndex(null);
    setNewNode({ ...n });
    setSourceInput(n.sources.map(s => s.url ? `${s.label} | ${s.url}` : s.label).join('\n'));
    setViewMode('create');
  };

  const editEdge = (index: number) => {
    const e = project.edges[index];
    setEditingEdgeIndex(index);
    setEditingNodeId(null);
    setNewEdge({ ...e });
    setViewMode('create');
  };

  const handleMerge = () => {
    if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) return;
    
    const sourceNode = project.nodes.find(n => n.id === mergeSourceId);
    const targetNode = project.nodes.find(n => n.id === mergeTargetId);
    
    if (!sourceNode || !targetNode) return;
    if (sourceNode.isLocked) {
      setToast({ message: 'Source node is protected and cannot be merged (retired).', type: 'error' });
      return;
    }

    setConfirmAction({
      message: `Merge "${sourceNode.label}" into "${targetNode.label}"? This will move all connections and delete "${sourceNode.label}".`,
      onConfirm: () => {
        const updatedEdges = project.edges.map(edge => {
          let newEdge = { ...edge };
          if (edge.from === mergeSourceId) newEdge.from = mergeTargetId;
          if (edge.to === mergeSourceId) newEdge.to = mergeTargetId;
          return newEdge;
        }).filter(edge => edge.from !== edge.to);

        const updatedTargetNode: NodeData = {
          ...targetNode,
          description: `${targetNode.description}\n\nMerged from ${sourceNode.label}: ${sourceNode.description}`,
          tags: Array.from(new Set([...targetNode.tags, ...sourceNode.tags])),
          sources: [...targetNode.sources, ...sourceNode.sources],
        };

        setProject(prev => executeTransaction(
          prev,
          p => ProjectOperators.mergeNodes(p, mergeSourceId, mergeTargetId, {
            description: `${targetNode.description}\n\nMerged from ${sourceNode.label}: ${sourceNode.description}`
          }),
          'manual',
          `Merged node "${sourceNode.label}" into "${targetNode.label}"`
        ));

        setMergeSourceId(null);
        setMergeTargetId(null);
        setToast({ message: 'Nodes merged successfully.', type: 'success' });
        setViewMode('inventory');
      }
    });
  };

  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  React.useEffect(() => {
    if (isOpen && initialEditingNodeId) {
      const node = project.nodes.find(n => n.id === initialEditingNodeId);
      if (node) {
        editNode(node);
      }
    }
  }, [isOpen, initialEditingNodeId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-bg/60 backdrop-blur-sm z-[150]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full md:w-[450px] bg-bg border-l border-border z-[160] shadow-2xl flex flex-col"
          >
            <div className="p-4 border-b border-border bg-panel flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                  <List size={16} />
                </div>
                <h3 className="text-[12px] font-bold uppercase tracking-widest text-text">Nexus Explorer</h3>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-muted hover:text-accent transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex border-b border-border bg-panel/50">
              <button 
                onClick={() => setViewMode('inventory')}
                className={cn(
                  "flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-all",
                  viewMode === 'inventory' ? "text-accent bg-accent/5 border-b-2 border-accent" : "text-muted hover:text-text"
                )}
              >
                Inventory
              </button>
              <button 
                onClick={() => { setViewMode('create'); setEditingNodeId(null); setEditingEdgeIndex(null); }}
                className={cn(
                  "flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-all",
                  viewMode === 'create' ? "text-accent bg-accent/5 border-b-2 border-accent" : "text-muted hover:text-text"
                )}
              >
                {editingNodeId || editingEdgeIndex !== null ? 'Modify' : 'Create'}
              </button>
              <button 
                onClick={() => setViewMode('merge')}
                className={cn(
                  "flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-all",
                  viewMode === 'merge' ? "text-accent bg-accent/5 border-b-2 border-accent" : "text-muted hover:text-text"
                )}
              >
                Merge
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
              {viewMode === 'inventory' && (
                <div className="space-y-6">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setActiveListTab('nodes')}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all",
                        activeListTab === 'nodes' ? "bg-accent text-bg" : "bg-surface text-muted"
                      )}
                    >
                      Nodes ({project.nodes.length})
                    </button>
                    <button 
                      onClick={() => setActiveListTab('edges')}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all",
                        activeListTab === 'edges' ? "bg-accent text-bg" : "bg-surface text-muted"
                      )}
                    >
                      Links ({project.edges.length})
                    </button>
                  </div>

                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input 
                      type="text" 
                      placeholder={activeListTab === 'nodes' ? "Search entities..." : "Search connections..."}
                      className="w-full bg-surface border border-border rounded-lg py-2 pl-10 pr-4 text-[12px] outline-none focus:border-accent"
                      value={activeListTab === 'nodes' ? nodeSearch : edgeSearch}
                      onChange={e => activeListTab === 'nodes' ? setNodeSearch(e.target.value) : setEdgeSearch(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    {activeListTab === 'nodes' ? (
                      filteredNodes.map(n => (
                        <div 
                          key={n.id}
                          onClick={() => editNode(n)}
                          className="p-3 border border-border rounded-lg bg-surface/30 hover:border-accent/50 transition-all cursor-pointer group flex items-center gap-3"
                        >
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(n.type) }} />
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-bold truncate">{n.label || "Untitled Node"}</div>
                            <div className="text-[9px] text-muted uppercase tracking-wider">{n.type}</div>
                          </div>
                          <ChevronRight size={14} className="text-muted group-hover:text-accent transition-colors" />
                        </div>
                      ))
                    ) : (
                      filteredEdges.map((e) => {
                        const fromNode = project.nodes.find(n => n.id === e.from);
                        const toNode = project.nodes.find(n => n.id === e.to);
                        return (
                          <div 
                            key={e.originalIndex}
                            onClick={() => editEdge(e.originalIndex)}
                            className="p-3 border border-border rounded-lg bg-surface/30 hover:border-accent/50 transition-all cursor-pointer group"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="text-[11px] font-bold truncate">{fromNode?.label || '?'}</div>
                              <ArrowUpDown size={10} className="text-accent rotate-90" />
                              <div className="text-[11px] font-bold truncate">{toNode?.label || '?'}</div>
                            </div>
                            <div className="text-[9px] text-accent uppercase tracking-widest font-bold text-center">{e.label || 'Connected'}</div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {viewMode === 'create' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <button 
                      onClick={() => setViewMode('inventory')}
                      className="p-1 hover:text-accent"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <h4 className="text-[12px] font-bold uppercase tracking-widest">
                      {editingNodeId ? 'Edit Entity' : editingEdgeIndex !== null ? 'Modify link' : 'New Object'}
                    </h4>
                  </div>

                  {editingNodeId || (!editingNodeId && editingEdgeIndex === null) ? (
                    <div className="space-y-4">
                      <div className="frow">
                        <label>Object Label</label>
                        <input 
                          type="text" 
                          placeholder="Node Name"
                          value={newNode.label || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, label: e.target.value }))}
                        />
                      </div>
                      <div className="frow">
                        <label>Identity Type</label>
                        <select 
                          value={newNode.type || 'actor'}
                          onChange={e => setNewNode(prev => ({ ...prev, type: e.target.value as NodeType }))}
                        >
                          {Object.keys(COLORS).map(type => (
                            <option key={type} value={type}>{type.toUpperCase()}</option>
                          ))}
                        </select>
                      </div>
                      <div className="frow">
                        <label>Narrative Description</label>
                        <textarea 
                          rows={4}
                          value={newNode.description || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </div>
                      <div className="frow">
                        <label>Blueprint Mapping</label>
                        <select 
                          value={newNode.phaseId || ''}
                          onChange={e => setNewNode(prev => ({ ...prev, phaseId: e.target.value }))}
                        >
                          <option value="">No specific phase</option>
                          {PHASES.map(phase => (
                            <option key={phase.id} value={phase.id}>{phase.title}</option>
                          ))}
                        </select>
                      </div>

                      <div className="frow">
                        <label>Sources (Manual Entries)</label>
                        <textarea 
                          rows={3}
                          placeholder="Label | URL (one per line)"
                          value={sourceInput}
                          onChange={e => setSourceInput(e.target.value)}
                        />
                        <p className="text-[9px] text-muted mt-1 uppercase">Enter one source per line. Optional: Use pipe | to separate label and URL.</p>
                      </div>

                      <div className="frow">
                        <label>Link Existing Evidence Documents</label>
                        <div className="space-y-2 max-h-32 overflow-y-auto border border-border p-2 rounded bg-surface/20 hover:border-accent/40 transition-colors">
                          {project.documents.map(doc => (
                            <label key={doc.id} className="flex items-center gap-2 cursor-pointer group">
                              <input 
                                type="checkbox"
                                checked={newNode.id ? project.documents.find(d => d.id === doc.id)?.nodeIds.includes(newNode.id) : false}
                                onChange={e => {
                                  if (!newNode.id) return;
                                  const checked = e.target.checked;
                                  setProject(prev => ({
                                    ...prev,
                                    documents: prev.documents.map(d => 
                                      d.id === doc.id 
                                        ? { ...d, nodeIds: checked ? [...d.nodeIds, newNode.id!] : d.nodeIds.filter(nid => nid !== newNode.id) }
                                        : d
                                    )
                                  }));
                                }}
                                disabled={!editingNodeId}
                                className="accent-accent"
                              />
                              <span className="text-[11px] truncate group-hover:text-accent font-serif">{doc.title}</span>
                            </label>
                          ))}
                          {project.documents.length === 0 && <div className="text-[10px] text-muted italic">No documents available</div>}
                        </div>
                        {!editingNodeId && <p className="text-[8px] text-accent/60 uppercase mt-1">Please save the node first to link documents.</p>}
                      </div>

                      <button className="btn w-full py-3" onClick={addNode}>
                        {editingNodeId ? 'Update Entity' : 'Finalize Entity'}
                      </button>
                      
                      {editingNodeId && (
                        <button 
                          className="w-full py-3 border border-[#a04040]/30 text-[#a04040] hover:bg-[#a04040]/10 rounded-lg text-[10px] font-bold uppercase tracking-widest mt-4"
                          onClick={() => deleteNode(editingNodeId)}
                        >
                          Decommission Node
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="frow">
                        <label>Source Node</label>
                        <select value={newEdge.from} onChange={e => setNewEdge(prev => ({ ...prev, from: e.target.value }))}>
                          <option value="">Select source</option>
                          {project.nodes.map(n => <option key={n.id} value={n.id}>{n.label || "Untitled"}</option>)}
                        </select>
                      </div>
                      <div className="frow">
                        <label>Target Node</label>
                        <select value={newEdge.to} onChange={e => setNewEdge(prev => ({ ...prev, to: e.target.value }))}>
                          <option value="">Select target</option>
                          {project.nodes.map(n => <option key={n.id} value={n.id}>{n.label || "Untitled"}</option>)}
                        </select>
                      </div>
                      <div className="frow">
                        <label>Strategic Label</label>
                        <input type="text" value={newEdge.label} onChange={e => setNewEdge(prev => ({ ...prev, label: e.target.value }))} />
                      </div>
                      <button className="btn w-full py-3" onClick={addEdge}>
                        {editingEdgeIndex !== null ? 'Update Connection' : 'Establish Link'}
                      </button>
                    </div>
                  )}

                  {!editingNodeId && editingEdgeIndex === null && (
                    <div className="pt-8 border-t border-border">
                      <div className="text-[9px] text-muted uppercase font-bold mb-4 opacity-50">Shortcut Actions</div>
                      <button 
                        onClick={() => { setEditingEdgeIndex(null); setEditingNodeId(null); setNewEdge({ from: '', to: '', label: '', type: 'other', weight: 2 }); }}
                        className="w-full p-4 border border-border border-dashed rounded-xl text-muted hover:border-accent hover:text-accent transition-all text-left group"
                      >
                        <div className="flex items-center gap-3 mb-1">
                          <Share2 size={16} />
                          <span className="text-[11px] font-bold uppercase">Manual Link Establishment</span>
                        </div>
                        <p className="text-[10px] opacity-70">Connect two existing entities with a relational edge.</p>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {viewMode === 'merge' && (
                <div className="space-y-6">
                  <div className="bg-accent/5 border border-accent/20 p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <GitCommit size={18} className="text-accent" />
                        <h4 className="text-[12px] font-bold uppercase text-accent">Node Convergence</h4>
                      </div>
                      <button 
                        onClick={() => setShowOnlyDuplicates(!showOnlyDuplicates)}
                        className={cn(
                          "flex items-center gap-2 px-2 py-1 rounded text-[9px] font-bold uppercase transition-all",
                          showOnlyDuplicates ? "bg-accent text-bg" : "bg-panel text-muted"
                        )}
                      >
                        <Filter size={10} />
                        {showOnlyDuplicates ? "Filtered" : "Show All"}
                      </button>
                    </div>
                    <p className="text-[11px] text-accent/70 leading-relaxed uppercase tracking-tighter">
                      Combine two entities. Metadata and connections from the source will be migrated to the target.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="frow">
                      <label>Source node (to be retired)</label>
                      <select value={mergeSourceId || ''} onChange={e => setMergeSourceId(e.target.value)}>
                        <option value="">Select source</option>
                        {(showOnlyDuplicates ? potentialDuplicates : project.nodes).map(n => (
                          <option key={n.id} value={n.id} disabled={n.isLocked}>{(n.label || "Untitled")} ({n.type}) {n.isLocked ? '[PROTECTED]' : ''}</option>
                        ))}
                      </select>
                    </div>
                    <div className="frow">
                      <label>Target node (to persist)</label>
                      <select value={mergeTargetId || ''} onChange={e => setMergeTargetId(e.target.value)}>
                        <option value="">Select target</option>
                        {(showOnlyDuplicates ? potentialDuplicates : project.nodes).map(n => (
                          <option key={n.id} value={n.id}>{(n.label || "Untitled")} ({n.type})</option>
                        ))}
                      </select>
                    </div>
                    <button 
                      className="btn w-full py-3 mt-4"
                      disabled={!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId}
                      onClick={handleMerge}
                    >
                      Execute Migration
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-border bg-panel">
               <div className="text-[9px] text-muted uppercase tracking-widest text-center opacity-50">Nexus Explorer v0.5</div>
            </div>
          </motion.div>
        </>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm">
          <div className="bg-panel border border-border p-8 rounded-xl shadow-2xl max-w-sm w-full text-center">
            <h3 className="text-[18px] font-serif text-text mb-2">Architectural Change</h3>
            <p className="text-[13px] text-muted mb-8 leading-relaxed uppercase tracking-tight">
              {confirmAction.message}
            </p>
            <div className="flex gap-3">
              <button className="btn btn-m border border-border flex-1" onClick={() => setConfirmAction(null)}>Abort</button>
              <button 
                className="btn btn-d flex-1" 
                onClick={() => { confirmAction.onConfirm(); setConfirmAction(null); }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div 
          className={cn(
            "fixed bottom-6 right-6 z-[300] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border text-[11px] font-bold uppercase tracking-[2px] bg-bg backdrop-blur-md animate-in slide-in-from-right-5",
            toast.type === 'success' ? "border-accent/40 text-accent" : "border-[#a04040]/40 text-[#a04040]"
          )}
        >
          {toast.message}
        </div>
      )}
    </AnimatePresence>
  );
}
