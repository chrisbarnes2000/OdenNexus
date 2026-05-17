import React, { useState } from 'react';
import { Shield, CheckCircle, X, RefreshCw, Info, AlertTriangle, Search } from 'lucide-react';
import { NodeData, ProjectData } from '../../../shared/types';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerificationHubProps {
  project: ProjectData;
  onVerify: (nodes: NodeData[]) => Promise<void>;
  onSelectNode: (id: string) => void;
}

export default function VerificationHub({ project, onVerify, onSelectNode }: VerificationHubProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isVerifying, setIsVerifying] = useState(false);
  const unverifiedNodes = project.nodes.filter(n => n.type === 'gap' || n.placeholder);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleVerifyBatch = async () => {
    if (selectedIds.size === 0) return;
    const nodesToVerify = project.nodes.filter(n => selectedIds.has(n.id));
    setIsVerifying(true);
    try {
      await onVerify(nodesToVerify);
      setSelectedIds(new Set());
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent shadow-inner border border-accent/20">
            <Shield size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight">Verification Hub</h2>
            <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">High-Precision Audit of Placeholder Hypotheses</p>
          </div>
        </div>
        
        <button 
          onClick={handleVerifyBatch}
          disabled={isVerifying || selectedIds.size === 0}
          className="px-8 py-3 bg-accent text-bg rounded-xl font-bold text-[12px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-3 disabled:opacity-30"
        >
          {isVerifying ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle size={16} />}
          <span>Verify Selected ({selectedIds.size})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-panel/50 border border-border p-6 rounded-3xl">
            <div className="flex items-center gap-2 text-accent mb-4">
               <Info size={14} />
               <h4 className="text-[10px] font-bold uppercase tracking-widest underline decoration-accent/30 underline-offset-4">Audit Protocol</h4>
            </div>
            <p className="text-[11px] text-muted leading-relaxed">
              Entities extracted via local patterns or low-confidence AI passes are marked as <strong>unverified</strong>. 
              <br/><br/>
              Batch verification uses a focused Gemini pass to cross-reference these entities against the source transcript for high-fidelity confirmation.
            </p>
            
            <div className="mt-6 pt-6 border-t border-border space-y-3">
               <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-widest">Documented Gaps</span>
                  <span className="text-[11px] font-mono text-accent">× {project.nodes.filter(n => n.type === 'gap').length}</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-widest">Placeholder Entities</span>
                  <span className="text-[11px] font-mono text-accent">× {project.nodes.filter(n => n.placeholder && n.type !== 'gap').length}</span>
               </div>
            </div>
          </div>
          
          <div className="p-6 bg-accent/5 border border-accent/20 rounded-3xl">
             <div className="flex items-center gap-2 text-accent mb-2">
                <AlertTriangle size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Efficiency Notice</span>
             </div>
             <p className="text-[10px] text-muted leading-tight">
               Batching your verifications reduces token overhead and ensures better contextual consistency across entities.
             </p>
          </div>
        </div>

        {/* Node List */}
        <div className="lg:col-span-3 space-y-4 h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar pr-4">
          {unverifiedNodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 border-2 border-dashed border-border rounded-[3rem]">
               <Shield size={48} className="text-muted mb-4" />
               <p className="font-serif italic text-lg">No unverified hypotheses in current nexus.</p>
            </div>
          ) : (
            unverifiedNodes.map(node => (
              <div 
                key={node.id}
                onClick={() => toggleSelect(node.id)}
                className={cn(
                  "p-5 rounded-2xl border transition-all cursor-pointer group flex items-center justify-between",
                  selectedIds.has(node.id) 
                    ? "bg-accent/[0.03] border-accent shadow-[0_0_20px_rgba(var(--color-accent),0.05)]" 
                    : "bg-panel/40 border-border hover:border-accent/30"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                    selectedIds.has(node.id) ? "bg-accent text-bg" : "bg-bg border border-border text-muted group-hover:text-accent"
                  )}>
                    {selectedIds.has(node.id) ? <CheckCircle size={18} /> : <Shield size={18} />}
                  </div>
                  <div>
                    <div className="font-bold text-[14px]">{node.label}</div>
                    <div className="text-[10px] text-muted font-serif italic">{node.type} • {node.phaseId || 'No Phase'}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <p className="text-[11px] text-muted max-w-[300px] truncate">{node.description}</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNode(node.id);
                    }}
                    className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted hover:text-accent"
                  >
                    <Search size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
