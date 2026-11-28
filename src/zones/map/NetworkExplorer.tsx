import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Stage, Layer, Line, Rect } from 'react-konva';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { ProjectData, NodeData, EdgeData } from '../../shared/types';
import { cn } from '../../shared/lib/projectUtils';

// Modular Components
import MapLegend from './components/MapLegend';
import MapControls from './components/MapControls';
import InvestigationNode from './components/InvestigationNode';
import NetworkEdge from './components/NetworkEdge';

// Custom Hooks
import { useGraphSimulation } from './hooks/useGraphSimulation';

interface NetworkExplorerProps {
  nodes: NodeData[];
  edges: EdgeData[];
  onSelectNode: (id: string) => void;
  selectedNodeIds: Set<string>;
  simulationTrigger: number;
  onReLayout: () => void;
  hiddenNodeTypes: Set<string>;
  setHiddenNodeTypes: React.Dispatch<React.SetStateAction<Set<string>>>;
  allNodes: NodeData[];
  onOpenRegistry: () => void;
  initialEditingNodeId?: string | null;
  onClearInitialEditingNode?: () => void;
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  ui?: any;
}

export default function NetworkExplorer({ 
  nodes, 
  edges, 
  onSelectNode, 
  selectedNodeIds, 
  simulationTrigger, 
  onReLayout,
  hiddenNodeTypes,
  setHiddenNodeTypes,
  allNodes,
  onOpenRegistry,
  initialEditingNodeId,
  onClearInitialEditingNode,
  project,
  setProject,
  ui
}: NetworkExplorerProps) {
  const stageRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [zoom, setZoom] = useState(1);
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(window.innerWidth < 768);
  const [isControlsCollapsed, setIsControlsCollapsed] = useState(window.innerWidth < 768);
  const [spotlightedTypes, setSpotlightedTypes] = useState<Set<string>>(new Set());
  const [isHeatmapMode, setIsHeatmapMode] = useState(false);
  const [isStaticMode, setIsStaticMode] = useState(true);
  const [pulse, setPulse] = useState(0);
  const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1500);
  const [isTemporalEdgesDynamic, setIsTemporalEdgesDynamic] = useState(true);

  const dates = useMemo(() => {
    const d = allNodes.map(n => n.date).concat(edges.map(e => e.date)).filter(Boolean) as string[];
    return Array.from(new Set(d)).sort();
  }, [allNodes, edges]);

  const premiumConfig = useMemo(() => {
    return project.settings.premium || {
      tier: 'standard',
      licenseKey: '',
      showBorderLimit: true,
      glowEdges: false,
      customBorderColor: '#ff3333',
      customPhysicsSpeed: 1,
      defaultTimelineSpeed: 1500
    };
  }, [project.settings.premium]);

  useEffect(() => {
    if (premiumConfig.defaultTimelineSpeed) {
      setPlaybackSpeed(premiumConfig.defaultTimelineSpeed);
    }
  }, [premiumConfig.defaultTimelineSpeed]);

  // Handle temporal timeline playback autoplay loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTimelineIndex((prevIndex) => {
        if (prevIndex === null || dates.length <= 1) return prevIndex;
        if (prevIndex >= dates.length - 1) {
          setIsPlaying(false);
          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, dates.length, playbackSpeed]);

  const togglePlay = () => {
    if (dates.length <= 1) return;
    if (timelineIndex === dates.length - 1) {
      setTimelineIndex(0);
    }
    setIsPlaying(prev => !prev);
  };

  const handleRestartPlayback = () => {
    setTimelineIndex(0);
    setIsPlaying(false);
  };

  const handleExportGrab = () => {
    if (!stageRef.current) return;
    try {
      const dateStr = new Date().toISOString().split('T')[0];
      const dataUrl = stageRef.current.toDataURL({ 
        pixelRatio: 2,
        mimeType: 'image/png'
      });
      
      const link = document.createElement('a');
      link.download = `ODEN-NEXUS-REDACTED-MAP-${dateStr}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      ui?.setToast({ message: "High-resolution map dossier snapshot downloaded.", type: "success" });
    } catch (err) {
      console.error(err);
      ui?.setToast({ message: "Error generating stage snapshot content.", type: "error" });
    }
  };

  useEffect(() => {
    if (dates.length > 0 && timelineIndex === null) {
      setTimelineIndex(dates.length - 1);
    }
  }, [dates]);

  const filteredNodes = useMemo(() => {
    if (timelineIndex === null || dates.length === 0) return nodes;
    const currentDate = dates[timelineIndex];
    return nodes.filter(n => !n.date || n.date <= currentDate);
  }, [nodes, timelineIndex, dates]);

  const filteredEdges = useMemo(() => {
    if (!isTemporalEdgesDynamic) return edges;
    if (timelineIndex === null || dates.length === 0) return edges;
    const currentDate = dates[timelineIndex];
    return edges.filter(e => !e.date || e.date <= currentDate);
  }, [edges, timelineIndex, dates, isTemporalEdgesDynamic]);

  // Simulation Logic
  const { graphNodes, simulation, setGraphNodes } = useGraphSimulation(
    nodes, 
    edges, 
    dimensions, 
    simulationTrigger, 
    isStaticMode,
    premiumConfig.customPhysicsSpeed
  );

  const boundaries = useMemo(() => {
    let minNodeX = -100, minNodeY = -100, maxNodeX = 100, maxNodeY = 100;
    if (graphNodes.length > 0) {
      minNodeX = Math.min(...graphNodes.map(n => n.x));
      maxNodeX = Math.max(...graphNodes.map(n => n.x));
      minNodeY = Math.min(...graphNodes.map(n => n.y));
      maxNodeY = Math.max(...graphNodes.map(n => n.y));
    }
    
    // Max scroll zone is 320px, so that all 3 concentric rings (80, 180, 280) are comfortably visible inside.
    const margin = 320; 
    const minX = minNodeX - margin;
    const maxX = maxNodeX + margin;
    const minY = minNodeY - margin;
    const maxY = maxNodeY + margin;

    return {
      minX,
      maxX,
      minY,
      maxY,
      minNodeX,
      maxNodeX,
      minNodeY,
      maxNodeY,
      width: maxX - minX,
      height: maxY - minY
    };
  }, [graphNodes]);

  // Constrain stage coordinates so that graph elements cannot be scrolled/dragged completely out of view
  const getConstrainedPosition = (x: number, y: number, currentScale: number) => {
    // Compute viewport-aligned translation boundaries relative to safe margins
    const minStageX = dimensions.width / 2 - boundaries.maxX * currentScale;
    const maxStageX = dimensions.width / 2 - boundaries.minX * currentScale;
    const minStageY = dimensions.height / 2 - boundaries.maxY * currentScale;
    const maxStageY = dimensions.height / 2 - boundaries.minY * currentScale;

    return {
      x: Math.max(minStageX, Math.min(maxStageX, x)),
      y: Math.max(minStageY, Math.min(maxStageY, y)),
    };
  };

  useEffect(() => {
    let frame: number;
    const animate = (time: number) => {
      setPulse(Math.sin(time / 300) * 0.5 + 0.5);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ 
        width: window.innerWidth, 
        height: window.innerHeight - (window.innerWidth < 768 ? 160 : 80)
      });
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    const timer = setTimeout(fitToScreen, 800);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, []);

  const fitToScreen = () => {
    if (!stageRef.current || graphNodes.length === 0) return;
    const stage = stageRef.current;
    const padding = 50;
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    graphNodes.forEach(node => {
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x);
      maxY = Math.max(maxY, node.y);
    });

    const graphWidth = maxX - minX + padding * 2;
    const graphHeight = maxY - minY + padding * 2;
    const scale = Math.min(dimensions.width / graphWidth, dimensions.height / graphHeight, 1);

    stage.scale({ x: scale, y: scale });
    stage.position({
      x: (dimensions.width - (maxX + minX) * scale) / 2,
      y: (dimensions.height - (maxY + minY) * scale) / 2
    });
    setZoom(scale);
    stage.batchDraw();
  };

  const handleZoom = (newScale: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = stage.scaleX();
    const clampedScale = Math.max(0.15, Math.min(3.0, newScale));
    const center = { x: dimensions.width / 2, y: dimensions.height / 2 };
    const relatedPoint = {
      x: (center.x - stage.x()) / oldScale,
      y: (center.y - stage.y()) / oldScale,
    };
    stage.scale({ x: clampedScale, y: clampedScale });
    setZoom(clampedScale);
    
    const rawX = center.x - relatedPoint.x * clampedScale;
    const rawY = center.y - relatedPoint.y * clampedScale;
    const constrainedPos = getConstrainedPosition(rawX, rawY, clampedScale);
    stage.position(constrainedPos);
    stage.batchDraw();
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const speed = 0.002;
    const calculatedScale = e.evt.deltaY > 0 ? oldScale / (1 + speed * Math.abs(e.evt.deltaY)) : oldScale * (1 + speed * Math.abs(e.evt.deltaY));
    const clampedScale = Math.max(0.15, Math.min(3.0, calculatedScale));
    
    stage.scale({ x: clampedScale, y: clampedScale });
    setZoom(clampedScale);
    
    const rawX = pointer.x - mousePointTo.x * clampedScale;
    const rawY = pointer.y - mousePointTo.y * clampedScale;
    const constrainedPos = getConstrainedPosition(rawX, rawY, clampedScale);
    stage.position(constrainedPos);
    stage.batchDraw();
  };

  const handleDblClick = (e: any) => {
    if (!stageRef.current) return;
    const stage = stageRef.current;
    
    // In Konva, empty clicks return the Stage or grid lines.
    const isStageOrLayer = e.target === stage || e.target.getType() === 'Stage' || e.target.getType() === 'Layer';
    const isGridLine = e.target.name() === 'grid-line';

    if (isStageOrLayer || isGridLine) {
      fitToScreen();
    }
  };

  const displayNodes = useMemo(() => {
    return graphNodes.filter(gn => filteredNodes.some(fn => fn.id === gn.id));
  }, [graphNodes, filteredNodes]);

  const displayEdges = useMemo(() => {
    return filteredEdges.filter(e => {
      return displayNodes.some(n => n.id === e.from) && displayNodes.some(n => n.id === e.to);
    });
  }, [filteredEdges, displayNodes]);

  return (
    <div className="w-full h-full bg-bg overflow-hidden relative">
      <Stage 
        width={dimensions.width} 
        height={dimensions.height} 
        draggable
        dragBoundFunc={(pos) => {
          const currentScale = stageRef.current ? stageRef.current.scaleX() : zoom;
          return getConstrainedPosition(pos.x, pos.y, currentScale);
        }}
        ref={stageRef}
        onWheel={handleWheel}
        onDblClick={handleDblClick}
        onDblTap={handleDblClick}
        className="cursor-grab active:cursor-grabbing"
      >
        <Layer>
          {/* Grid lines */}
          {Array.from({ length: 40 }).map((_, i) => (
            <React.Fragment key={i}>
              <Line points={[(i - 20) * 100, -2000, (i - 20) * 100, 2000]} stroke="#1a1a1a" strokeWidth={1} name="grid-line" />
              <Line points={[-2000, (i - 20) * 100, 2000, (i - 20) * 100]} stroke="#1a1a1a" strokeWidth={1} name="grid-line" />
            </React.Fragment>
          ))}

          {/* Viewport Maximum Limit Bounding Border - Three nested concentric safeguards */}
          {premiumConfig.showBorderLimit && (
            <>
              {/* Box 1 (80px Offset) */}
              <Rect
                x={boundaries.minNodeX - 80}
                y={boundaries.minNodeY - 80}
                width={(boundaries.maxNodeX - boundaries.minNodeX) + 160}
                height={(boundaries.maxNodeY - boundaries.minNodeY) + 160}
                stroke={premiumConfig.customBorderColor || '#ff3333'}
                strokeWidth={1.5}
                dash={[6, 6]}
                opacity={0.3}
                cornerRadius={12}
                listening={false}
              />
              {/* Box 2 (180px Offset) */}
              <Rect
                x={boundaries.minNodeX - 180}
                y={boundaries.minNodeY - 180}
                width={(boundaries.maxNodeX - boundaries.minNodeX) + 360}
                height={(boundaries.maxNodeY - boundaries.minNodeY) + 360}
                stroke={premiumConfig.customBorderColor || '#ff3333'}
                strokeWidth={2}
                dash={[10, 8]}
                opacity={0.5}
                cornerRadius={16}
                listening={false}
              />
              {/* Box 3 (280px Offset - Near Max Scroll Zone) */}
              <Rect
                x={boundaries.minNodeX - 280}
                y={boundaries.minNodeY - 280}
                width={(boundaries.maxNodeX - boundaries.minNodeX) + 560}
                height={(boundaries.maxNodeY - boundaries.minNodeY) + 560}
                stroke={premiumConfig.customBorderColor || '#ff3333'}
                strokeWidth={2.5}
                dash={[14, 10]}
                opacity={0.7}
                cornerRadius={20}
                listening={false}
                shadowBlur={premiumConfig.tier !== 'standard' ? 15 : 0}
                shadowColor={premiumConfig.customBorderColor || '#ff3333'}
              />
            </>
          )}

          {/* Edges */}
          {displayEdges.map((edge, i) => (
            <NetworkEdge 
              key={i}
              edge={edge}
              from={graphNodes.find(n => n.id === edge.from)}
              to={graphNodes.find(n => n.id === edge.to)}
              isSelected={selectedNodeIds.has(edge.from) || selectedNodeIds.has(edge.to)}
              pulse={pulse}
            />
          ))}

          {/* Nodes */}
          {displayNodes.map(node => (
            <InvestigationNode 
              key={node.id}
              node={node}
              isSelected={selectedNodeIds.has(node.id)}
              isHeatmapMode={isHeatmapMode}
              spotlightedTypes={spotlightedTypes}
              connectionCount={displayEdges.filter(e => e.from === node.id || e.to === node.id).length}
              onSelect={onSelectNode}
              isPremium={premiumConfig.tier !== 'standard'}
              isRedactedMode={ui?.isRedactedMode}
              onDragStart={() => {
                if (simulation) simulation.alphaTarget(0.3).restart();
                node.fx = node.x;
                node.fy = node.y;
              }}
              onDragMove={(e) => {
                node.fx = e.target.x();
                node.fy = e.target.y();
              }}
              onDragEnd={() => {
                if (simulation) simulation.alphaTarget(0);
              }}
            />
          ))}
        </Layer>
      </Stage>

      <MapControls 
        isControlsCollapsed={isControlsCollapsed}
        setIsControlsCollapsed={setIsControlsCollapsed}
        onOpenRegistry={onOpenRegistry}
        isHeatmapMode={isHeatmapMode}
        setIsHeatmapMode={setIsHeatmapMode}
        isStaticMode={isStaticMode}
        setIsStaticMode={setIsStaticMode}
        onReLayout={onReLayout}
        fitToScreen={fitToScreen}
        zoom={zoom}
        handleZoom={handleZoom}
        ui={ui}
        premiumTier={premiumConfig.tier}
        onExportGrab={handleExportGrab}
      />

      <MapLegend 
        isLegendCollapsed={isLegendCollapsed}
        setIsLegendCollapsed={setIsLegendCollapsed}
        allNodes={allNodes}
        spotlightedTypes={spotlightedTypes}
        setSpotlightedTypes={setSpotlightedTypes}
        hiddenNodeTypes={hiddenNodeTypes}
        setHiddenNodeTypes={setHiddenNodeTypes}
        premiumTier={premiumConfig.tier}
      />

      {/* Temporal Playback Slider */}
      {dates.length > 1 && timelineIndex !== null && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-8 z-30 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-panel/90 border border-border p-4 backdrop-blur-md shadow-2xl rounded-2xl space-y-3">
            <div className="flex justify-between items-center">
              <div className="text-[9px] uppercase tracking-[2px] text-accent font-bold flex items-center gap-1.5">
                <span className={cn("w-1.5 h-1.5 rounded-full bg-accent", isPlaying ? "animate-ping" : "opacity-80")} />
                Temporal Playback
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTemporalEdgesDynamic(prev => !prev)}
                  className={cn(
                    "text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border transition-all",
                    isTemporalEdgesDynamic 
                      ? "bg-accent/10 border-accent/20 text-accent hover:bg-accent/20" 
                      : "bg-surface border-border text-muted hover:text-text"
                  )}
                  title="Toggle between dynamic timeline edges or static edges layout"
                >
                  Edges: {isTemporalEdgesDynamic ? 'Dynamic' : 'Static'}
                </button>
                <div className="text-[11px] font-mono font-bold text-text bg-surface/80 border border-border/40 px-2.5 py-0.5 rounded-md shadow-sm">
                  {dates[timelineIndex]}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                className="w-8 h-8 flex items-center justify-center bg-accent/15 hover:bg-accent/25 active:bg-accent/40 text-accent rounded-xl border border-accent/20 hover:border-accent/40 transition-all focus:outline-none focus:ring-1 focus:ring-accent"
                title={isPlaying ? "Pause autoplay timeline sequence" : "Play temporal timeline sequence"}
              >
                {isPlaying ? <Pause size={14} className="fill-accent text-accent" /> : <Play size={14} className="fill-accent text-accent ml-0.5" />}
              </button>
              <button
                onClick={handleRestartPlayback}
                className="w-8 h-8 flex items-center justify-center bg-surface hover:bg-surface/80 text-muted hover:text-text rounded-xl border border-border/60 hover:border-border transition-all focus:outline-none"
                title="Restart playback sequence to day zero"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => {
                  if (premiumConfig.tier === 'standard') {
                    ui?.setToast({ 
                      message: "🔒 High-frequency temporal tracking speed is locked. Activate Pro/Enterprise key in settings (try 'ODEN-PRO-2026') to unlock play rates up to 5x faster.", 
                      type: "error" 
                    });
                    return;
                  }
                  // Cycle speeds: 1500ms (1.0x) -> 1000ms (1.5x) -> 500ms (3.0x) -> 300ms (5.0x) -> 2000ms (0.7x)
                  setPlaybackSpeed(prev => {
                    const nextSpeed = prev === 1500 ? 1000 
                                    : prev === 1000 ? 500 
                                    : prev === 500 ? 300 
                                    : prev === 300 ? 2000 
                                    : 1500;
                    
                    setProject(prevProj => ({
                      ...prevProj,
                      settings: {
                        ...prevProj.settings,
                        premium: {
                          ...premiumConfig,
                          tier: premiumConfig.tier as 'standard' | 'pro' | 'enterprise',
                          defaultTimelineSpeed: nextSpeed
                        }
                      }
                    }));
                    
                    const label = nextSpeed === 1500 ? "1.0x (Normal)" 
                                : nextSpeed === 1000 ? "1.5x (Fast)" 
                                : nextSpeed === 500 ? "3.0x (Rapid)" 
                                : nextSpeed === 300 ? "5.0x (Hyper)" 
                                : "0.7x (Slow)";
                    ui?.setToast({ message: `Playback speed calibrated to ${label}`, type: "info" });
                    return nextSpeed;
                  });
                }}
                className={cn(
                  "px-2 h-8 flex items-center justify-center font-mono font-bold text-[9px] rounded-xl border transition-all text-center min-w-[40px] select-none shrink-0",
                  premiumConfig.tier !== 'standard'
                    ? "bg-surface hover:bg-accent/10 border-border/60 hover:border-accent text-accent"
                    : "bg-surface/40 border-border/30 text-muted/60 cursor-not-allowed"
                )}
                title={premiumConfig.tier !== 'standard' ? "Cycle playback velocity speed rates" : "🔒 Timeline Speed Controls Locked (Enterprise/Pro only)"}
              >
                {playbackSpeed === 1500 && "1.0x"}
                {playbackSpeed === 1000 && "1.5x"}
                {playbackSpeed === 500 && "3.0x"}
                {playbackSpeed === 300 && "5.0x"}
                {playbackSpeed === 2000 && "0.7x"}
              </button>
              <input 
                type="range" 
                min={0} 
                max={dates.length - 1} 
                value={timelineIndex ?? 0}
                onChange={(e) => {
                  setTimelineIndex(parseInt(e.target.value));
                  if (isPlaying) setIsPlaying(false);
                }}
                className="flex-1 accent-accent cursor-pointer h-1 rounded-full bg-border hover:accent-accent/80 transition-colors"
              />
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-5 left-5 text-[10px] text-muted pointer-events-none z-20 hidden md:block">
        DRAG to pan | SCROLL to zoom | CLICK to highlight | DOUBLE CLICK to recenter
      </div>
    </div>
  );
}
