import React, { useMemo } from 'react';
import { 
  GitMerge, 
  Activity, 
  Zap, 
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { ProjectData, NodeData, EdgeData } from '../../../shared/types';
import { getNodeColor } from '../../../shared/constants';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NetworkNexusProps {
  project: ProjectData;
  onSelectNode: (id: string) => void;
  className?: string;
}

export default function NetworkNexus({ project, onSelectNode, className }: NetworkNexusProps) {
  // Simple "gravitational" sorting for the list view of the graph
  const graphSnapshot = useMemo(() => {
    const nodesInfo = project.nodes.map(node => {
      const connections = project.edges.filter(e => e.from === node.id || e.to === node.id);
      const bridgeCore = connections.length > 5;
      return { 
        ...node, 
        connCount: connections.length,
        isBridge: bridgeCore
      };
    });

    return nodesInfo.sort((a, b) => b.connCount - a.connCount);
  }, [project]);

  return (
    <div className={cn("bg-panel border border-border rounded-xl overflow-hidden shadow-sm flex flex-col", className)}>
      <div className="p-4 border-b border-border bg-accent/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitMerge size={16} className="text-accent" />
          <h3 className="text-[11px] font-bold uppercase tracking-widest leading-none">Relational Network Synthesis</h3>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase font-bold text-muted">
             <Activity size={10} className="text-accent" />
             {project.edges.length} Active Nexus
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
        {graphSnapshot.map((node, i) => (
          <motion.div 
            key={node.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelectNode(node.id)}
            className={cn(
              "p-4 bg-bg/40 border border-border rounded-xl cursor-pointer transition-all group flex items-center justify-between",
              node.isBridge ? "border-accent/40 bg-accent/[0.03]" : "hover:border-accent/30"
            )}
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-1.5 h-8 rounded-full" 
                style={{ backgroundColor: getNodeColor(node.type) }}
              />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-[13px] font-bold group-hover:text-accent transition-colors">{node.label}</h4>
                  {node.isBridge && (
                    <span className="text-[8px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                      Bridge Node
                    </span>
                  )}
                  {node.placeholder && (
                     <span className="text-[8px] bg-[#a04040]/10 text-[#a04040] px-1.5 py-0.5 rounded-full font-bold uppercase">Gap</span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[9px] text-muted font-mono uppercase tracking-widest">
                  <span>{node.type}</span>
                  <span className="opacity-30">|</span>
                  <span className="flex items-center gap-1">
                    <ArrowRight size={8} /> {node.connCount} Direct Nexus
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all">
               <div className="text-[9px] font-bold text-accent uppercase tracking-[2px]">Inspect</div>
               <Maximize2 size={14} className="text-muted" />
            </div>
          </motion.div>
        ))}

        {project.nodes.length === 0 && (
          <div className="py-20 text-center">
            <GitMerge size={48} className="mx-auto text-muted mb-4 opacity-10" />
            <p className="text-muted text-[12px] font-serif italic">No network structural data found.</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-accent/5 border-t border-border flex items-center justify-between">
        <div className="text-[9px] text-muted font-serif italic max-w-[200px] leading-relaxed">
          High gravitational weight entities (Bridge Nodes) indicate potential single-point structural failures.
        </div>
        <button 
          className="text-[9px] bg-bg/50 border border-border px-3 py-1.5 rounded-lg font-bold uppercase tracking-[2px] transition-all relative group overflow-hidden opacity-60 cursor-not-allowed"
          title="Cluster optimization algorithms pending neural training"
        >
          <span className="relative z-10">Global Cluster Optimization</span>
          <div className="absolute inset-0 bg-accent/5 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
        </button>
      </div>
    </div>
  );
}
