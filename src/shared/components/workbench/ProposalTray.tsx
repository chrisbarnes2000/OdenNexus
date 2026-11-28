import React, { useState } from 'react';
import { Sparkles, Check, X, Edit2, Info, BrainCircuit, Trash2, ChevronDown, ChevronUp, Plus, ExternalLink, AlertTriangle } from 'lucide-react';
import { ProjectData, Proposal, NodeData, NodeType } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { COLORS, getNodeColor } from '../../constants';
import { IdentityManager } from '../../lib/IdentityManager';
import { AIDisabledOverlay } from '../ui/AIDisabledOverlay';

interface ProposalTrayProps {
  project: ProjectData;
  onApprove: (proposal: Proposal) => void;
  onDismiss: (proposalId: string) => void;
  onEdit: (proposal: Proposal) => void;
  onClearAll?: () => void;
  onViewInsights?: () => void;
  onSelectNode?: (id: string) => void;
  isGenerating?: boolean;
}

function sanitizeAIDescription(text: string | undefined): string {
  if (!text) return '';
  return text
    .replace(/^(Description|Summary|Note|Reasoning):\s*/i, '')
    .replace(/^(This node|The following|I extracted|The investigation shows that)\s*/i, '')
    .trim();
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

function NodeProposalCard({ p, getNodeColor }: { p: Proposal, getNodeColor: (t: string) => string }) {
  return (
    <div className="flex items-start gap-4">
      <div
        className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 shadow-lg"
        style={{ backgroundColor: getNodeColor(p.data.type) }}
      >
        <Plus size={24} className="text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-bold text-text mb-1 max-md:truncate md:whitespace-normal">{p.data.label}</div>
        <div className="text-[10px] uppercase font-bold text-accent mb-2 tracking-widest">{p.data.type}</div>
        <div className="text-[12px] text-muted leading-relaxed italic border-l border-accent/20 pl-3 line-clamp-4">
          {sanitizeAIDescription(p.data.description)}
        </div>
      </div>
    </div>
  );
}

function EdgeProposalCard({ p, project, onSelectNode }: { p: Proposal, project: ProjectData, onSelectNode?: (id: string) => void }) {
  const fromNode = project.nodes.find(n => n.id === p.data.fromId || n.label === p.data.fromLabel);
  const toNode = project.nodes.find(n => n.id === p.data.toId || n.label === p.data.toLabel);

  return (
    <div className="flex items-center justify-between gap-4">
      <div 
        onClick={() => fromNode && onSelectNode?.(fromNode.id)}
        className={cn(
          "flex-1 p-3 bg-bg border border-border rounded text-center min-w-0 transition-colors",
          fromNode ? "hover:border-accent/40 cursor-pointer" : ""
        )}
      >
        <div className="text-[12px] font-bold max-md:truncate md:whitespace-normal">{p.data.fromLabel || fromNode?.label || 'Unknown'}</div>
        {fromNode && <div className="text-[8px] uppercase text-muted mt-0.5">{fromNode.type}</div>}
      </div>
      <div className="flex flex-col items-center gap-1 min-w-[100px]">
        <div className="text-[10px] font-bold text-accent uppercase tracking-tighter text-center line-clamp-1">{p.data.label}</div>
        <div className="w-full h-[1px] bg-accent/30 relative">
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-accent rotate-45" />
        </div>
      </div>
      <div 
        onClick={() => toNode && onSelectNode?.(toNode.id)}
        className={cn(
          "flex-1 p-3 bg-bg border border-border rounded text-center min-w-0 transition-colors",
          toNode ? "hover:border-accent/40 cursor-pointer" : ""
        )}
      >
        <div className="text-[12px] font-bold max-md:truncate md:whitespace-normal">{p.data.toLabel || toNode?.label || 'Unknown'}</div>
        {toNode && <div className="text-[8px] uppercase text-muted mt-0.5">{toNode.type}</div>}
      </div>
    </div>
  );
}

function UpdateNodeCard({ p, getNodeColor, onSelectNode }: { p: Proposal, getNodeColor: (t: string) => string, onSelectNode?: (id: string) => void }) {
  return (
    <div className="space-y-3">
      <div 
        className="flex items-center gap-2 cursor-pointer hover:text-accent transition-colors"
        onClick={() => p.data.id && onSelectNode?.(p.data.id)}
      >
        <div className="text-[10px] text-muted uppercase font-bold">Updating:</div>
        <div className="text-[12px] font-bold flex items-center gap-2">
          {p.data.label} <ExternalLink size={10} className="inline opacity-40" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-2 bg-bg border border-border rounded">
          <div className="text-[8px] text-muted uppercase font-bold mb-1">New Type</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(p.data.type) }} />
            <div className="text-[11px] font-bold uppercase">{p.data.type}</div>
          </div>
        </div>
        <div className="p-2 bg-bg border border-border rounded">
          <div className="text-[8px] text-muted uppercase font-bold mb-1">New Description</div>
          <div className="text-[10px] text-muted line-clamp-3 italic opacity-80 leading-tight">
            {sanitizeAIDescription(p.data.description)}
          </div>
        </div>
      </div>
    </div>
  );
}

