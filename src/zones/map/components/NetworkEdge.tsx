import React from 'react';
import { Group, Line, Circle, Rect, Text } from 'react-konva';
import { EDGE_COLORS } from '../../../shared/constants';

interface NetworkEdgeProps {
  edge: any;
  from: any;
  to: any;
  isSelected: boolean;
  pulse: number;
}

export default function NetworkEdge({
  edge,
  from,
  to,
  isSelected,
  pulse
}: NetworkEdgeProps) {
  if (!from || !to) return null;
  
  const isContradiction = edge.type === 'conflict';
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const edgeColor = EDGE_COLORS[edge.type] || "#444";
  
  return (
    <Group>
      <Line
        points={[from.x, from.y, to.x, to.y]}
        stroke={isSelected ? "#c8923f" : edgeColor}
        strokeWidth={isSelected ? (edge.weight * 1.5) + 1 : edge.weight * 1.5}
        opacity={isContradiction ? 0.5 + (pulse * 0.2) : (isSelected ? 1 : 0.4)}
        shadowBlur={isSelected || isContradiction ? 8 : 0}
        shadowColor={isContradiction ? "#ff4444" : (isSelected ? "#c8923f" : "transparent")}
      />
      <Circle 
        x={from.x} 
        y={from.y} 
        radius={2} 
        fill={isSelected ? "#c8923f" : edgeColor} 
        opacity={isSelected ? 1 : 0.4}
      />
      <Circle 
        x={to.x} 
        y={to.y} 
        radius={2} 
        fill={isSelected ? "#c8923f" : edgeColor} 
        opacity={isSelected ? 1 : 0.4}
      />
      {isSelected && edge.label && (
        <Group x={midX} y={midY}>
          <Rect 
            fill="#1a1a1a"
            stroke="#c8923f"
            strokeWidth={0.5}
            width={edge.label.length * 6 + 10}
            height={14}
            offsetX={(edge.label.length * 6 + 10) / 2}
            offsetY={7}
            cornerRadius={2}
          />
          <Text 
            text={edge.label}
            fill="#c8923f"
            fontSize={8}
            fontFamily="JetBrains Mono"
            align="center"
            width={edge.label.length * 6 + 10}
            offsetX={(edge.label.length * 6 + 10) / 2}
            offsetY={4}
          />
        </Group>
      )}
    </Group>
  );
}
