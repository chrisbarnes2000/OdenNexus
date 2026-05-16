import React from 'react';
import { 
  Search as SearchIcon, 
  Plus, 
  Link as LinkIcon, 
  GitMerge 
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectData } from '../../types';
import SystemSchema from '../../../zones/integrity/tabs/SystemSchema';
import { updateSidebarWidth } from '../../utils/layoutUtils';
import ResizeHandle from '../layout/ResizeHandle';

interface RegistrySidebarProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  registrySearch: string;
  setRegistrySearch: (val: string) => void;
  selectedMergeId: string | null;
  setSelectedMergeId: (val: string | null) => void;
  onCreateNewNode: () => void;
  onManageConnections: () => void;
}

export default function RegistrySidebar({
  project,
  registrySearch,
  setRegistrySearch,
  selectedMergeId,
  setSelectedMergeId,
  onCreateNewNode,
  onManageConnections,
  setProject
}: RegistrySidebarProps) {
  const sidebarWidth = project.settings.layout?.widths?.registry || project.settings?.sidebarWidth || 300;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'registry', width);
  };

  return (
    <div 
      style={{ width: `${sidebarWidth}px` }}
      className="bg-panel border-r border-border p-6 flex flex-col shrink-0 overflow-y-auto custom-scrollbar relative"
    >
       <ResizeHandle 
         onResize={handleResize} 
         initialWidth={sidebarWidth} 
         side="left"
         minWidth={250}
         maxWidth={600}
       />
       <div className="space-y-6 flex-1">
          <div className="sticky top-0 z-20 bg-panel pb-4 space-y-4 pt-0">
            <div className="text-[10px] font-bold uppercase tracking-[2px] text-accent px-2">Registry Navigation</div>
            
            <div className="relative">
              <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input 
                type="text"
                placeholder="FILTER NODES..."
                value={registrySearch}
                onChange={(e) => setRegistrySearch(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg pl-10 pr-4 py-2.5 text-[10px] font-mono tracking-widest text-text outline-none focus:border-accent transition-all"
              />
            </div>
          </div>

          <div className="space-y-4">
             <SystemSchema project={project} setProject={setProject} compact />
          </div>

          <div className="space-y-4 pt-4">
             <div className="text-[9px] font-bold uppercase tracking-widest text-muted border-b border-border/50 pb-2">Diagnostic Summary</div>
             <div className="grid grid-cols-2 gap-2">
                <div className="bg-surface border border-border p-3 rounded-lg text-center shadow-sm">
                   <div className="text-[12px] font-mono font-bold text-accent">
                     {project.nodes.filter(n => n.isLocked).length}
                   </div>
                   <div className="text-[8px] uppercase tracking-tighter text-muted">Master</div>
                </div>
                <div className="bg-surface border border-border p-3 rounded-lg text-center shadow-sm">
                   <div className="text-[12px] font-mono font-bold text-[#a04040]">
                     {project.nodes.filter(n => n.placeholder).length}
                   </div>
                   <div className="text-[8px] uppercase tracking-tighter text-muted">Hunches</div>
                </div>
             </div>
          </div>

          <button 
            onClick={onCreateNewNode}
            className="w-full py-3 bg-accent text-bg text-[10px] font-bold uppercase tracking-[2px] rounded-lg shadow-lg shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={14} />
            Register New Entity
          </button>

          <button 
            onClick={onManageConnections}
            className="w-full py-3 border border-border text-muted text-[10px] font-bold uppercase tracking-[1px] rounded-lg hover:border-accent hover:text-accent transition-all flex items-center justify-center gap-2"
          >
            <LinkIcon size={14} />
            Manage Connections
          </button>

          {selectedMergeId && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mbox p-4 bg-accent/10 border-accent/30"
            >
              <div className="text-[9px] font-bold uppercase tracking-widest text-accent mb-2">Merge Mode Active</div>
              <div className="text-[11px] text-text mb-3 italic">
                Select a record in the registry to merge into <strong>{project.nodes.find(n => n.id === selectedMergeId)?.label}</strong>.
              </div>
              <button 
                onClick={() => setSelectedMergeId(null)}
                className="w-full py-2 bg-accent text-bg text-[10px] font-bold uppercase rounded-lg"
              >
                Cancel Merge
              </button>
            </motion.div>
          )}
       </div>
    </div>
  );
}
