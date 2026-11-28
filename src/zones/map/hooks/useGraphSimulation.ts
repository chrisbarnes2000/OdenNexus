import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3-force';
import { NodeData, EdgeData } from '../../../shared/types';

interface SimulationResult {
  graphNodes: any[];
  simulation: any;
  setGraphNodes: (nodes: any[]) => void;
}

export function useGraphSimulation(
  nodes: NodeData[],
  edges: EdgeData[],
  dimensions: { width: number, height: number },
  simulationTrigger: number,
  isStaticMode: boolean,
  speedMultiplier?: number
): SimulationResult {
  const [graphNodes, setGraphNodes] = useState<any[]>([]);
  const simulationRef = useRef<any>(null);

  useEffect(() => {
    const isValid = (val: any) => typeof val === 'number' && !isNaN(val);
    
    const d3Nodes = nodes.map(n => {
      const existing = graphNodes.find(gn => gn.id === n.id);
      return {
        ...n,
        x: isValid(existing?.x) ? existing.x : (isValid(n.x) ? n.x : dimensions.width / 2 + (Math.random() - 0.5) * 100),
        y: isValid(existing?.y) ? existing.y : (isValid(n.y) ? n.y : dimensions.height / 2 + (Math.random() - 0.5) * 100),
        fx: existing?.fx,
        fy: existing?.fy
      };
    });

    const d3Edges = edges
      .filter(e => nodes.some(n => n.id === e.from) && nodes.some(n => n.id === e.to))
      .map(e => ({
        source: e.from,
        target: e.to,
        weight: e.weight
      }));

    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    const simulation = d3.forceSimulation(d3Nodes)
      .force('link', d3.forceLink(d3Edges).id((d: any) => d.id).distance(180).strength(0.5))
      .force('charge', d3.forceManyBody().strength(-800))
      .force('center', d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
      .force('collision', d3.forceCollide().radius(80))
      .force('x', d3.forceX(dimensions.width / 2).strength(0.05))
      .force('y', d3.forceY(dimensions.height / 2).strength(0.05));

    if (simulationTrigger > 0) {
      d3Nodes.forEach(n => {
        n.fx = null;
        n.fy = null;
      });
    }

    simulationRef.current = simulation;

    if (isStaticMode) {
      simulation.stop();
      const runCycles = 300 * (speedMultiplier || 1);
      for (let i = 0; i < runCycles; ++i) simulation.tick();
      setGraphNodes([...d3Nodes]);
    } else {
      simulation.on('tick', () => {
        if (speedMultiplier && speedMultiplier > 1) {
          for (let i = 1; i < speedMultiplier; i++) {
            simulation.tick();
          }
        }
        setGraphNodes([...d3Nodes]);
      });
    }

    return () => { simulation.stop(); };
  }, [nodes, edges, dimensions.width, dimensions.height, simulationTrigger, isStaticMode, speedMultiplier]);

  return {
    graphNodes,
    simulation: simulationRef.current,
    setGraphNodes
  };
}
