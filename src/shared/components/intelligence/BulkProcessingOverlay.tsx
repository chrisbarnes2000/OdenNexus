
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Database, CheckCircle, AlertTriangle, X, BrainCircuit, RefreshCw, SkipForward, Layers } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BulkProcessingOverlayProps {
  status: {
    total: number;
    completed: number;
    failed: number;
    skipped: number;
    currentFile?: string;
  };
  onCancel?: () => void;
  isMinimized?: boolean;
  onMinimize?: () => void;
}

export default function BulkProcessingOverlay({ status, onCancel, isMinimized, onMinimize }: BulkProcessingOverlayProps) {
  const progress = ((status.completed + status.failed + status.skipped) / status.total) * 100;

  if (isMinimized) {
    return (
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-6 right-6 w-80 bg-panel border-2 border-accent/20 rounded-2xl shadow-2xl z-[200] overflow-hidden"
      >
        <div className="p-4 flex items-center gap-4">
           <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent animate-pulse">
              <BrainCircuit size={16} />
           </div>
           <div className="flex-1 min-w-0">
              <div className="text-[10px] font-bold text-text uppercase tracking-widest truncate">Ingesting: {status.currentFile || 'Wait...'}</div>
              <div className="h-1.5 w-full bg-surface border border-border rounded-full mt-1.5 overflow-hidden">
                 <motion.div 
                   className="h-full bg-accent"
                   initial={{ width: 0 }}
                   animate={{ width: `${progress}%` }}
                 />
              </div>
           </div>
           <div className="flex items-center gap-1">
              <button 
                onClick={onMinimize}
                className="p-1.5 text-muted hover:text-accent transition-colors"
                title="Restore"
              >
                <Layers size={14} />
              </button>
              {onCancel && (
                <button 
                  onClick={onCancel}
                  className="p-1.5 text-muted hover:text-[#a04040] transition-colors"
                  title="Cancel"
                >
                  <X size={14} />
                </button>
              )}
           </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="fixed inset-0 bg-bg/80 backdrop-blur-md z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl bg-panel border-2 border-accent/20 rounded-3xl shadow-2xl overflow-hidden shadow-accent/10"
      >
        <div className="p-8 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent animate-pulse shadow-lg shadow-accent/20">
                <BrainCircuit size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text uppercase tracking-[3px]">Nexus Bulk Processor</h3>
                <p className="text-[10px] text-muted font-black uppercase tracking-widest">Structural Intelligence ingestion in progress</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onMinimize} 
                className="group flex flex-col items-center gap-1"
                title="Send to background to continue investigation"
              >
                <div className="p-2.5 bg-accent/10 border border-accent/20 rounded-xl text-accent group-hover:bg-accent group-hover:text-bg transition-all shadow-sm">
                  <Layers size={20} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-muted group-hover:text-accent">Background</span>
              </button>
              
              {onCancel && (
                <button 
                  onClick={onCancel} 
                  className="group flex flex-col items-center gap-1"
                  title="Stop all current operations"
                >
                  <div className="p-2.5 bg-[#a04040]/10 border border-[#a04040]/20 rounded-xl text-[#a04040] group-hover:bg-[#a04040] group-hover:text-white transition-all shadow-sm">
                    <X size={20} />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-muted group-hover:text-[#a04040]">Abort</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-text uppercase tracking-widest">
               <span>Ingestion Status</span>
               <span>{Math.round(progress)}% Complete</span>
            </div>
            
            <div className="h-6 w-full bg-surface border border-border rounded-full overflow-hidden p-1 shadow-inner">
               <motion.div 
                 className="h-full bg-accent rounded-full shadow-lg shadow-accent/50"
                 initial={{ width: 0 }}
                 animate={{ width: `${progress}%` }}
                 transition={{ type: 'spring', damping: 20 }}
               />
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="bg-surface/50 border border-border p-3 rounded-2xl text-center">
                 <div className="text-[14px] font-bold text-text">{status.total}</div>
                 <div className="text-[7px] text-muted uppercase font-bold tracking-widest mt-1">Total</div>
              </div>
              <div className="bg-surface/50 border border-border p-3 rounded-2xl text-center">
                 <div className="text-[14px] font-bold text-accent">{status.completed}</div>
                 <div className="text-[7px] text-accent uppercase font-bold tracking-widest mt-1">Processed</div>
              </div>
              <div className="bg-surface/50 border border-border p-3 rounded-2xl text-center">
                 <div className="text-[14px] font-bold text-red-400">{status.failed}</div>
                 <div className="text-[7px] text-red-400 uppercase font-bold tracking-widest mt-1">Errors</div>
              </div>
              <div className="bg-surface/50 border border-border p-3 rounded-2xl text-center">
                 <div className="text-[14px] font-bold text-blue-400">{status.skipped}</div>
                 <div className="text-[7px] text-blue-400 uppercase font-bold tracking-widest mt-1">Cached</div>
              </div>
            </div>
          </div>

          <div className="bg-surface/30 border border-border p-4 rounded-2xl flex items-center gap-4">
            {progress < 100 ? (
              <RefreshCw className="animate-spin text-accent shrink-0" size={18} />
            ) : (
              <CheckCircle className="text-[#a4c3a2] shrink-0" size={18} />
            )}
            <div className="flex-1 min-w-0">
               <div className="text-[9px] uppercase font-bold text-muted mb-1 tracking-widest">Current Operation</div>
               <div className="text-[12px] font-serif font-bold text-text truncate italic">
                 {status.currentFile || "Finalizing sequence..."}
               </div>
            </div>
          </div>

          <div className="bg-[#a04040]/10 border border-[#a04040]/20 p-4 rounded-2xl flex items-start gap-4">
             <AlertTriangle size={18} className="text-[#a04040] shrink-0 mt-0.5" />
             <p className="text-[10px] text-text/80 uppercase tracking-tight leading-relaxed">
               <span className="font-bold text-[#a04040]">System Warning:</span> Batch processing issues significant API requests. High concurrency may lead to temporary rate limiting or increased resource consumption on your Gemini token quota.
             </p>
          </div>
        </div>
        
        <div className="p-4 bg-accent/5 border-t border-accent/20 flex justify-center">
           <div className="flex items-center gap-2 text-[9px] font-bold text-accent uppercase tracking-[2px]">
              <Database size={12} />
              Nexus Source of Truth Integration Active
           </div>
        </div>
      </motion.div>
    </div>
  );
}
