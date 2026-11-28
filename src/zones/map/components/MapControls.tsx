import React from 'react';
import { Settings, X, Plus, AlertTriangle, Zap, Sparkles, Maximize2 } from 'lucide-react';
import { cn } from '../../../shared/lib/projectUtils';

interface MapControlsProps {
  isControlsCollapsed: boolean;
  setIsControlsCollapsed: (val: boolean) => void;
  onOpenRegistry: () => void;
  isHeatmapMode: boolean;
  setIsHeatmapMode: (val: boolean) => void;
  isStaticMode: boolean;
  setIsStaticMode: (val: boolean) => void;
  onReLayout: () => void;
  fitToScreen: () => void;
  zoom: number;
  handleZoom: (scale: number) => void;
  ui?: any;
  premiumTier?: string;
  onExportGrab?: () => void;
}

export default function MapControls({
  isControlsCollapsed,
  setIsControlsCollapsed,
  onOpenRegistry,
  isHeatmapMode,
  setIsHeatmapMode,
  isStaticMode,
  setIsStaticMode,
  onReLayout,
  fitToScreen,
  zoom,
  handleZoom,
  ui,
  premiumTier,
  onExportGrab
}: MapControlsProps) {
  return (
    <div className="absolute top-5 right-5 flex flex-col gap-2 z-30 items-end">
      <button 
        onClick={() => setIsControlsCollapsed(!isControlsCollapsed)}
        className="md:hidden bg-panel/90 border border-border p-2 rounded-full text-accent shadow-lg"
      >
        {isControlsCollapsed ? <Settings size={20} /> : <X size={20} />}
      </button>

      <div className={cn(
        "flex flex-col gap-2 transition-all duration-300",
        isControlsCollapsed ? "opacity-0 pointer-events-none translate-x-10 md:opacity-100 md:pointer-events-auto md:translate-x-0" : "opacity-100 translate-x-0"
      )}>
        <button 
          onClick={onOpenRegistry}
          className="bg-accent border border-accent/20 p-2 text-bg hover:bg-accent/80 transition-colors shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold"
        >
          <Plus size={14} />
          NODE EXPLORER
        </button>
        
        <div className="bg-panel/90 border border-border p-2 text-[9px] text-muted max-w-[150px] leading-tight mb-1 text-right hidden md:block">
          <strong className="text-accent block mb-1 uppercase tracking-tighter">Heatmap Mode</strong>
          Highlights "Gap" nodes and unverified placeholders to visualize structural silence.
        </div>
        <button 
          onClick={() => setIsHeatmapMode(!isHeatmapMode)}
          className={cn(
            "bg-panel/90 border border-border p-2 transition-all duration-300 shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold group",
            isHeatmapMode 
              ? "text-accent border-accent ring-2 ring-accent/20 bg-accent/10" 
              : "text-muted hover:text-accent hover:border-accent/40"
          )}
        >
          <AlertTriangle size={14} className={cn("transition-transform", isHeatmapMode && "scale-110")} />
          {isHeatmapMode ? "HEATMAP ACTIVE" : "HEATMAP"}
        </button>
        
        <button 
          onClick={() => setIsStaticMode(!isStaticMode)}
          className={cn(
            "bg-panel/90 border border-border p-2 transition-colors shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold",
            isStaticMode ? "text-accent border-accent" : "text-muted hover:text-accent"
          )}
          title="Disable physics animations for static updates"
        >
          <Zap size={14} />
          {isStaticMode ? "STATIC ON" : "ANIMATION"}
        </button>

        <button 
          onClick={onReLayout}
          className="bg-panel/90 border border-border p-2 text-accent hover:bg-white/5 transition-colors shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold"
        >
          <Sparkles size={14} />
          RESET LAYOUT
        </button>
        
        <div className="flex flex-col gap-1 w-[130px] sm:w-[150px]">
          <button 
            onClick={fitToScreen}
            className="w-full bg-panel/90 border border-border p-2 text-muted hover:text-accent transition-colors shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold"
            title="Fit to Screen"
          >
            <Maximize2 size={14} />
            FIT TO SCREEN
          </button>
          <div className="flex gap-1">
            <button 
              onClick={() => handleZoom(Math.min(zoom + 0.1, 2))}
              className="flex-1 bg-panel/90 border border-border p-2 text-muted hover:text-accent transition-colors shadow-lg text-[10px] font-bold"
            >
              +
            </button>
            <button 
              onClick={() => handleZoom(Math.max(zoom - 0.1, 0.1))}
              className="flex-1 bg-panel/90 border border-border p-2 text-muted hover:text-accent transition-colors shadow-lg text-[10px] font-bold"
            >
              -
            </button>
          </div>

          {/* Premium Redaction Live Compliance Unit */}
          <div className="border-t border-border/40 mt-1 pt-1 space-y-1">
            <button 
              onClick={() => {
                if (premiumTier === 'standard' || !premiumTier) {
                  ui?.setToast({ 
                    message: "🔒 Classified Redaction tools are locked. Activating requires an Enterprise or Pro key in settings (try 'ODEN-PRO-2026').", 
                    type: "error" 
                  });
                  return;
                }
                const nextVal = !ui.isRedactedMode;
                ui.setIsRedactedMode(nextVal);
                ui.setToast({ 
                  message: nextVal ? "Class-VI censorship applied. Critical intelligence elements redacted." : "Redaction filter deactivated.", 
                  type: "info" 
                });
              }}
              className={cn(
                "w-full bg-panel/90 border p-2 transition-colors shadow-lg flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold",
                ui?.isRedactedMode 
                  ? "text-red-500 border-red-500 bg-red-500/10" 
                  : "text-muted hover:text-red-400 hover:border-red-500/30"
              )}
              title="Toggle global Redaction / Censorship of sensitive entities and metrics"
            >
              <span className="text-xs shrink-0">🕵️</span>
              {ui?.isRedactedMode ? "REDACTED ON" : "REDACT VIEW"}
            </button>

            {ui?.isRedactedMode && (
              <button 
                onClick={onExportGrab}
                className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500 text-red-400 hover:text-red-300 transition-colors shadow-lg flex items-center gap-1 xl:gap-2 p-2 text-[9px] xl:text-[10px] uppercase tracking-widest font-bold"
                title="Download current map view with solid text redaction bars as PNG"
              >
                <span className="shrink-0 text-xs">📸</span>
                CAPTURE GRAB
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
