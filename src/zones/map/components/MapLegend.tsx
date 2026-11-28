import React from 'react';
import { Layers, X, Eye, EyeOff } from 'lucide-react';
import { NodeData } from '../../../shared/types';
import { getNodeColor, TYPE_ICONS } from '../../../shared/constants';
import { cn } from '../../../shared/lib/projectUtils';

interface MapLegendProps {
  isLegendCollapsed: boolean;
  setIsLegendCollapsed: (val: boolean) => void;
  allNodes: NodeData[];
  spotlightedTypes: Set<string>;
  setSpotlightedTypes: React.Dispatch<React.SetStateAction<Set<string>>>;
  hiddenNodeTypes: Set<string>;
  setHiddenNodeTypes: React.Dispatch<React.SetStateAction<Set<string>>>;
  premiumTier?: string;
}

export default function MapLegend({
  isLegendCollapsed,
  setIsLegendCollapsed,
  allNodes,
  spotlightedTypes,
  setSpotlightedTypes,
  hiddenNodeTypes,
  setHiddenNodeTypes,
  premiumTier
}: MapLegendProps) {
  const isPremium = premiumTier && premiumTier !== 'standard';

  return (
    <div className={cn(
      "absolute top-5 left-5 bg-panel/95 border border-border backdrop-blur-md z-30 pointer-events-auto transition-all duration-300 shadow-2xl overflow-hidden flex flex-col",
      isLegendCollapsed ? "w-10 h-10 rounded-full items-center justify-center p-0" : "w-80 md:w-96 max-h-[90%] p-5"
    )}>
      {isLegendCollapsed ? (
        <button 
          onClick={() => setIsLegendCollapsed(false)}
          className="w-full h-full flex items-center justify-center text-accent hover:bg-white/5 transition-colors"
        >
          <Layers size={18} />
        </button>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3 border-b border-border pb-1 shrink-0">
            <div className="flex items-center gap-1.5">
              <Layers size={10} className="text-accent" />
              <div className="text-[10px] tracking-[2px] text-muted uppercase font-bold">Layers</div>
            </div>
            <button 
              onClick={() => setIsLegendCollapsed(true)}
              className="text-muted hover:text-accent p-1"
            >
              <X size={12} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
            <p className="text-[9px] text-muted mb-3 leading-tight italic">
              Select one or more types to spotlight. Click again to undo.
            </p>

            <div className="space-y-4">
              <LegendSection 
                title="Investigation Core" 
                types={['case', 'event', 'gap', 'suspect']} 
                allNodes={allNodes}
                spotlightedTypes={spotlightedTypes}
                setSpotlightedTypes={setSpotlightedTypes}
                hiddenNodeTypes={hiddenNodeTypes}
                setHiddenNodeTypes={setHiddenNodeTypes}
                isPremium={isPremium}
              />
              <LegendSection 
                title="Entities" 
                types={['actor', 'institution', 'location', 'document', 'media', 'financial', 'witness', 'law', 'science', 'family', 'network', 'period', 'victim', 'rumor', 'pattern', 'concept', 'object', 'relation']} 
                allNodes={allNodes}
                spotlightedTypes={spotlightedTypes}
                setSpotlightedTypes={setSpotlightedTypes}
                hiddenNodeTypes={hiddenNodeTypes}
                setHiddenNodeTypes={setHiddenNodeTypes}
                isPremium={isPremium}
              />
            </div>

            {!isPremium && (
              <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-xl space-y-1.5">
                <div className="text-[9px] font-bold text-accent uppercase tracking-wider flex items-center gap-1">
                  👑 Emojis Locked (Standard Edition)
                </div>
                <p className="text-[8.5px] text-muted leading-tight">
                  Investigative nodes utilize monochrome glyph markers. Unlock Pro or Enterprise tiers in Settings to verify and display full emoji layers.
                </p>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-border/30">
              <button 
                onClick={() => setSpotlightedTypes(new Set())}
                className="text-[9px] text-accent hover:underline uppercase tracking-widest font-bold"
              >
                Clear Spotlight
              </button>
            </div>

            <div className="mt-6 pt-4 border-t border-border/30">
              <div className="text-[8px] text-muted uppercase tracking-widest mb-2 opacity-50">Visual Language</div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-3 h-3 rounded-full bg-accent flex-shrink-0 mt-0.5" />
                  <div className="text-[10px] text-muted leading-tight">
                    <span className="text-text font-bold block mb-0.5">Node Color</span>
                    Represents the entity type.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-dashed border-accent flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(var(--color-accent),0.2)]" />
                  <div className="text-[10px] text-muted leading-tight">
                    <span className="text-text font-bold block mb-0.5">Hunch / Gap</span>
                    Indicates unverified entities or structural silence.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function LegendSection({ title, types, allNodes, spotlightedTypes, setSpotlightedTypes, hiddenNodeTypes, setHiddenNodeTypes, isPremium }: any) {
  const availableTypes = types.filter((t: string) => allNodes.some((n: any) => n.type === t));
  if (availableTypes.length === 0) return null;

  return (
    <div>
      <div className="text-[8px] text-muted/50 uppercase tracking-widest mb-2 font-bold">{title}</div>
      <div className="grid grid-cols-2 gap-1.5">
        {availableTypes.map((type: string) => (
          <div key={type} className="flex items-center gap-1">
            <button
              onClick={() => {
                setSpotlightedTypes((prev: Set<string>) => {
                  const next = new Set(prev);
                  if (next.has(type)) next.delete(type);
                  else next.add(type);
                  return next;
                });
              }}
              className={cn(
                "flex-1 flex items-center gap-2 p-1.5 rounded-lg border transition-all text-left",
                spotlightedTypes.has(type) 
                  ? "bg-accent/10 border-accent shadow-[0_0_10px_rgba(var(--color-accent),0.1)]" 
                  : "bg-bg/50 border-border hover:border-muted",
                hiddenNodeTypes.has(type) && "opacity-30 grayscale"
              )}
            >
              <div 
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" 
                style={{ backgroundColor: getNodeColor(type) }} 
              />
              <span className="text-xs shrink-0 select-none">{isPremium ? (TYPE_ICONS[type.toLowerCase()] || '•') : '•'}</span>
              <span className="text-[9px] uppercase tracking-wide font-bold truncate text-muted group-hover:text-text">
                {type}
              </span>
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setHiddenNodeTypes((prev: Set<string>) => {
                  const next = new Set(prev);
                  if (next.has(type)) next.delete(type);
                  else next.add(type);
                  return next;
                });
              }}
              className={cn(
                "p-1 rounded hover:bg-white/5 transition-colors",
                hiddenNodeTypes.has(type) ? "text-muted" : "text-accent"
              )}
              title={hiddenNodeTypes.has(type) ? "Show Layer" : "Hide Layer"}
            >
              {hiddenNodeTypes.has(type) ? <EyeOff size={10} /> : <Eye size={10} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
