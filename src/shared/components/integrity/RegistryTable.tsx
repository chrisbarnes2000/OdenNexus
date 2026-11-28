import React, { useState } from 'react';
import { 
  Lock, 
  Unlock, 
  Database, 
  AlertTriangle, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  GitMerge, 
  Merge, 
  Edit2,
  Target,
  Search as SearchIcon,
  Image as ImageIcon,
  Plus,
  Link as LinkIcon,
  Activity,
  ChevronRight,
  X
} from 'lucide-react';
import { ProjectData, NodeData } from '../../types';
import { getNodeColor, TYPE_ICONS } from '../../constants';
import { IdentityManager } from '../../lib/IdentityManager';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import SystemSchema from '../../../zones/integrity/tabs/SystemSchema';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface RegistryTableProps {
  project: ProjectData;
  setProject?: React.Dispatch<React.SetStateAction<ProjectData>>;
  registrySearch: string;
  setRegistrySearch: (val: string) => void;
  failingNodesMap: Record<string, string[]>;
  onEditNode: (id: string) => void;
  mergeNodes: (masterId: string, slaveId: string) => void;
  toggleLockNode: (id: string) => void;
  selectedMergeId: string | null;
  setSelectedMergeId: (id: string | null) => void;
  editingNodeId: string | null;
  onSelectNode: (id: string) => void;
  onCreateNewNode?: () => void;
  onManageConnections?: () => void;
}

