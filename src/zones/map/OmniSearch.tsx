import React, { useState, useEffect, useRef } from 'react';
import { Search, Command, FileText, Database, Shield, Zap, X, Map as MapIcon, Layers, BrainCircuit } from 'lucide-react';
import { ProjectData, NodeData } from '../../shared/types';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface OmniSearchProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  onNavigate: (tab: string, id?: string) => void;
}

export default function OmniSearch({ isOpen, onClose, project, onNavigate }: OmniSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const results = query.trim() ? [
    ...project.nodes.filter(n => 
      (n.label || "").toLowerCase().includes(query.toLowerCase()) || 
      (n.description || "").toLowerCase().includes(query.toLowerCase())
    ).map(n => ({ type: 'node', id: n.id, label: n.label || "Untitled Node", icon: MapIcon, detail: n.type })),
    
    ...project.documents.filter(d => 
      (d.title || "").toLowerCase().includes(query.toLowerCase())
    ).map(d => ({ type: 'document', id: d.id, label: d.title || "Untitled Document", icon: FileText, detail: 'Document' })),
    
    ...project.sections.filter(s => 
      (s.heading || "").toLowerCase().includes(query.toLowerCase())
    ).map(s => ({ type: 'section', id: s.id, label: s.heading || "Untitled Section", icon: Layers, detail: 'Narrative Section' })),
    
    { type: 'chat', id: 'neural-dialogue', label: 'Open Investigative Dialogue', icon: BrainCircuit, detail: 'AI Assistant' }
  ].slice(0, 8) : [];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      if (results[selectedIndex]) {
        const item = results[selectedIndex];
        if (item.type === 'node') onNavigate('map', item.id);
        if (item.type === 'document') onNavigate('evidence', item.id);
        if (item.type === 'section') onNavigate('evidence', item.id);
        if (item.type === 'chat') onNavigate('chat');
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-[15vh] px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-bg/80 backdrop-blur-md"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-2xl bg-panel border border-border shadow-2xl rounded-2xl overflow-hidden"
      >
        <div className="flex items-center px-6 py-5 border-b border-border bg-surface">
          <Search size={20} className="text-muted mr-4" />
          <input 
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none text-[16px] text-text placeholder:text-muted"
            placeholder="Search nodes, documents, or narrative sections..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="flex items-center gap-1.5 px-2 py-1 bg-bg border border-border rounded text-[10px] text-muted font-bold ml-4">
            <X size={12} className="cursor-pointer" onClick={onClose} />
            <span>ESC</span>
          </div>
        </div>

        <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
          {results.length > 0 ? (
            <div className="space-y-1">
              {results.map((res, i) => (
                <button
                  key={`${res.type}-${res.id}`}
                  onClick={() => {
                    if (res.type === 'node') onNavigate('map', res.id);
                    if (res.type === 'document') onNavigate('evidence', res.id);
                    if (res.type === 'section') onNavigate('evidence', res.id);
                    if (res.type === 'chat') onNavigate('chat');
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-xl transition-all group",
                    i === selectedIndex ? "bg-accent text-bg" : "hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center border",
                      i === selectedIndex ? "border-bg/20 bg-bg/10" : "border-border bg-bg/50 group-hover:border-accent/40"
                    )}>
                      <res.icon size={18} />
                    </div>
                    <div className="text-left">
                      <div className="text-[14px] font-bold tracking-tight">{res.label}</div>
                      <div className={cn(
                        "text-[10px] uppercase font-bold tracking-widest leading-none mt-1",
                        i === selectedIndex ? "text-bg/60" : "text-muted"
                      )}>
                        {res.detail}
                      </div>
                    </div>
                  </div>
                  {i === selectedIndex && (
                    <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-bg/20 text-[9px] font-bold uppercase tracking-widest">
                      Navigate
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : query.trim() ? (
            <div className="py-12 text-center text-muted">
              <p className="text-[13px] font-serif italic mb-2">No results found for "{query}"</p>
              <p className="text-[10px] uppercase tracking-widest font-bold opacity-40">Try searching for a core institution or gap</p>
            </div>
          ) : (
             <div className="p-4 space-y-6">
                <div>
                   <div className="text-[10px] font-bold text-muted uppercase tracking-[2px] mb-3 px-2">Navigation Shortcuts</div>
                   <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'map', label: 'Investigation Map', icon: MapIcon },
                        { id: 'evidence', label: 'Evidence Workbench', icon: Database },
                        { id: 'blueprint', label: 'Case Integrity', icon: Layers },
                        { id: 'analysis', label: 'Intelligence Lab', icon: BrainCircuit },
                        { id: 'chat', label: 'Neural Dialogue', icon: BrainCircuit }
                      ].map(tab => (
                        <button 
                          key={tab.id}
                          onClick={() => { onNavigate(tab.id); onClose(); }}
                          className="flex items-center gap-4 p-4 rounded-xl bg-surface border border-border hover:border-accent hover:shadow-lg hover:shadow-accent/5 transition-all text-left"
                        >
                           <tab.icon size={16} className="text-accent" />
                           <span className="text-[11px] font-bold uppercase tracking-widest">{tab.label}</span>
                        </button>
                      ))}
                   </div>
                </div>

                <div className="px-2 pt-2 border-t border-border/50">
                   <div className="flex items-center gap-6 text-[10px] text-muted font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-bg border border-border rounded text-[9px]">↑↓</span>
                        <span>Select</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-bg border border-border rounded text-[9px]">ENTER</span>
                        <span>Navigate</span>
                      </div>
                      <div className="flex items-center gap-1.5 ml-auto">
                        <Zap size={10} className="text-accent" />
                        <span>OMNISearch Neural Engine</span>
                      </div>
                   </div>
                </div>
             </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
