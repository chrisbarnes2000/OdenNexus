import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, X } from 'lucide-react';
import Markdown from 'react-markdown';

interface FOIADraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: string | null;
  onCopy: () => void;
}

export default function FOIADraftModal({
  isOpen,
  onClose,
  draft,
  onCopy
}: FOIADraftModalProps) {
  if (!isOpen || !draft) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="bg-panel border border-border rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh]"
        >
          <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail size={18} className="text-accent" />
              <h3 className="text-[14px] font-bold uppercase tracking-widest">FOIA Request Draft</h3>
            </div>
            <button onClick={onClose} className="text-muted hover:text-accent">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="markdown-body prose prose-invert prose-sm max-w-none">
              <Markdown>{draft}</Markdown>
            </div>
          </div>
          <div className="p-4 border-t border-border bg-surface flex gap-3">
            <button 
              className="btn flex-1 py-3 bg-accent text-bg font-bold tracking-widest text-[11px] uppercase rounded-lg hover:bg-accent/90 transition-all"
              onClick={onCopy}
            >
              COPY TO CLIPBOARD
            </button>
            <button 
              className="btn flex-1 py-3 bg-surface border border-border text-text font-bold tracking-widest text-[11px] uppercase rounded-lg hover:bg-bg transition-all"
              onClick={onClose}
            >
              CLOSE
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
