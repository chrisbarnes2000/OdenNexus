import React from 'react';
import { ProjectData } from '../../types';
import { calculateBlueprintProgress } from '../../lib/projectUtils';
import { Crown } from 'lucide-react';

interface HeaderProps {
  project: ProjectData;
  setProject: (update: (prev: ProjectData) => ProjectData) => void;
}

export const Header: React.FC<HeaderProps> = ({ project, setProject }) => {
  const blueprintProgress = calculateBlueprintProgress(project);
  const premiumTier = project.settings.premium?.tier;

  return (
    <header className="flex flex-col sm:flex-row items-center px-4 sm:px-5 py-2 sm:py-2.5 border-b border-border bg-panel flex-shrink-0 gap-2 sm:gap-0">
      {/* Left: Logo */}
      <div className="flex-1 w-full sm:w-auto flex justify-between sm:justify-start items-center min-w-0">
        <div className="font-bold text-[16px] sm:text-[22px] tracking-[2px] sm:tracking-[8px] text-accent whitespace-nowrap overflow-hidden flex items-center gap-2">
          <span>ODEN NEXUS</span>
          {premiumTier && premiumTier !== 'standard' && (
            <div 
              className={`p-1 rounded-lg border flex items-center justify-center animate-pulse ${
                premiumTier === 'enterprise' 
                  ? 'bg-[#5a5a8f]/10 border-[#5a5a8f]/30 text-[#5a5a8f]' 
                  : 'bg-accent/10 border-accent/30 text-accent'
              }`}
              title={`${premiumTier === 'enterprise' ? 'Enterprise' : 'Pro'} Verified Environment`}
            >
              <Crown size={12} className="relative -top-0.5" />
            </div>
          )}
          <span className="hidden md:inline-block text-muted text-[9px] lg:text-[11px] tracking-[1px] lg:tracking-[2px] font-normal opacity-60">
            OBSERVATIONAL DIAGNOSTIC ENTRY NETWORK
          </span>
        </div>
        
        {/* Mobile Stats & Progress */}
        <div className="sm:hidden flex items-center gap-3">
          <div className="flex flex-col items-end">
             <div className="text-[8px] text-muted font-bold uppercase">Progress</div>
             <div className="text-[10px] text-accent font-bold">
               {blueprintProgress}%
             </div>
          </div>
          <div className="text-accent text-[10px] font-bold border-l border-border pl-3">
            {project.nodes.length}N
          </div>
        </div>
      </div>

      {/* Center: Case Input */}
      <div className="flex-2 flex items-center gap-2 w-full max-w-4xl mx-0 sm:mx-4 min-w-0">
        <label className="text-muted text-[9px] tracking-[1px] whitespace-nowrap uppercase font-bold opacity-30 hidden md:block">Case:</label>
        <input 
          className="flex-1 bg-surface/5 border-b border-border/30 text-text font-serif italic text-[14px] sm:text-[20px] px-2 sm:px-4 py-1 sm:py-1.5 outline-none focus:border-accent/40 focus:bg-accent/[0.01] transition-all placeholder:text-[9px] placeholder:font-mono placeholder:tracking-widest text-center truncate"
          placeholder="DEFINE CASE NARRATIVE..."
          value={project.caseName || ''}
          onChange={e => setProject(prev => ({ ...prev, caseName: e.target.value }))}
        />
      </div>

      {/* Right: Stats & Progress */}
      <div className="flex-1 hidden sm:flex items-center justify-end gap-3 lg:gap-5">
        <div className="text-muted text-[10px] lg:text-[11px] tracking-[0.5px] lg:tracking-[1px] whitespace-nowrap hidden xl:block">
          NODES <span className="text-accent">{project.nodes.length}</span> &nbsp;
          EDGES <span className="text-accent">{project.edges.length}</span> &nbsp;
          DOCS <span className="text-accent">{project.documents.length}</span>
        </div>
        
        {/* Blueprint Progress Mini-Bar */}
        <div className="flex items-center gap-2 lg:gap-3 pl-3 lg:pl-5 border-l border-border h-8 lg:h-10">
          <div className="text-right">
            <div className="text-[8px] lg:text-[9px] text-muted uppercase font-bold leading-none mb-1">Blueprint</div>
            <div className="text-[10px] lg:text-[12px] font-mono text-accent leading-none">
              {blueprintProgress}%
            </div>
          </div>
          <div className="w-12 lg:w-20 h-1 sm:h-1.5 bg-surface border border-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-500" 
              style={{ width: `${Math.min(100, blueprintProgress)}%` }} 
            />
          </div>
        </div>
      </div>
    </header>
  );
};
