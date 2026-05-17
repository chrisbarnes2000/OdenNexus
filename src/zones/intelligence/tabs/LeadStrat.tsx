import React, { useState } from 'react';
import { 
  Search as SearchIcon, 
  CheckCircle, 
  Sparkles, 
  Info, 
  Layers, 
  ChevronRight,
  Cpu
} from 'lucide-react';
import { ProjectData } from '../../../shared/types';
import { PHASES } from '../../../shared/constants';
import { cn } from '../../../shared/lib/utils';

interface InvestigationBlueprintProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  registrySearch: string;
  setRegistrySearch: (val: string) => void;
  targetPhaseId?: string | null;
  onClearPhaseId?: () => void;
}

export default function LeadStrat({
  project,
  setProject,
  onSelectNode,
  registrySearch,
  setRegistrySearch,
  targetPhaseId,
  onClearPhaseId
}: InvestigationBlueprintProps) {
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);

  React.useEffect(() => {
    if (targetPhaseId) {
      const index = PHASES.findIndex(p => p.id === targetPhaseId);
      if (index !== -1) {
        setActivePhaseIndex(index);
        onClearPhaseId?.();
      }
    }
  }, [targetPhaseId, onClearPhaseId]);

  const activePhase = PHASES[activePhaseIndex];

  const updateField = (id: string, value: string) => {
    setProject(prev => ({
      ...prev,
      blueprint: { ...prev.blueprint, [id]: value }
    }));
  };

  const toggleComplete = (id: string) => {
    setProject(prev => {
      const current = prev.completedPhases || [];
      const next = current.includes(id) 
        ? current.filter(p => p !== id) 
        : [...current, id];
      return { ...prev, completedPhases: next };
    });
  };

  const calculateBlueprintProgress = () => {
    const totalFields = PHASES.reduce((acc, phase) => acc + phase.fields.length, 0);
    const filledFields = PHASES.reduce((acc, phase) => {
      return acc + phase.fields.filter(f => !!project.blueprint[f.id]).length;
    }, 0);
    return Math.round((filledFields / totalFields) * 100);
  };

  const blueprintProgress = calculateBlueprintProgress();

  return (
    <div className="flex w-full h-full overflow-hidden bg-bg">
      {/* Phase Navigation Sidebar */}
      <div 
        style={{ width: project.settings?.sidebarWidth ? `${project.settings.sidebarWidth}px` : '320px' }}
        className="bg-panel border-r border-border p-8 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar"
      >
         <div className="flex flex-col gap-2">
            <div className="text-[10px] font-bold uppercase tracking-[2px] text-accent mb-4 px-2">Investigation Phases</div>
            
            <div className="relative mb-4">
              <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input 
                type="text"
                placeholder="SEARCH PHASES..."
                value={registrySearch}
                onChange={(e) => setRegistrySearch(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg pl-10 pr-4 py-2 text-[10px] font-mono tracking-widest text-text outline-none focus:border-accent"
              />
            </div>

            {PHASES.filter(p => (p.title || '').toLowerCase().includes((registrySearch || '').toLowerCase())).map((p, idx) => {
              const pIdx = PHASES.findIndex(origP => origP.id === p.id);
              const phaseFields = p.fields.map(f => f.id);
              const phaseFilled = phaseFields.filter(id => !!project.blueprint[id]).length;
              const isCompleted = (project.completedPhases || []).includes(p.id);
              const phaseProgress = isCompleted ? 100 : Math.round((phaseFilled / phaseFields.length) * 100);
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePhaseIndex(pIdx)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden group",
                    activePhaseIndex === pIdx 
                      ? "bg-accent/5 border-accent text-accent shadow-sm" 
                      : "bg-surface border-border text-muted hover:border-accent/40"
                  )}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">Phase {p.num}</span>
                    {isCompleted ? (
                       <CheckCircle size={10} className="text-accent" />
                    ) : (
                       <span className="text-[9px] font-mono font-bold">{phaseProgress}%</span>
                    )}
                  </div>
                  <div className="text-[12px] font-bold uppercase tracking-tight truncate">{p.title}</div>
                  <div className="mt-2.5 w-full h-1 bg-bg rounded-full overflow-hidden">
                     <div className="h-full bg-accent transition-all duration-500" style={{ width: `${phaseProgress}%` }} />
                  </div>
                </button>
              );
            })}
         </div>

         <div className="mt-auto pt-6 border-t border-border">
            <div className="mbox p-4 bg-accent/5 border-accent/10">
               <div className="text-[9px] uppercase tracking-widest text-accent font-bold mb-1">Structural Integrity</div>
               <div className="text-[18px] font-mono font-bold text-text mb-2">{blueprintProgress}%</div>
               <div className="w-full h-1 bg-bg rounded-full overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${blueprintProgress}%` }} />
               </div>
            </div>
         </div>
      </div>

      {/* Phase Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
         <div className="max-w-4xl mx-auto space-y-10">
            {/* Phase Header */}
            <div className="mbox p-8 bg-panel border-accent/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-accent/[0.03] rounded-full translate-x-24 -translate-y-24" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                     <div className="px-3 py-1 bg-accent text-bg rounded text-[10px] font-bold">PHASE {activePhase.num}</div>
                     <h3 className="text-2xl font-bold uppercase tracking-tight text-text">{activePhase.title}</h3>
                  </div>
                  <button 
                    onClick={() => toggleComplete(activePhase.id)}
                    className={cn(
                      "px-6 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all rounded-xl",
                      (project.completedPhases || []).includes(activePhase.id)
                        ? "bg-accent border-accent text-bg hover:bg-accent/80" 
                        : "bg-surface border-border text-muted hover:border-accent hover:text-accent"
                    )}
                  >
                    {(project.completedPhases || []).includes(activePhase.id) ? "VERIFIED SEQUENCE" : "VERIFY SEQUENCE"}
                  </button>
                </div>
                <p className="text-[16px] leading-relaxed text-text opacity-90 font-serif italic border-l-2 border-accent/30 pl-6 mb-8">
                  {activePhase.desc}
                </p>

                {/* Methodology Tip */}
                <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 text-[12px] text-accent leading-relaxed flex gap-4">
                  <Sparkles size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-widest mr-2">Neural Guidance:</span>
                    <span className="italic">
                      {activePhaseIndex === 0 && "Without a baseline, you can't prove a gap. Be specific about the 'where' and 'when'."}
                      {activePhaseIndex === 1 && "Controllers are the gatekeepers. If a record is missing, these are the people who have to explain why."}
                      {activePhaseIndex === 2 && "Think like a bureaucrat. What forms would have been filed? What logs would have been signed?"}
                      {activePhaseIndex === 3 && "The 'No Record' response is your most valuable data point. Document the denial as evidence."}
                      {activePhaseIndex === 4 && "A gap is only structural if it exists where a record is expected. Map the hole, not just the lack of info."}
                      {activePhaseIndex === 5 && "Every claim in your final report must have a 'receipt'. If it's not anchored, it's just a hunch."}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reference Parameters */}
            <div className="mbox p-8">
              <div className="text-[11px] uppercase tracking-widest text-muted font-bold flex items-center gap-2 mb-6">
                <Info size={16} />
                Methodology Reference Parameters
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activePhase.examples?.map((ex) => (
                  <div key={ex.label} className="bg-panel border border-border/60 p-6 rounded-2xl shadow-sm hover:border-accent/30 transition-colors">
                    <div className="text-[11px] text-accent font-bold uppercase tracking-widest mb-3 border-b border-border/30 pb-2">{ex.label}</div>
                    <div className="text-[14px] text-muted italic leading-relaxed">{ex.text}</div>
                  </div>
                ))}
                {(!activePhase.examples || activePhase.examples.length === 0) && (
                  <div className="col-span-full text-[12px] text-muted italic p-6 border border-dashed border-border rounded-xl text-center bg-bg/20">
                    No reference parameters defined for this methodology phase. Focus on satisfying the structural fields below.
                  </div>
                )}
              </div>
            </div>

            {/* Investigation Fields */}
            <div className="space-y-8 pt-6 border-t border-border">
              <div className="text-[11px] uppercase tracking-[3px] text-accent font-bold">Investigation Parameters</div>
              <div className="grid grid-cols-1 gap-10">
                {activePhase.fields.map(field => {
                  const linkedNodes = project.nodes.filter(n => n.sectionId === field.id);
                  return (
                    <div key={field.id} className="space-y-3 group">
                      <div className="flex justify-between items-end px-1">
                        <label className="text-[11px] uppercase tracking-widest text-muted font-bold group-focus-within:text-accent transition-colors">
                          {field.label}
                        </label>
                        {linkedNodes.length > 0 && (
                          <span className="text-[10px] text-accent font-mono uppercase tracking-tighter">
                            {linkedNodes.length} Anchored Nodes
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <textarea 
                          className="w-full min-h-[160px] bg-bg border border-border rounded-2xl p-6 text-[15px] font-serif text-text outline-none focus:border-accent transition-all resize-none shadow-inner leading-relaxed"
                          placeholder={field.placeholder}
                          value={project.blueprint[field.id] || ''}
                          onChange={e => updateField(field.id, e.target.value)}
                        />
                        {linkedNodes.length > 0 && (
                          <div className="absolute top-6 right-6 flex flex-col gap-1.5">
                            {linkedNodes.map(n => (
                              <div key={n.id} className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                            ))}
                          </div>
                        )}
                      </div>
                      {linkedNodes.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {linkedNodes.map(n => (
                            <button 
                              key={n.id}
                              onClick={() => onSelectNode(n.id)}
                              className="text-[10px] bg-accent/10 border border-accent/20 px-3 py-1.5 rounded-lg text-accent font-bold uppercase tracking-widest hover:bg-accent/20 transition-all"
                            >
                              {n.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Linked Entities */}
            <div className="mbox p-8">
              <div className="flex items-center justify-between mb-6 border-b border-border pb-3">
                <div className="text-[11px] uppercase tracking-widest text-accent font-bold flex items-center gap-2">
                  <Layers size={16} />
                  Linked Structural Entities
                </div>
                <div className="text-[10px] text-muted font-mono uppercase">Nodes tagged with {activePhase.num}</div>
              </div>
              <div className="flex flex-wrap gap-3">
                {project.nodes.filter(n => n.phaseId === activePhase.id).length > 0 ? (
                  project.nodes.filter(n => n.phaseId === activePhase.id).map(n => (
                    <button 
                      key={n.id}
                      onClick={() => onSelectNode(n.id)}
                      className="px-5 py-3 bg-panel border border-border hover:border-accent rounded-xl text-[12px] text-text font-bold uppercase tracking-tight flex items-center gap-4 transition-all hover:bg-accent/5 group"
                    >
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `var(--color-${n.type}, #666)` }} />
                      {n.label}
                      <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))
                ) : (
                  <div className="text-[12px] text-muted italic p-8 border border-dashed border-border w-full text-center rounded-2xl bg-bg/20">
                    No entities linked to this phase yet. Target entities in the workbench to anchor them to the methodology.
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-12 border-t border-border">
              <button 
                disabled={activePhaseIndex === 0}
                onClick={() => setActivePhaseIndex(prev => prev - 1)}
                className="px-8 py-3 rounded-xl border border-border text-[11px] font-bold uppercase tracking-widest text-muted hover:text-text hover:border-accent transition-all disabled:opacity-30"
              >
                Previous Sequence
              </button>
              <button 
                disabled={activePhaseIndex === PHASES.length - 1}
                onClick={() => setActivePhaseIndex(prev => prev + 1)}
                className="px-10 py-3 bg-accent text-bg text-[11px] font-bold rounded-xl shadow-lg shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest"
              >
                Next Sequence
              </button>
            </div>
         </div>
      </div>
    </div>
  );
}
