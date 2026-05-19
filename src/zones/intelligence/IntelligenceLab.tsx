import React from 'react';
import SynthesisLab from './tabs/SynthesisLab';
import { ProjectData, Contradiction, Proposal, NodeData } from '../../shared/types';

interface IntelligenceLabProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onSelectNode: (id: string) => void;
  ui: any;
  initialSubTab?: 'leads' | 'briefing' | 'nexus' | 'foia' | null;
  onClearSubTab?: () => void;
  targetPhaseId?: string | null;
  onClearPhaseId?: () => void;
}

export default function IntelligenceLab(props: IntelligenceLabProps) {
  return <SynthesisLab {...props} />;
}
