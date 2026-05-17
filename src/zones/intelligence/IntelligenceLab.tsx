import React from 'react';
import SynthesisLab from './tabs/SynthesisLab';
import { ProjectData, Contradiction, Proposal, NodeData } from '../../shared/types';

interface IntelligenceLabProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onSelectNode: (id: string) => void;
  ui: any;
  initialSubTab?: 'capture' | 'synthesis' | 'strategy' | 'verification';
  onClearSubTab?: () => void;
  targetPhaseId?: string | null;
  onClearPhaseId?: () => void;
}

export default function IntelligenceLab(props: IntelligenceLabProps) {
  return <SynthesisLab {...props} />;
}
