import { useState, useEffect } from 'react';
import * as idb from 'idb-keyval';
import { ProjectData } from '../types';

import { sanitizeProject } from '../lib/projectSanitizer';

export const useProjectStorage = (initialProject: ProjectData) => {
  const [project, setProject] = useState<ProjectData>(initialProject);
  const [isLoaded, setIsLoaded] = useState(false);
  const [changesCount, setChangesCount] = useState(0);
  const [lastExportedCount, setLastExportedCount] = useState(0);

  useEffect(() => {
    async function loadProject() {
      try {
        const saved = await idb.get<ProjectData>('oden_project');
        if (saved) {
          const merged = sanitizeProject(saved);
          setProject(merged);
          const totalItems = (merged.nodes?.length || 0) + (merged.edges?.length || 0) + (merged.documents?.length || 0) + (merged.sections?.length || 0);
          setChangesCount(totalItems);
          setLastExportedCount(totalItems);
        }
      } catch (error) {
        console.error('Failed to load project from IndexedDB:', error);
      } finally {
        setIsLoaded(true);
      }
    }
    loadProject();
  }, [initialProject]);

  useEffect(() => {
    if (isLoaded) {
      idb.set('oden_project', project).catch(err => {
        console.error('Failed to save project to IndexedDB:', err);
      });

      const totalItems = project.nodes.length + project.edges.length + project.documents.length + project.sections.length;
      if (totalItems > changesCount) {
        setChangesCount(totalItems);
      }
    }
  }, [project, isLoaded, changesCount]);

  const markAsExported = () => {
    setLastExportedCount(changesCount);
  };

  return {
    project,
    setProject,
    isLoaded,
    changesCount,
    lastExportedCount,
    markAsExported
  };
};
