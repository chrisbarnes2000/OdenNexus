import React from 'react';
import { Radio } from 'lucide-react';
import { NodeData, ProjectData } from '../../shared/types';

interface TrustRadarViewProps {
  project: ProjectData;
  selectedEntityId: string;
  onSelectEntity: (id: string) => void;
  onSelectNodeInMap: (id: string) => void;
}

export const TrustRadarView: React.FC<TrustRadarViewProps> = ({
  project,
  selectedEntityId,
  onSelectEntity,
  onSelectNodeInMap,
}) => {
  return (
    <div className="bg-panel border border-border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center relative min-h-[480px]">
      <div className="absolute top-6 left-6 text-xs text-muted uppercase font-bold tracking-widest flex items-center gap-2">
        <Radio size={14} className="text-accent animate-pulse" />
        Concentric Trust Orbit Projection (Persistent Maister Metrics)
      </div>

      <svg viewBox="0 0 400 400" className="w-full max-w-[380px] h-auto my-4 select-none">
        <circle cx="200" cy="200" r="170" fill="none" stroke="#262626" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="200" cy="200" r="125" fill="none" stroke="#333333" strokeWidth="1" />
        <circle cx="200" cy="200" r="80" fill="none" stroke="#444444" strokeWidth="1" />
        <circle cx="200" cy="200" r="35" fill="rgba(245, 158, 11, 0.08)" stroke="#f59e0b" strokeWidth="1.5" />

        <line x1="200" y1="20" x2="200" y2="380" stroke="#1f1f1f" strokeWidth="1" />
        <line x1="20" y1="200" x2="380" y2="200" stroke="#1f1f1f" strokeWidth="1" />

        <text x="204" y="50" fill="#666666" fontSize="9" letterSpacing="1">PERIPHERY</text>
        <text x="204" y="95" fill="#888888" fontSize="9" letterSpacing="1">NETWORK</text>
        <text x="204" y="140" fill="#aaaaaa" fontSize="9" letterSpacing="1">ALLIES</text>
        <text x="204" y="185" fill="#f59e0b" fontSize="8" fontWeight="bold" letterSpacing="1">INTIMATES</text>

        <circle cx="200" cy="200" r="8" fill="#f59e0b" stroke="#0a0a0a" strokeWidth="2" />
        <circle cx="200" cy="200" r="3" fill="#ffffff" />

        {project.nodes.slice(0, 16).map((node, i) => {
          const count = Math.min(16, project.nodes.length);
          const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
          
          const metrics = node.trustMetrics || { credibility: 7, reliability: 8, intimacy: 6, selfOrientation: 3 };
          const quotient = (metrics.credibility + metrics.reliability + metrics.intimacy) / Math.max(1, metrics.selfOrientation);
          
          const baseRadius = quotient >= 6.5 ? 30 : quotient >= 4.0 ? 85 : quotient >= 2.0 ? 125 : 160;
          const radius = baseRadius + ((i % 3) * 6 - 3);

          const nx = 200 + radius * Math.cos(angle);
          const ny = 200 + radius * Math.sin(angle);
          const isSelected = node.id === selectedEntityId;

          return (
            <g
              key={node.id}
              className="cursor-pointer transition-transform hover:scale-110"
              onClick={() => onSelectEntity(node.id)}
            >
              {isSelected && (
                <line x1="200" y1="200" x2={nx} y2={ny} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
              )}
              <circle
                cx={nx}
                cy={ny}
                r={isSelected ? 10 : 7}
                fill={isSelected ? '#f59e0b' : '#222222'}
                stroke={isSelected ? '#ffffff' : '#555555'}
                strokeWidth={isSelected ? 2 : 1}
              />
              <text
                x={nx}
                y={ny + 16}
                fill={isSelected ? '#fbbf24' : '#888888'}
                fontSize="9"
                textAnchor="middle"
                fontWeight={isSelected ? 'bold' : 'normal'}
              >
                {node.label.slice(0, 12)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="text-[11px] text-muted flex items-center gap-4 text-center mt-2">
        <span>Click any radar entity to inspect or tune persistent Maister trust metrics</span>
      </div>
    </div>
  );
};
