import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Stage, Layer, Line } from 'react-konva';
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
  setProject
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

  const dates = useMemo(() => {
    const d = allNodes.map(n => n.date).concat(edges.map(e => e.date)).filter(Boolean) as string[];
    return Array.from(new Set(d)).sort();
  }, [allNodes, edges]);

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
    if (timelineIndex === null || dates.length === 0) return edges;
    const currentDate = dates[timelineIndex];
    return edges.filter(e => !e.date || e.date <= currentDate);
  }, [edges, timelineIndex, dates]);

  // Simulation Logic
  const { graphNodes, simulation, setGraphNodes } = useGraphSimulation(
    nodes, 
    edges, 
    dimensions, 
    simulationTrigger, 
    isStaticMode
  );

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
    const center = { x: dimensions.width / 2, y: dimensions.height / 2 };
    const relatedPoint = {
      x: (center.x - stage.x()) / oldScale,
      y: (center.y - stage.y()) / oldScale,
    };
    stage.scale({ x: newScale, y: newScale });
    setZoom(newScale);
    stage.position({
      x: center.x - relatedPoint.x * newScale,
      y: center.y - relatedPoint.y * newScale,
    });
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
    const newScale = e.evt.deltaY > 0 ? oldScale / (1 + speed * Math.abs(e.evt.deltaY)) : oldScale * (1 + speed * Math.abs(e.evt.deltaY));
    stage.scale({ x: newScale, y: newScale });
    setZoom(newScale);
    stage.position({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
    stage.batchDraw();
  };

  const displayNodes = useMemo(() => {
    return graphNodes.filter(gn => filteredNodes.some(fn => fn.id === gn.id));
  }, [graphNodes, filteredNodes]);

  const displayEdges = useMemo(() => {
    return filteredEdges.filter(e => {
      return graphNodes.some(n => n.id === e.from) && graphNodes.some(n => n.id === e.to);
    });
  }, [filteredEdges, graphNodes]);

  return (
    <div className="w-full h-full bg-bg overflow-hidden relative">
      <Stage 
        width={dimensions.width} 
        height={dimensions.height} 
        draggable
        ref={stageRef}
        onWheel={handleWheel}
        className="cursor-grab active:cursor-grabbing"
      >
        <Layer>
          {/* Grid lines */}
          {Array.from({ length: 40 }).map((_, i) => (
            <React.Fragment key={i}>
              <Line points={[(i - 20) * 100, -2000, (i - 20) * 100, 2000]} stroke="#1a1a1a" strokeWidth={1} />
              <Line points={[-2000, (i - 20) * 100, 2000, (i - 20) * 100]} stroke="#1a1a1a" strokeWidth={1} />
            </React.Fragment>
          ))}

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
              connectionCount={filteredEdges.filter(e => e.from === node.id || e.to === node.id).length}
              onSelect={onSelectNode}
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
      />

      <MapLegend 
        isLegendCollapsed={isLegendCollapsed}
        setIsLegendCollapsed={setIsLegendCollapsed}
        allNodes={allNodes}
        spotlightedTypes={spotlightedTypes}
        setSpotlightedTypes={setSpotlightedTypes}
        hiddenNodeTypes={hiddenNodeTypes}
        setHiddenNodeTypes={setHiddenNodeTypes}
      />

      {/* Temporal Playback Slider */}
      {dates.length > 1 && timelineIndex !== null && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-8 z-30">
          <div className="bg-panel/90 border border-border p-4 backdrop-blur-md shadow-2xl rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <div className="text-[10px] uppercase tracking-[2px] text-accent font-bold">Temporal</div>
              <div className="text-[12px] font-mono text-text">{dates[timelineIndex]}</div>
            </div>
            <input 
              type="range" 
              min={0} 
              max={dates.length - 1} 
              value={timelineIndex ?? 0}
              onChange={(e) => setTimelineIndex(parseInt(e.target.value))}
              className="w-full accent-accent cursor-pointer"
            />
          </div>
        </div>
      )}

      <div className="absolute bottom-5 left-5 text-[10px] text-muted pointer-events-none z-20 hidden md:block">
        DRAG to pan | SCROLL to zoom | CLICK to highlight | DOUBLE CLICK to recenter
      </div>
    </div>
  );
}