function MergeNodesCard({ p, project, getNodeColor, onEdit, onSelectNode }: { 
  p: Proposal, 
  project: ProjectData, 
  getNodeColor: (t: string) => string, 
  onEdit: (p: Proposal) => void,
  onSelectNode?: (id: string) => void
}) {
  const nA = project.nodes.find(n => n.id === p.data?.nodeAId || n.label === p.data?.nodeALabel);
  const nB = project.nodes.find(n => n.id === p.data?.nodeBId || n.label === p.data?.nodeBLabel);

  const labels = [
    { id: nA?.id, label: nA?.label || p.data?.nodeALabel || 'Entity A', type: nA?.type || 'person' },
    { id: nB?.id, label: nB?.label || p.data?.nodeBLabel || 'Entity B', type: nB?.type || 'person' }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-4">
        <div className="space-y-3">
          <div className="text-[10px] uppercase font-bold text-muted mb-1">Source Entities</div>
          <div className="space-y-2">
            {labels.map((n, i) => (
              <div 
                key={i} 
                onClick={() => n.id && onSelectNode?.(n.id)}
                className={cn(
                  "p-2 bg-bg border border-border rounded flex items-center gap-2 transition-all",
                  n.id ? "hover:border-accent/40 cursor-pointer hover:bg-accent/5" : ""
                )}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(n.type) }} />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold max-md:truncate md:whitespace-normal flex items-center gap-1.5">
                    {n.label} {n.id && <ExternalLink size={8} className="opacity-30" />}
                  </div>
                  <div className="text-[9px] text-muted uppercase tracking-tighter">{n.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-accent">
            <Sparkles size={12} />
          </div>
          <div className="w-[1px] h-12 bg-accent/30" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] uppercase font-bold text-accent mb-1 tracking-widest flex items-center justify-between">
            <span>Proposed Outcome</span>
          </div>
          <div className="p-3 bg-accent/5 border border-accent/20 rounded-lg shadow-inner">
            <div className="text-[9px] text-muted uppercase font-bold mb-2 tracking-tighter">Select Target Name:</div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {Array.from(new Set([p.data?.nodeALabel, p.data?.nodeBLabel, p.data?.mergedLabel])).filter(Boolean).map((label, idx) => (
                <button
                  key={idx}
                  onClick={() => onEdit({ ...p, data: { ...p.data, mergedLabel: label } })}
                  className={`text-[10px] px-2 py-1 rounded border transition-all duration-200 ${p.data?.mergedLabel === label ? 'bg-accent text-panel border-accent font-bold scale-105 shadow-sm' : 'bg-panel/40 text-muted border-border/50 hover:border-accent/40'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-text/80 leading-relaxed italic whitespace-pre-wrap border-t border-accent/10 pt-2 line-clamp-5">
              {p.data?.mergedDescription}
            </div>
          </div>
        </div>
      </div>
      {p.sourceDocId && (
        <div className="p-3 bg-surface border border-border rounded-lg mt-2">
          <div className="text-[10px] uppercase font-bold text-muted mb-2">Evidence for Consolidation</div>
          {(() => {
            const doc = project.documents.find(d => d.id === p.sourceDocId);
            return (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-accent/10 rounded">
                    <Info size={14} className="text-accent" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-text truncate">{doc?.title}</div>
                    <div className="text-[9px] text-muted">{doc?.category}</div>
                  </div>
                </div>
                {doc?.url && <ExternalLink size={12} className="text-muted" />}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

function AttachEvidenceCard({ p, project, getNodeColor, onSelectNode }: { p: Proposal, project: ProjectData, getNodeColor: (t: string) => string, onSelectNode?: (id: string) => void }) {
  const targetNode = project.nodes.find(n => n.id === p.data?.nodeId);
  const doc = project.documents.find(d => d.id === p.sourceDocId);

  return (
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 bg-accent/10 border border-accent/20">
        <Info size={24} className="text-accent" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] uppercase font-bold text-muted mb-1 flex justify-between">
          <span>Target Entity</span>
          <span className="text-accent opacity-50 uppercase tracking-tighter">{targetNode?.type || 'Entity'}</span>
        </div>
        <div 
          className={cn(
            "flex items-center gap-2 mb-3 cursor-pointer group transition-colors",
            targetNode ? "hover:text-accent" : ""
          )}
          onClick={() => targetNode && onSelectNode?.(targetNode.id)}
        >
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(targetNode?.type || '') }} />
          <div className="text-[14px] font-bold text-text max-md:truncate md:whitespace-normal">
            {p.data?.nodeLabel || targetNode?.label || 'Untitled Node'} 
            {targetNode && <ExternalLink size={10} className="inline ml-1 opacity-0 group-hover:opacity-40" />}
          </div>
        </div>

        <div className="text-[10px] uppercase font-bold text-muted mb-1">Source Documentation</div>
        <div className="p-3 bg-bg/50 border border-border rounded-md">
          <div className="text-[12px] font-bold text-text mb-1 flex items-center gap-2 truncate">
            {doc?.title || 'External Evidence'}
            {doc?.url && <ExternalLink size={10} className="text-muted" />}
          </div>
          <div className="text-[10px] text-muted flex items-center gap-2 overflow-hidden">
            <span className="bg-surface px-1.5 py-0.5 rounded border border-border uppercase tracking-tight whitespace-nowrap">
              {doc?.category || 'General Source'}
            </span>
            {doc?.date && <span className="opacity-40 ml-2 whitespace-nowrap">| {doc.date}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProposalTray({ project, onApprove, onDismiss, onEdit, onClearAll, onViewInsights, onSelectNode, isGenerating }: ProposalTrayProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [linkingProposalId, setLinkingProposalId] = useState<string | null>(null);
  const [linkingSearch, setLinkingSearch] = useState('');
  const [editData, setEditData] = useState<any>(null);

  const pendingProposals = (project.proposals || []).filter(p => p.status === 'pending');

  const startEditing = (e: React.MouseEvent, p: Proposal) => {
    e.stopPropagation();
    setEditingId(p.id);
    setEditData({ 
      ...p.data,
      justification: p.justification || '',
      reasoning: p.reasoning || ''
    });
  };

  const saveEdit = (p: Proposal) => {
    const { justification, reasoning, ...cleanedData } = editData;
    onEdit({ 
      ...p, 
      justification: justification,
      reasoning: reasoning,
      data: cleanedData 
    });
    setEditingId(null);
    setEditData(null);
  };

  if (pendingProposals.length === 0) {
    return (
      <div className="p-8 text-center border border-dashed border-border bg-surface/30 rounded-lg">
        {isGenerating ? (
          <>
            <Sparkles size={48} className="mx-auto text-accent mb-4 animate-spin opacity-40" />
            <p className="text-accent text-[13px] font-bold uppercase tracking-widest animate-pulse">AI Analyst is evaluating your case...</p>
            <p className="text-[10px] text-muted mt-2">Extracting entities and connections from documented evidence.</p>
          </>
        ) : (
          <>
            <BrainCircuit size={48} className="mx-auto text-muted mb-4 opacity-20" />
            <p className="text-muted text-[13px]">No pending AI proposals. Use the "Generate Proposals" button to analyze your case.</p>
          </>
        )}
        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-[11px] text-muted mb-3">Looking for the analytical briefing?</p>
          <button
            onClick={onViewInsights}
            className="text-accent text-[11px] font-bold uppercase tracking-widest hover:underline"
          >
            Switch to Analytical Lab
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
      {!project.settings.isAIEnabled && <AIDisabledOverlay message="Enable AI in settings to view proposals." />}
      
      {/* AI Content Disclaimer */}
      <div className={cn("space-y-4 transition-opacity duration-300", !project.settings.isAIEnabled && "opacity-50 grayscale pointer-events-none")}>
        <div className="bg-accent/5 border border-accent/20 px-3 py-2 rounded flex items-center gap-3">
          <AlertTriangle size={14} className="text-accent shrink-0" />
          <p className="text-[10px] text-accent/80 font-medium">
            <strong>AI Accuracy Warning:</strong> These proposals are generated by Gemini. Always verify entities and connections before approving.
          </p>
        </div>
      </div>

      {project.briefing && (
        <div className="bg-accent/5 border border-accent/20 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <BrainCircuit size={16} className="text-accent" />
            <h4 className="text-[12px] font-bold uppercase tracking-widest text-accent">Case Briefing Snapshot</h4>
          </div>
          <div className="text-[11px] text-muted line-clamp-3 leading-relaxed mb-2 italic">
            {project.briefing}
          </div>
          <div className="flex justify-end">
            <button
              onClick={onViewInsights}
              className="text-[9px] text-accent uppercase font-bold tracking-tighter hover:underline"
            >
              View full analytical briefing
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-accent" />
          <h3 className="text-[14px] font-bold uppercase tracking-wider">AI Proposals ({pendingProposals.length})</h3>
        </div>
        <div className="flex items-center gap-3">
          {onClearAll && pendingProposals.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-[10px] text-[#a04040] font-bold uppercase tracking-widest hover:underline flex items-center gap-1"
            >
              <Trash2 size={12} /> Clear All
            </button>
          )}
          <div className="text-[10px] text-muted italic">Human approval required for all changes</div>
        </div>
      </div>

      <div className="space-y-3">
        {pendingProposals.map((p) => (
          <div
            key={p.id}
            className="border border-border bg-surface rounded-lg overflow-hidden transition-all hover:border-accent/50"
          >
            {/* Header */}
            <div
              className="p-3 flex items-center justify-between cursor-pointer bg-panel/50 gap-4"
              onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="p-1.5 bg-accent/10 rounded shrink-0">
                  <ProposalIcon type={p.type} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="text-[12px] font-bold text-text uppercase tracking-tight shrink-0">
                      {(() => {
                        if (p.type === 'create_node' && p.data?.label) {
                          const exists = project.nodes.some(n => {
                            const nodeLabel = (n.label || '').toLowerCase();
                            const proposalLabel = (p.data.label || '').toLowerCase();
                            return nodeLabel === proposalLabel ||
                              Object.entries(project.nameVariants || {}).some(([v, c]) => {
                                const variant = (v || '').toLowerCase();
                                const canonical = (c || '').toLowerCase();
                                return (variant === proposalLabel || canonical === proposalLabel) && nodeLabel === canonical;
                              });
                          });
                          if (exists) return 'REFERENCE NODE';
                        }
                        return p.type.replace('_', ' ');
                      })()}
                    </div>
                    {(p.type === 'create_node' || p.type === 'update_node') && p.data?.type && (
                      <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-surface border border-border rounded shrink-0">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(p.data.type) }} />
                        <span className="text-[9px] font-bold uppercase text-muted truncate max-w-[60px]">{p.data.type}</span>
                      </div>
                    )}
                    {p.confidence && (
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border shrink-0 ${p.confidence === 'high' ? 'bg-green-400/10 text-green-400 border-green-400/30' :
                        p.confidence === 'medium' ? 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' :
                          'bg-red-400/10 text-red-400 border-red-400/30'
                        }`}>
                        {p.confidence}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-accent font-mono leading-tight tracking-tight max-md:truncate md:whitespace-normal w-full">
                    <ProposalSummary 
                      p={p} 
                      project={project} 
                      onSelectNode={onSelectNode} 
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0 relative z-10">
                <button
                  onClick={(e) => { e.stopPropagation(); onApprove(p); }}
                  className="p-1.5 text-[#7a9e7e] hover:bg-[#7a9e7e]/10 rounded transition-colors bg-surface/50 border border-border/10"
                  title="Approve"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDismiss(p.id); }}
                  className="p-1.5 text-[#a04040] hover:bg-[#a04040]/10 rounded transition-colors bg-surface/50 border border-border/10"
                  title="Dismiss"
                >
                  <Trash2 size={16} />
                </button>
                <div className="ml-1 text-muted">
                  {expandedId === p.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            <AnimatePresence>
              {expandedId === p.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border"
                >
                  <div className="p-4 space-y-4">
                    {editingId === p.id ? (
                      <div className="space-y-4 bg-bg/50 p-4 rounded border border-border">
                        <div className="text-[10px] uppercase font-bold text-accent mb-2">Edit Proposal Details</div>

                        {/* Common Fields */}
                        {p.type === 'create_node' || p.type === 'update_node' ? (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[10px] uppercase text-muted">Label</label>
                                <input
                                  className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                  value={editData?.label || ''}
                                  onChange={e => setEditData({ ...editData, label: e.target.value })}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] uppercase text-muted">Node Type</label>
                                <div className="relative flex items-center">
                                  <div
                                    className="absolute left-2 w-2 h-2 rounded-full pointer-events-none"
                                    style={{ backgroundColor: getNodeColor(editData?.type || '') }}
                                  />
                                  <select
                                    className="w-full bg-surface border border-border rounded pl-6 pr-2 py-1 text-[12px] outline-none focus:border-accent appearance-none"
                                    value={editData?.type || ''}
                                    onChange={e => setEditData({ ...editData, type: e.target.value })}
                                  >
                                    {Object.keys(COLORS).map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                                  </select>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Description</label>
                              <textarea
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent h-20"
                                value={editData?.description || ''}
                                onChange={e => setEditData({ ...editData, description: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Blueprint Phase</label>
                              <select
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.phaseId || ''}
                                onChange={e => setEditData({ ...editData, phaseId: e.target.value })}
                              >
                                <option value="">No Phase</option>
                                <option value="ph1">Phase 1: Definition</option>
                                <option value="ph2">Phase 2: Controllers</option>
                                <option value="ph3">Phase 3: Expected Records</option>
                                <option value="ph4">Phase 4: Request Log</option>
                                <option value="ph5">Phase 5: Gap Analysis</option>
                                <option value="ph6">Phase 6: Anchors</option>
                              </select>
                            </div>
                          </>
                        ) : p.type === 'create_edge' ? (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[10px] uppercase text-muted">From</label>
                                <input
                                  className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                  value={editData?.fromLabel || ''}
                                  onChange={e => setEditData({ ...editData, fromLabel: e.target.value })}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] uppercase text-muted">To</label>
                                <input
                                  className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                  value={editData?.toLabel || ''}
                                  onChange={e => setEditData({ ...editData, toLabel: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Connection Type</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.label || ''}
                                onChange={e => setEditData({ ...editData, label: e.target.value })}
                              />
                            </div>
                          </>
                        ) : p.type === 'merge_nodes' ? (
                          <>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Merged Label</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.mergedLabel || ''}
                                onChange={e => setEditData({ ...editData, mergedLabel: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Merged Description</label>
                              <textarea
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent h-20"
                                value={editData?.mergedDescription || ''}
                                onChange={e => setEditData({ ...editData, mergedDescription: e.target.value })}
                              />
                            </div>
                          </>
                        ) : p.type === 'create_context' ? (
                          <>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Heading</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.heading || ''}
                                onChange={e => setEditData({ ...editData, heading: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Category</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.category || ''}
                                onChange={e => setEditData({ ...editData, category: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Body Content</label>
                              <textarea
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent h-32"
                                value={editData?.body || ''}
                                onChange={e => setEditData({ ...editData, body: e.target.value })}
                              />
                            </div>
                          </>
                        ) : p.type === 'attach_evidence' ? (
                          <>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Entity to Link</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.nodeLabel || editData?.nodeId || ''}
                                onChange={e => setEditData({ ...editData, nodeLabel: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Evidence Document</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.docTitle || editData?.docId || ''}
                                onChange={e => setEditData({ ...editData, docTitle: e.target.value })}
                              />
                            </div>
                          </>
                        ) : p.type === 'promote_placeholder' ? (
                          <>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Entity Label</label>
                              <input
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.label || ''}
                                onChange={e => setEditData({ ...editData, label: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Identity Type</label>
                              <select 
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                                value={editData?.type || 'actor'}
                                onChange={e => setEditData({ ...editData, type: e.target.value })}
                              >
                                {Object.keys(COLORS).map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase text-muted">Narrative Description</label>
                              <textarea
                                className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent h-20"
                                value={editData?.description || ''}
                                onChange={e => setEditData({ ...editData, description: e.target.value })}
                              />
                            </div>
                          </>
                        ) : null}

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase text-muted">Justification</label>
                          <input
                            className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent"
                            value={editData?.justification || p.justification || ''}
                            onChange={e => setEditData({ ...editData, justification: e.target.value })}
                          />
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase text-muted">Methodology Reasoning</label>
                          <textarea
                            className="w-full bg-surface border border-border rounded px-2 py-1 text-[12px] outline-none focus:border-accent h-20"
                            value={editData?.reasoning || p.reasoning || ''}
                            onChange={e => setEditData({ ...editData, reasoning: e.target.value })}
                          />
                        </div>

                      <div className="flex justify-end gap-2 pt-2">
                        {p.type === 'create_node' && (
                          <div className="mr-auto relative">
                            {linkingProposalId === p.id ? (
                              <div className="absolute bottom-full left-0 mb-2 w-64 bg-surface border border-accent shadow-xl rounded-lg z-30 p-2 overflow-hidden flex flex-col">
                                <div className="text-[10px] uppercase font-black text-accent mb-2 px-1">Link to Existing Node</div>
                                <input 
                                  autoFocus
                                  placeholder="Search existing nodes..."
                                  className="w-full bg-bg border border-border rounded px-2 py-1 text-[11px] outline-none focus:border-accent mb-2"
                                  value={linkingSearch}
                                  onChange={e => setLinkingSearch(e.target.value)}
                                />
                                <div className="max-h-40 overflow-y-auto custom-scrollbar">
                                  {project.nodes
                                    .filter(n => {
                                      const label = (n.label || '').toLowerCase();
                                      const search = (linkingSearch || '').toLowerCase();
                                      return label.includes(search);
                                    })
                                    .map(n => (
                                      <button
                                        key={n.id}
                                        onClick={() => {
                                          const newNodes = [...project.proposals];
                                          const propIndex = newNodes.findIndex(pr => pr.id === p.id);
                                          if (propIndex !== -1) {
                                            const updatedProp = { 
                                              ...newNodes[propIndex], 
                                              data: { 
                                                ...newNodes[propIndex].data, 
                                                linkedId: n.id,
                                                label: n.label,
                                                type: n.type
                                              } 
                                            };
                                            onEdit(updatedProp);
                                            
                                            // Auto-update other proposals in the tray that refer to this node
                                            const tempLabel = p.data.label;
                                            project.proposals.forEach(otherP => {
                                              if (otherP.id !== p.id && otherP.status === 'pending') {
                                                if (otherP.type === 'create_edge') {
                                                  if (otherP.data.fromLabel === tempLabel) {
                                                    onEdit({ ...otherP, data: { ...otherP.data, fromId: n.id, fromLabel: n.label } });
                                                  }
                                                  if (otherP.data.toLabel === tempLabel) {
                                                    onEdit({ ...otherP, data: { ...otherP.data, toId: n.id, toLabel: n.label } });
                                                  }
                                                }
                                                if (otherP.type === 'attach_evidence' && otherP.data.nodeLabel === tempLabel) {
                                                  onEdit({ ...otherP, data: { ...otherP.data, nodeId: n.id, nodeLabel: n.label } });
                                                }
                                              }
                                            });
                                          }
                                          setLinkingProposalId(null);
                                          setLinkingSearch('');
                                        }}
                                        className="w-full text-left px-2 py-1.5 hover:bg-accent/10 rounded flex items-center gap-2 transition-colors border-b border-border/10 last:border-0"
                                      >
                                        <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(n.type) }} />
                                        <span className="text-[11px] font-bold text-text truncate">{n.label}</span>
                                      </button>
                                    ))}
                                </div>
                                <button 
                                  onClick={() => setLinkingProposalId(null)}
                                  className="mt-2 text-[9px] uppercase font-bold text-muted hover:text-accent w-full text-center py-1"
                                >
                                  Cancel linking
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setLinkingProposalId(p.id)}
                                className="text-[10px] uppercase font-bold text-blue-400 hover:underline flex items-center gap-1 bg-blue-500/5 px-2 py-1 rounded border border-blue-500/20"
                              >
                                <BrainCircuit size={10} /> Link to Existing
                              </button>
                            )}
                          </div>
                        )}
                        <button
                          onClick={() => { setEditingId(null); setEditData(null); }}
                          className="text-[11px] uppercase font-bold text-muted hover:text-text"
                        >
                          Cancel
                        </button>
                          <button
                            onClick={() => saveEdit(p)}
                            className="text-[11px] uppercase font-bold text-accent hover:underline"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="bg-accent/5 border border-accent/20 p-2 rounded text-[10px] text-accent italic mb-2">
                          AI Disclaimer: This proposal is generated based on pattern recognition. Always verify against original sources. AI can make mistakes.
                        </div>

                        {/* Visual Preview */}
                        <div className="bg-surface border border-border rounded p-4 mb-4">
                          <div className="text-[10px] uppercase font-bold text-muted mb-3 tracking-widest">Proposal Preview</div>
                          {p.type === 'create_node' && (
                            <NodeProposalCard p={p} getNodeColor={getNodeColor} />
                          )}
                          {p.type === 'create_edge' && (
                            <EdgeProposalCard p={p} project={project} onSelectNode={onSelectNode} />
                          )}
                          {p.type === 'update_node' && (
                            <UpdateNodeCard p={p} getNodeColor={getNodeColor} onSelectNode={onSelectNode} />
                          )}
                          {p.type === 'merge_nodes' && (
                            <MergeNodesCard p={p} project={project} getNodeColor={getNodeColor} onEdit={onEdit} onSelectNode={onSelectNode} />
                          )}
                          {p.type === 'attach_evidence' && (
                            <AttachEvidenceCard p={p} project={project} getNodeColor={getNodeColor} onSelectNode={onSelectNode} />
                          )}
                          {(p.type === 'promote_placeholder' || p.type === 'create_context') && (
                             <div className="text-[12px] italic text-muted p-4 border border-dashed border-border rounded bg-bg/30">
                               Preview for {p.type.replace('_', ' ')} logic coming soon. Review details in summary or edit mode.
                             </div>
                          )}
                        </div>
                        <div className="mt-4 first:mt-0">
                          <div className="text-[10px] uppercase text-muted font-bold tracking-widest mb-2 flex items-center gap-1.5 opacity-80">
                            <Info size={11} className="text-accent" /> Analysis Justification
                          </div>
                          <p className="text-[13px] text-text/90 leading-relaxed font-sans border-l-2 border-accent/40 pl-4 py-1 bg-accent/5 rounded-r-sm">
                            {p.justification}
                          </p>
                        </div>

                        {p.reasoning && (
                          <div>
                            <div className="text-[10px] uppercase text-muted font-bold tracking-wider mb-1 flex items-center gap-1">
                              <BrainCircuit size={10} /> Methodology Reasoning
                            </div>
                            <div className="text-[12px] text-text leading-relaxed italic bg-accent/5 p-3 rounded border border-accent/10">
                              {p.reasoning}
                            </div>
                          </div>
                        )}

                        {p.sourceSnippet && (
                          <div className="bg-accent/5 p-3 rounded border-l-2 border-accent">
                            <div className="text-[10px] uppercase text-accent font-bold tracking-wider mb-2 flex items-center justify-between">
                              <span>Evidence Snippet</span>
                              {p.sourceDocId && (
                                <span className="text-[9px] opacity-70">Source ID: {p.sourceDocId}</span>
                              )}
                            </div>
                            <div className="text-[11px] text-text font-serif italic leading-relaxed">
                              "{p.sourceSnippet}"
                            </div>
                            {p.sourceDocId && (
                              <div className="mt-2 flex justify-end">
                                <button className="text-[9px] uppercase font-bold text-accent hover:underline flex items-center gap-1">
                                  <ExternalLink size={10} /> View Source Document
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={(e) => startEditing(e, p)}
                            className="flex items-center gap-1.5 text-[11px] text-accent hover:underline uppercase font-bold relative z-20"
                          >
                            <Edit2 size={12} /> Edit Details
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProposalIcon({ type }: { type: Proposal['type'] }) {
  switch (type) {
    case 'create_node': return <Plus size={14} className="text-accent" />;
    case 'create_edge': return <Sparkles size={14} className="text-accent" />;
    case 'merge_nodes': return <BrainCircuit size={14} className="text-accent" />;
    case 'attach_evidence': return <Info size={14} className="text-accent" />;
    case 'promote_placeholder': return <Check size={14} className="text-accent" />;
    case 'update_node': return <Edit2 size={14} className="text-accent" />;
    default: return <Info size={14} className="text-accent" />;
  }
}

function ProposalSummary({ p, project, onSelectNode }: { p: Proposal, project: ProjectData, onSelectNode?: (id: string) => void }) {
  try {
    const getNodeInfo = (id?: string, label?: string) => {
      // Check existing nodes first
      const node = project.nodes.find(n => n.id === id || (label && n.label === label));
      if (node) return { id: node.id, label: node.label, type: node.type };

      // Check other proposals if it's a new node
      const prop = project.proposals.find(pr =>
        pr.type === 'create_node' && (pr.data?.nodeId === id || (label && pr.data?.label === label))
      );
      if (prop) return { id: prop.id, label: prop.data.label, type: prop.data.type, isProposal: true };

      // Fallback to data and default type
      return { id: undefined, label: label || '?', type: '' };
    };

    switch (p.type) {
      case 'create_node':
        const linkedNode = p.data?.linkedId ? project.nodes.find(n => n.id === p.data.linkedId) : null;
        const exists = linkedNode || IdentityManager.resolveCanonical(project, p.data?.label || '');

        return (
          <span className="flex items-center text-accent/90 max-md:whitespace-nowrap overflow-hidden md:flex-wrap">
            <div className="w-2 h-2 rounded-full mr-1.5 shadow-[0_0_5px_rgba(var(--color-accent),0.5)] shrink-0" style={{ backgroundColor: getNodeColor(p.data?.type || '') }} />
            {exists ? (
              <>
                <span className={cn(
                  "font-black tracking-tighter mr-1.5 px-1 py-0.5 rounded text-[8px] shrink-0",
                  p.data?.linkedId ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 
                  ((exists.label || "").toLowerCase() === (p.data?.label || '').toLowerCase() ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-red-500/20 text-red-500 border border-red-500/30 animate-pulse')
                )}>
                  {p.data?.linkedId ? 'MANUAL LINK' : ((exists.label || "").toLowerCase() === (p.data?.label || '').toLowerCase() ? 'EXACT MATCH' : 'FUZZY MATCH')}
                </span> 
                <span 
                  onClick={(e) => { e.stopPropagation(); onSelectNode?.(exists.id); }}
                  className={cn(
                    "font-bold underline decoration-1 underline-offset-2 max-md:truncate md:whitespace-normal hover:text-white transition-colors decoration-current/30",
                    p.data?.linkedId ? 'text-orange-400' : ((exists.label || "").toLowerCase() === (p.data?.label || '').toLowerCase() ? 'text-blue-400' : 'text-red-400')
                  )}
                >
                  "{exists.label}"
                </span>
                {(exists.label || "").toLowerCase() !== (p.data?.label || '').toLowerCase() && (
                  <span className="text-[9px] text-muted ml-2 italic opacity-60">
                    matches "{p.data?.label}"
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="shrink-0">Add</span> <span className="font-bold opacity-80 mx-1 shrink-0">{p.data?.type?.toUpperCase() || 'NODE'}:</span> <span className="text-text font-bold underline decoration-accent/30 decoration-1 underline-offset-2 max-md:truncate md:whitespace-normal">"{p.data?.label || 'Untitled'}"</span>
              </>
            )}
          </span>
        );
      case 'create_edge':
        const from = getNodeInfo(p.data?.fromId, p.data?.fromLabel);
        const to = getNodeInfo(p.data?.toId, p.data?.toLabel);

        return (
          <span className="flex items-center gap-1.5 max-md:whitespace-nowrap overflow-hidden md:flex-wrap">
            <span 
              onClick={(e) => { if (!from.isProposal && from.id) { e.stopPropagation(); onSelectNode?.(from.id); } }}
              className={cn("flex items-center gap-1 min-w-0 transition-colors", (!from.isProposal && from.id) ? "hover:text-white cursor-pointer" : "")}
            >
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(from.type) }} />
              <span className="text-text font-bold max-md:truncate md:whitespace-normal">"{from.label}"</span>
            </span>
            <span className="text-muted shrink-0">→</span>
            <span className="text-accent font-bold max-md:truncate md:whitespace-normal">[{p.data?.label || 'connection'}]</span>
            <span className="text-muted shrink-0">→</span>
            <span 
              onClick={(e) => { if (!to.isProposal && to.id) { e.stopPropagation(); onSelectNode?.(to.id); } }}
              className={cn("flex items-center gap-1 min-w-0 transition-colors", (!to.isProposal && to.id) ? "hover:text-white cursor-pointer" : "")}
            >
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(to.type) }} />
              <span className="text-text font-bold max-md:truncate md:whitespace-normal">"{to.label}"</span>
            </span>
          </span>
        );
      case 'merge_nodes':
        const nodeA = project.nodes.find(n => n.id === p.data?.nodeAId || n.label === p.data?.nodeALabel);
        const nodeB = project.nodes.find(n => n.id === p.data?.nodeBId || n.label === p.data?.nodeBLabel);
        const mergedType = p.data?.type || nodeA?.type || nodeB?.type || 'person';
        const sourceDocM = project.documents.find(d => d.id === p.sourceDocId);

        return (
          <span className="flex items-center gap-1.5 max-md:whitespace-nowrap overflow-hidden md:flex-wrap">
            {sourceDocM && sourceDocM.title && (
              <span className="text-[9px] bg-accent/20 px-1 border border-accent/30 rounded text-accent font-bold shrink-0">SOURCE: {(sourceDocM.title || "").substring(0, 10)}...</span>
            )}
            <span className="text-muted shrink-0">Merge</span>
            <span 
              onClick={(e) => { if (nodeA) { e.stopPropagation(); onSelectNode?.(nodeA.id); } }}
              className={cn("flex items-center gap-1 min-w-0 transition-colors", nodeA ? "hover:text-white cursor-pointer" : "")}
            >
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(nodeA?.type || '') }} />
              <span className="text-text font-bold max-md:truncate md:whitespace-normal">"{nodeA?.label || p.data?.nodeALabel || 'Node A'}"</span>
            </span>
            <span className="text-muted shrink-0">+</span>
            <span 
              onClick={(e) => { if (nodeB) { e.stopPropagation(); onSelectNode?.(nodeB.id); } }}
              className={cn("flex items-center gap-1 min-w-0 transition-colors", nodeB ? "hover:text-white cursor-pointer" : "")}
            >
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(nodeB?.type || '') }} />
              <span className="text-text font-bold max-md:truncate md:whitespace-normal">"{nodeB?.label || p.data?.nodeBLabel || 'Node B'}"</span>
            </span>
            <span className="text-muted shrink-0">→</span>
            <span className="flex items-center gap-1 min-w-0">
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getNodeColor(mergedType) }} />
              <span className="text-accent font-bold max-md:truncate md:whitespace-normal">"{p.data?.mergedLabel || 'Merged Entity'}"</span>
            </span>
          </span>
        );
      case 'attach_evidence':
        const targetNode = project.nodes.find(n => n.id === p.data?.nodeId || n.label === p.data?.nodeLabel);
        const sourceDoc = project.documents.find(d => d.id === p.sourceDocId);
        const targetColor = getNodeColor(targetNode?.type || '');
        return (
          <span className="flex items-center gap-1.5 max-md:whitespace-nowrap overflow-hidden md:flex-wrap">
            <span className="text-muted italic shrink-0">Evidence from</span>
            <span className="text-accent font-bold max-md:truncate md:whitespace-normal max-w-[150px]">"{sourceDoc?.title || 'Unknown Source'}"</span>
            <span className="text-muted shrink-0">→</span>
            <span 
              onClick={(e) => { if (targetNode) { e.stopPropagation(); onSelectNode?.(targetNode.id); } }}
              className={cn("flex items-center gap-1 min-w-0 transition-colors", targetNode ? "hover:text-white cursor-pointer" : "")}
            >
              <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: targetColor }} />
              <span className="text-text font-bold max-md:truncate md:whitespace-normal">"{targetNode?.label || p.data?.nodeLabel || 'Node'}"</span>
            </span>
          </span>
        );
      case 'promote_placeholder':
        return <span className="text-accent italic font-bold">Verify Placeholder node</span>;
      case 'update_node':
        const existingNode = project.nodes.find(n => n.id === p.data?.nodeId);
        const updateColor = getNodeColor(p.data?.type || existingNode?.type || '');
        return (
          <span className="flex items-center text-accent/90 max-md:whitespace-nowrap overflow-hidden md:flex-wrap">
            <div className="w-2 h-2 rounded-full mr-1.5 shadow-[0_0_5px_rgba(var(--color-accent),0.5)] shrink-0" style={{ backgroundColor: updateColor }} />
            <span className="shrink-0">Update</span> <span className="font-bold opacity-80 mx-1 shrink-0">{p.data?.type?.toUpperCase() || existingNode?.type?.toUpperCase() || 'NODE'}:</span> 
            <span 
              onClick={(e) => { if (existingNode) { e.stopPropagation(); onSelectNode?.(existingNode.id); } }}
              className={cn("text-text font-bold underline decoration-accent/30 decoration-1 underline-offset-2 max-md:truncate md:whitespace-normal hover:text-white transition-colors", existingNode ? "cursor-pointer" : "")}
            >
              "{p.data?.label || existingNode?.label || 'Node'}"
            </span>
          </span>
        );
      case 'create_context':
        return <span className="text-accent font-bold">Add Context: "{p.data?.heading || 'Untitled Section'}"</span>;
      default:
        return <span className="text-muted">Investigation Update</span>;
    }
  } catch (e) {
    return <span className="text-muted">Investigation Proposal</span>;
  }
}
