import { useEffect, useLayoutEffect, useCallback } from 'react';
import { ProjectData } from '../types';

interface AppInitializationProps {
  project: ProjectData;
  changesCount: number;
  lastExportedCount: number;
  ui: any;
  importWorkflow: any;
}

export const useAppInitialization = ({
  project,
  changesCount,
  lastExportedCount,
  ui,
  importWorkflow
}: AppInitializationProps) => {
  // Unsaved changes notification
  useEffect(() => {
    const unsaved = changesCount - lastExportedCount;
    if (unsaved > 0 && unsaved % 10 === 0) {
      ui.setToast({ 
        message: `System Alert: ${unsaved} changes since last backup. Consider exporting your project.`, 
        type: 'success' 
      });
    }
  }, [changesCount, lastExportedCount, ui]);

  // Toast auto-clear
  useEffect(() => {
    if (ui.toast) {
      const timer = setTimeout(() => ui.setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [ui.toast, ui.setToast]);

  // Theme application - Use useLayoutEffect to prevent light-theme glitches
  useLayoutEffect(() => {
    ui.applyTheme(project.settings.theme || 'system');
  }, [project.settings.theme, ui]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        ui.setIsOmniSearchOpen((prev: boolean) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ui]);

  // Drag & Drop Handlers
  const handleImportDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    importWorkflow.setIsDraggingImport(true);
  }, [importWorkflow]);

  const handleImportDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    importWorkflow.setIsDraggingImport(true);
  }, [importWorkflow]);

  const handleImportDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    importWorkflow.setIsDraggingImport(false);
  }, [importWorkflow]);

  const handleImportDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    importWorkflow.setIsDraggingImport(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      importWorkflow.handleFileChange(e.dataTransfer.files);
    }
  }, [importWorkflow]);

  return {
    handleImportDragOver,
    handleImportDragEnter,
    handleImportDragLeave,
    handleImportDrop
  };
};