export default function RegistryTable({
  project,
  setProject,
  registrySearch,
  setRegistrySearch,
  failingNodesMap,
  onEditNode,
  mergeNodes,
  toggleLockNode,
  selectedMergeId,
  setSelectedMergeId,
  editingNodeId,
  onSelectNode,
  onCreateNewNode,
  onManageConnections
}: RegistryTableProps) {
  const isPremium = project?.settings?.premium?.tier && project?.settings?.premium?.tier !== 'standard';

  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [healthFilter, setHealthFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ 
    key: 'label' | 'type' | 'health' | 'convergence' | 'status', 
    direction: 'asc' | 'desc' 
  } | null>({ key: 'label', direction: 'asc' });

  const handleSort = (key: 'label' | 'type' | 'health' | 'convergence' | 'status') => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const nodeTypes = Array.from(new Set(project.nodes.map(n => n.type)));

  const filteredAndSortedNodes = project.nodes
    .filter(n => {
      const search = (registrySearch || '').toLowerCase();
      const label = (n.label || '').toLowerCase();
      const type = (n.type || '').toLowerCase();
      const matchesSearch = label.includes(search) || type.includes(search);
      const matchesType = typeFilter === 'all' || n.type === typeFilter;
      
      const hasIssues = (failingNodesMap[n.id]?.length || 0) > 0;
      const matchesHealth = healthFilter === 'all' || (healthFilter === 'issues' ? hasIssues : !hasIssues);
      
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'locked' && n.isLocked) ||
        (statusFilter === 'unlocked' && !n.isLocked) ||
        (statusFilter === 'hunch' && n.placeholder) ||
        (statusFilter === 'verified' && !n.placeholder);

      return matchesSearch && matchesType && matchesHealth && matchesStatus;
    })
    .sort((a, b) => {
      if (!sortConfig) return 0;
      const { key, direction } = sortConfig;
      let comparison = 0;
      
      switch (key) {
        case 'label':
          comparison = a.label.localeCompare(b.label);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'status':
          comparison = (a.placeholder ? 1 : 0) - (b.placeholder ? 1 : 0);
          if (comparison === 0) comparison = (a.isLocked ? 0 : 1) - (b.isLocked ? 0 : 1);
          break;
        case 'health':
          comparison = (failingNodesMap[a.id]?.length || 0) - (failingNodesMap[b.id]?.length || 0);
          break;
        case 'convergence':
          comparison = (project.edges.filter(e => e.from === a.id || e.to === a.id).length) - (project.edges.filter(e => e.from === b.id || e.to === b.id).length);
          break;
      }
      
      return direction === 'asc' ? comparison : -comparison;
    });

  return (
    <div className="bg-panel border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col flex-1 min-h-0 relative group/table">
      {/* Layer 1: Search & Stats - Sticky */}
      <div className="bg-surface/95 backdrop-blur-md px-6 py-4 border-b border-border flex items-center justify-between gap-6 shrink-0 z-30 sticky top-0">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-full max-w-sm group">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent transition-colors" />
            <input 
              type="text"
              placeholder="QUERY GLOBAL REGISTRY..."
              value={registrySearch}
              onChange={(e) => setRegistrySearch(e.target.value)}
              className="w-full bg-bg/50 border border-border rounded-xl pl-9 pr-4 py-2.5 text-[10px] font-mono tracking-widest text-text outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-all placeholder:opacity-30"
            />
          </div>
          <div className="h-6 w-[1px] bg-border/50 hidden md:block" />
          <div className="hidden md:flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[8px] font-bold text-muted uppercase tracking-tighter">Total Scope</span>
              <span className="text-[14px] font-mono font-bold text-text leading-none">{project.nodes.length}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-bold text-muted uppercase tracking-tighter">Filtered</span>
              <span className="text-[14px] font-mono font-bold text-accent leading-none">{filteredAndSortedNodes.length}</span>
            </div>
            <div className="h-6 w-[1px] bg-border/50" />
            <div className="flex flex-col">
              <span className="text-[8px] font-bold text-muted uppercase tracking-tighter">Master</span>
              <span className="text-[14px] font-mono font-bold text-accent leading-none">{project.nodes.filter(n => n.isLocked).length}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-bold text-muted uppercase tracking-tighter">Hunches</span>
              <span className="text-[14px] font-mono font-bold text-[#a04040] leading-none">{project.nodes.filter(n => n.placeholder).length}</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setShowDiagnostics(!showDiagnostics)}
            className={cn(
              "px-3 py-2 border rounded-lg text-[10px] font-bold uppercase tracking-[1px] transition-all flex items-center gap-2",
              showDiagnostics ? "bg-accent/10 border-accent text-accent" : "bg-bg/50 border-border text-muted hover:border-accent hover:text-accent"
            )}
          >
            <Activity size={14} />
            Diagnostics
          </button>
          <div className="w-[1px] h-6 bg-border mx-1" />
          {onCreateNewNode && (
            <button 
              onClick={onCreateNewNode}
              className="px-4 py-2 bg-accent text-bg text-[10px] font-bold uppercase tracking-[1.5px] rounded-lg shadow-lg shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
            >
              <Plus size={14} />
              Register
            </button>
          )}
          {onManageConnections && (
            <button 
              onClick={onManageConnections}
              className="px-4 py-2 border border-border bg-bg/50 text-[10px] font-bold uppercase tracking-[1px] rounded-lg hover:border-accent hover:text-accent transition-all flex items-center gap-2"
            >
              <LinkIcon size={14} />
              Connections
            </button>
          )}
        </div>
      </div>

      {/* Active Merge Banner */}
      {selectedMergeId && (
        <div className="bg-accent/10 px-6 py-2 border-b border-accent/20 flex items-center justify-between text-[10px] font-bold text-accent uppercase tracking-widest z-40 animate-in slide-in-from-top duration-300">
           <div className="flex items-center gap-2">
              <GitMerge size={12} className="animate-pulse" />
              <span>Identity Probing: Select candidate to merge into master record "{project.nodes.find(n => n.id === selectedMergeId)?.label}"</span>
           </div>
           <button 
            onClick={() => setSelectedMergeId(null)}
            className="flex items-center gap-1 hover:text-text transition-colors group"
           >
              <X size={12} className="group-hover:rotate-90 transition-transform" />
              <span>Cancel Protocol</span>
           </button>
        </div>
      )}

      {/* Layer 2: Advanced Filter Toolbar - Sticky */}
      {showDiagnostics && (
        <div className="bg-surface/50 border-b border-border px-6 py-4 animate-in slide-in-from-top duration-300">
           <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] font-bold uppercase tracking-[2px] text-accent">System Schema & Diagnostic Hub</div>
              <button onClick={() => setShowDiagnostics(false)} className="text-muted hover:text-text"><X size={14} /></button>
           </div>
           <SystemSchema project={project} setProject={setProject as any} compact />
        </div>
      )}
      <div className="bg-surface border-b border-border px-6 py-2.5 flex items-center gap-4 shrink-0 z-20 sticky top-[65px] overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold text-muted uppercase tracking-widest mr-2">Classification:</span>
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-bg/40 border border-border/50 rounded-lg px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase focus:outline-none focus:border-accent transition-all cursor-pointer hover:bg-bg/80"
          >
            <option value="all">EVERY ENTITY</option>
            {nodeTypes.sort().map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="w-[1px] h-4 bg-border/50 shrink-0" />

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold text-muted uppercase tracking-widest mr-2">Integrity:</span>
          <select 
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="bg-bg/40 border border-border/50 rounded-lg px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase focus:outline-none focus:border-accent transition-all cursor-pointer hover:bg-bg/80"
          >
            <option value="all">ALL HEALTH</option>
            <option value="optimal">OPTIMAL ONLY</option>
            <option value="issues">ISSUES ONLY</option>
          </select>
        </div>

        <div className="w-[1px] h-4 bg-border/50 shrink-0" />

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold text-muted uppercase tracking-widest mr-2">State:</span>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-bg/40 border border-border/50 rounded-lg px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase focus:outline-none focus:border-accent transition-all cursor-pointer hover:bg-bg/80"
          >
            <option value="all">ALL STATUS</option>
            <option value="verified">VERIFIED ONLY</option>
            <option value="hunch">HUNCHES ONLY</option>
            <option value="locked">LOCKED ONLY</option>
            <option value="unlocked">UNLOCKED ONLY</option>
          </select>
        </div>
      </div>

      {/* Scrollable Table Area */}
      <div className="overflow-auto flex-1 custom-scrollbar relative">
        <table className="w-full text-left border-separate border-spacing-0">
          {/* Layer 3: Table Header - Sticky */}
          <thead className="sticky top-0 z-10">
            <tr className="bg-surface/95 backdrop-blur-sm text-[10px] font-bold text-muted uppercase tracking-[2px]">
              <th 
                className="px-6 py-4 w-[40%] cursor-pointer hover:text-accent transition-colors border-b border-border bg-surface/95"
                onClick={() => handleSort('label')}
              >
                <div className="flex items-center gap-1">
                  Identification
                  {sortConfig?.key === 'label' && (sortConfig.direction === 'asc' ? <ChevronUp size={10} className="text-accent" /> : <ChevronDown size={10} className="text-accent" />)}
                </div>
              </th>
              <th 
                className="px-4 py-4 w-40 text-center border-b border-border bg-surface/95 cursor-pointer hover:text-accent transition-colors"
                onClick={() => handleSort('type')}
              >
                <div className="flex items-center justify-center gap-1">
                  Classification
                  {sortConfig?.key === 'type' && (sortConfig.direction === 'asc' ? <ChevronUp size={10} className="text-accent" /> : <ChevronDown size={10} className="text-accent" />)}
                </div>
              </th>
              <th 
                className="px-4 py-4 w-40 cursor-pointer hover:text-accent transition-colors border-b border-border bg-surface/95"
                onClick={() => handleSort('health')}
              >
                <div className="flex items-center gap-1">
                   Health State
                  {sortConfig?.key === 'health' && (sortConfig.direction === 'asc' ? <ChevronUp size={10} className="text-accent" /> : <ChevronDown size={10} className="text-accent" />)}
                </div>
              </th>
              <th 
                className="px-4 py-4 w-32 cursor-pointer hover:text-accent transition-colors border-b border-border bg-surface/95"
                onClick={() => handleSort('convergence')}
              >
                <div className="flex items-center gap-1">
                  Convergence
                  {sortConfig?.key === 'convergence' && (sortConfig.direction === 'asc' ? <ChevronUp size={10} className="text-accent" /> : <ChevronDown size={10} className="text-accent" />)}
                </div>
              </th>
              <th className="px-4 py-4 w-40 text-right border-b border-border bg-surface/95">Actions</th>
            </tr>
          </thead>
        <tbody className="divide-y divide-border/30">
          {filteredAndSortedNodes.map((node, idx) => {
            const isMasterId = selectedMergeId === node.id;
            const isSlaveCandidate = !!selectedMergeId && !isMasterId && !node.isLocked;
            const isLabelMatch = selectedMergeId && isSlaveCandidate && (node.label || '').toLowerCase().includes(project.nodes.find(m => m.id === selectedMergeId)?.label?.toLowerCase() || '___');
            const isCurrentlyEditing = editingNodeId === node.id;
            
            const hasImages = project.documents.some(d => d.nodeIds.includes(node.id) && d.imageData && d.mimeType?.startsWith('image/'));

            return (
              <tr 
                key={`${node.id}-${idx}`} 
                className={cn(
                  "transition-all group",
                  node.isLocked ? "bg-accent/[0.03]" : "hover:bg-accent/[0.01]",
                  (isMasterId || isCurrentlyEditing) && "bg-accent/10",
                  isSlaveCandidate && "bg-accent/[0.02] border-l-2 border-accent/30"
                )}
              >
                <td className="px-6 py-3.5 min-w-0">
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      {node.placeholder ? (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#a04040]/10 border border-[#a04040]/20 rounded-md text-[#a04040]">
                          <AlertTriangle size={10} />
                          <span className="text-[7px] font-black uppercase tracking-[1.5px]">IDENT_HUNCH</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-accent/10 border border-accent/20 rounded-md text-accent">
                          <ShieldCheck size={10} />
                          <span className="text-[7px] font-black uppercase tracking-[1.5px]">{node.isLocked ? "PROTECTED_NODE" : "VERIFIED_CANON"}</span>
                        </div>
                      )}
                    </div>
                    <div 
                      className="text-[13px] font-bold text-text group-hover:text-accent transition-colors flex items-center gap-1.5 cursor-pointer mb-0.5" 
                      onClick={() => onEditNode(node.id)}
                    >
                      <span 
                        className="border-b-[1.5px] transition-all pb-0.5" 
                        style={{ borderBottomColor: `${getNodeColor(node.type as any)}80` }}
                      >
                        {node.label}
                      </span>
                      {node.isMaster && <Database size={10} className="text-accent shrink-0" />}
                      {hasImages && <ImageIcon size={10} className="text-accent/60 shrink-0" />}
                      {project.nodes.some(n => n.id !== node.id && IdentityManager.isFuzzyMatch(n.label, node.label)) && (
                        <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-red-500/10 border border-red-500/30 rounded-lg text-[7px] font-black text-red-500 uppercase tracking-widest animate-pulse" title="Potential Duplicate Detected">
                           <AlertTriangle size={10} /> NEXUS_CONFLICT
                        </div>
                      )}
                      {node.tags?.includes('recovered') && (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[7px] font-black text-amber-500 uppercase tracking-widest shadow-sm transition-all" title="Auto-Recovered from Orphaned Edge">
                           <Activity size={10} className="animate-pulse" /> SCAN_RECOVERED
                        </div>
                      )}
                    </div>
                    <div className="text-[8px] font-mono text-muted opacity-15 uppercase tracking-tighter truncate" title={node.id}>
                      {node.id}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5" onClick={() => onEditNode(node.id)}>
                  <div 
                    className="flex items-center justify-center gap-2 px-2.5 py-1 rounded-full border shadow-sm max-w-[95px] mx-auto transition-all group-hover:scale-105"
                    style={{ 
                      backgroundColor: `${getNodeColor(node.type as any)}10`, 
                      borderColor: `${getNodeColor(node.type as any)}30`,
                      color: getNodeColor(node.type as any)
                    }}
                  >
                    <span className="text-[10px] shrink-0 select-none">{isPremium ? (TYPE_ICONS[node.type.toLowerCase()] || '•') : '•'}</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest truncate">{node.type}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5" onClick={() => onEditNode(node.id)}>
                  <div className="flex flex-wrap gap-1 max-w-[120px]">
                    {failingNodesMap[node.id] ? (
                      failingNodesMap[node.id].slice(0, 1).map((issue, i) => (
                        <div key={`${issue}-${i}`} className="px-2 py-0.5 bg-[#a04040]/10 border border-[#a04040]/20 rounded-md text-[7px] font-black text-[#a04040] uppercase tracking-[1px] whitespace-nowrap shadow-sm flex items-center gap-1">
                          <AlertTriangle size={8} />
                          {issue.split(' ').slice(0, 1).join(' ')}
                        </div>
                      ))
                    ) : (
                      <div className="px-2 py-0.5 bg-accent/10 border border-accent/20 rounded-md text-[7px] font-black text-accent uppercase tracking-[1px] flex items-center gap-1 shadow-sm">
                        <ShieldCheck size={10} className="shrink-0" />
                        <span className="truncate">SYSTEM_NOMINAL</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-[50px] h-1 bg-bg border border-border/30 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-500 shadow-[0_0_5px_rgba(var(--accent-rgb),0.3)]" 
                        style={{ width: `${Math.min(100, (project.edges.filter(e => e.from === node.id || e.to === node.id).length / 5) * 100)}%` }} 
                      />
                    </div>
                    <span className="text-[9px] font-mono font-bold text-muted">
                      {project.edges.filter(e => e.from === node.id || e.to === node.id).length}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-5 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <button 
                      onClick={() => toggleLockNode(node.id)}
                      className={cn(
                        "p-1.5 bg-panel border rounded-lg transition-all",
                        node.isLocked ? "border-accent text-accent" : "border-border text-muted hover:border-accent hover:text-accent"
                      )}
                      title={node.isLocked ? "Unlock Record" : "Lock Down Record"}
                    >
                      {node.isLocked ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                    {isMasterId ? (
                      <div className="px-2 py-1 bg-accent/10 text-[8px] font-bold text-accent uppercase border border-accent/20 rounded-lg">
                        Master
                      </div>
                    ) : isSlaveCandidate ? (
                      <button 
                        onClick={() => mergeNodes(selectedMergeId, node.id)}
                        className={cn(
                          "flex items-center gap-1.5 px-2 py-1 text-bg text-[8px] font-bold uppercase rounded-lg shadow-lg transition-all hover:scale-105 active:scale-95",
                          isLabelMatch ? "bg-accent shadow-accent/20" : "bg-text/80 shadow-text/10"
                        )}
                        title={isLabelMatch ? "Auto-Detected Match" : "Manual Override Merge"}
                      >
                        <Merge size={10} />
                        {isLabelMatch ? "Resolve" : "Merge"}
                      </button>
                    ) : (
                      <button 
                        onClick={() => setSelectedMergeId(node.id)}
                        className={cn(
                          "p-1.5 bg-surface border border-border text-muted hover:border-accent hover:text-accent rounded-lg transition-all",
                          selectedMergeId && "opacity-30 pointer-events-none"
                        )}
                        title="Set as Master for Merge"
                      >
                        <GitMerge size={13} />
                      </button>
                    )}
                    <button 
                      onClick={() => {
                        onSelectNode(node.id);
                        // Force switch to map since that's generally expected for "Targeting" an entity
                        // We use a custom event or just assume onSelectNode handles it?
                        // In this app, onSelectNode in EvidenceWorkbench (the parent) is passed from App
                        // App line 340: onSelectNode={(id) => { ui.setSelectedNodeIds(new Set([id])); }}
                        // Let's check App.tsx for where the EvidenceWorkbench is defined.
                        // I'll update App.tsx to jump to map when onSelectNode is called in EvidenceWorkbench.
                      }}
                      className="p-1.5 bg-panel border border-border text-muted hover:border-accent hover:text-accent rounded-lg transition-all"
                      title="Locate on Map"
                    >
                      <Target size={13} />
                    </button>
                    <button 
                      onClick={() => onEditNode(node.id)}
                      className="p-1.5 bg-panel border border-border text-muted hover:border-accent hover:text-accent rounded-lg transition-all"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
}
