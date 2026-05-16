import { useMemo } from 'react';
import { ProjectData } from '../types';
import { ODENAI } from '../services/ai/ODENAI';

export function useAIServices(project: ProjectData, setProject: React.Dispatch<React.SetStateAction<ProjectData>>) {
  const ai = useMemo(() => {
    return new ODENAI(project, setProject);
  }, [project.caseName]); // Use caseName as proxy for project identity

  return ai;
}
