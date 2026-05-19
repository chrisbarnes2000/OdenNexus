import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Trash2, 
  Type, 
  FileText, 
  Calendar, 
  Tag, 
  AlertCircle,
  Sparkles,
  Zap,
  RefreshCw,
  Layers
} from 'lucide-react';
import { NodeData, NodeType } from '../../types';
import { NODE_TYPES, PHASES } from '../../constants';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NodeEditorProps {
  node: NodeData;
  onSave: (updates: Partial<NodeData>) => void;
  onDelete?: () => void;
  onClose: () => void;
  onResynthesize?: (id: string) => Promise<string>;
}

export default function NodeEditor({ node, onSave, onDelete, onClose, onResynthesize }: NodeEditorProps) {
  const [formData, setFormData] = useState<Partial<NodeData>>({ ...node });
  const [isResynthesizing, setIsResynthesizing] = useState(false);

  const handleResynthesize = async () => {
    if (!onResynthesize) return;
    setIsResynthesizing(true);
    try {
      const newDesc = await onResynthesize(node.id);
      setFormData(prev => ({ ...prev, description: newDesc }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsResynthesizing(false);
    }
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="bg-panel border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
    >
      <div className="p-4 border-b border-border bg-accent/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-widest leading-none">Atomic Node Editor</h3>
            <p className="text-[9px] text-muted font-serif italic mt-0.5">Structural Nexus Revision</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 text-muted hover:text-text transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
        {/* Label and Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <Type size={12} /> Entity Label
            </label>
            <input 
              type="text"
              className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-[13px] outline-none focus:border-accent transition-all"
              value={formData.label}
              onChange={e => setFormData({ ...formData, label: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <Tag size={12} /> Classification
            </label>
            <select 
              className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-[13px] outline-none focus:border-accent transition-all"
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value as NodeType })}
            >
              {NODE_TYPES.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <FileText size={12} /> Factual Narrative
            </label>
            <button 
              className={cn(
                "text-[9px] flex items-center gap-1.5 font-bold uppercase tracking-widest transition-all",
                isResynthesizing ? "text-muted animate-pulse cursor-wait" : "text-accent hover:underline"
              )}
              onClick={handleResynthesize}
              disabled={isResynthesizing || !onResynthesize}
            >
              {isResynthesizing ? <RefreshCw size={10} className="animate-spin" /> : <Zap size={10} />}
              {isResynthesizing ? 'Re-Synthesizing...' : 'Smart Enhance'}
            </button>
          </div>
          <textarea 
            className="w-full bg-bg border border-border rounded-lg px-4 py-3 text-[13px] min-h-[120px] outline-none focus:border-accent transition-all resize-none font-serif leading-relaxed"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <Layers size={12} /> Strategic Methodology Phase
            </label>
            <select 
              className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-[13px] outline-none focus:border-accent transition-all"
              value={formData.phaseId || ''}
              onChange={e => setFormData({ ...formData, phaseId: e.target.value })}
            >
              <option value="">Unlinked (Baseline)</option>
              {PHASES.map(p => (
                <option key={p.id} value={p.id}>Phase {p.num}: {p.title}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <Calendar size={12} /> Date Anchor
            </label>
            <input 
              type="text"
              placeholder="e.g. 2024-05-20"
              className="w-full bg-bg border border-border rounded-lg px-4 py-2.5 text-[13px] outline-none focus:border-accent transition-all"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-2">
              <AlertCircle size={12} /> Integrity Status
            </label>
            <div className="flex items-center gap-4 py-2">
              <button 
                onClick={() => setFormData({ ...formData, placeholder: false })}
                className={cn(
                  "flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all",
                  !formData.placeholder ? "bg-accent border-accent text-bg" : "bg-panel border-border text-muted"
                )}
              >
                Verified
              </button>
              <button 
                onClick={() => setFormData({ ...formData, placeholder: true })}
                className={cn(
                  "flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all",
                  formData.placeholder ? "bg-[#a04040]/20 border-[#a04040] text-[#a04040]" : "bg-panel border-border text-muted"
                )}
              >
                Gap / Hunch
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-accent/[0.02] border-t border-border flex items-center justify-between">
        {onDelete && (
          <button 
            onClick={onDelete}
            className="p-3 text-[#a04040] hover:bg-[#a04040]/10 rounded-xl transition-all"
            title="Purge Record"
          >
            <Trash2 size={18} />
          </button>
        )}
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest text-muted hover:text-text transition-colors"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            className="px-8 py-2.5 bg-accent text-bg font-bold text-[11px] uppercase tracking-widest rounded-xl hover:bg-accent/90 transition-all flex items-center gap-2 shadow-lg shadow-accent/10"
          >
            <Save size={14} />
            Commit Changes
          </button>
        </div>
      </div>
    </motion.div>
  );
}
