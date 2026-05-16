import React from 'react';
import { Group, Circle, Text } from 'react-konva';
import { getNodeColor } from '../../../shared/constants';

interface InvestigationNodeProps {
  node: any;
  isSelected: boolean;
  isHeatmapMode: boolean;
  spotlightedTypes: Set<string>;
  connectionCount: number;
  onSelect: (id: string) => void;
  onDragStart: (e: any) => void;
  onDragMove: (e: any) => void;
  onDragEnd: (e: any) => void;
}

export default function InvestigationNode({
  node,
  isSelected,
  isHeatmapMode,
  spotlightedTypes,
  connectionCount,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd
}: InvestigationNodeProps) {
  const nodeColor = getNodeColor(node.type);
  const isTypeSpotlighted = spotlightedTypes.size === 0 || spotlightedTypes.has(node.type);
  const isTargetInHeatmap = isHeatmapMode && (node.placeholder || node.type === 'gap');

  return (
    <Group 
      x={node.x} 
      y={node.y}
      draggable
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onClick={() => onSelect(node.id)}
      onTap={() => onSelect(node.id)}
      className="cursor-pointer"
    >
      <Circle
        radius={(window.innerWidth < 768 ? 20 : 15) + (connectionCount * 2)}
        fill={nodeColor}
        stroke={isSelected ? '#fff' : 'transparent'}
        strokeWidth={2}
        dash={node.placeholder || node.type === 'gap' ? [5, 5] : undefined}
        shadowBlur={isSelected || isTargetInHeatmap ? 15 : 0}
        shadowColor={isTargetInHeatmap ? "#ff8800" : nodeColor}
        opacity={
          isHeatmapMode 
            ? (node.placeholder || node.type === 'gap' ? 1 : 0.15) 
            : (spotlightedTypes.size > 0 
                ? (spotlightedTypes.has(node.type) ? 1 : 0.1) 
                : (node.placeholder || node.type === 'gap' ? 0.6 : 1))
        }
      />
      {node.sectionId && (
        <Circle 
          radius={4}
          x={12}
          y={-12}
          fill="#7a9e7e"
        />
      )}
      <Text
        text={node.label}
        y={25}
        align="center"
        width={120}
        offsetX={60}
        fill={isSelected ? '#fff' : '#aaa'}
        fontSize={10}
        fontFamily="JetBrains Mono"
      />
    </Group>
  );
}
