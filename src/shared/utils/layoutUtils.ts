import { ProjectData } from '../types';

export function updateSidebarWidth(
  project: ProjectData,
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>,
  key: string,
  width: number
) {
  setProject(prev => {
    const syncSidebars = prev.settings.layout?.syncSidebars || false;
    const newWidths = { ...prev.settings.layout?.widths };

    if (syncSidebars) {
      // If sync is on, update all sidebars (or maybe separate left/right sync?)
      // Let's assume sync means they all follow the same scale if applicable, 
      // but usually sync means "Reset all to this".
      // Actually, user said "one to sync them all".
      Object.keys(newWidths).forEach(k => {
        newWidths[k] = width;
      });
    } else {
      newWidths[key] = width;
    }

    // Also update legacy fields if applicable
    const nodePanelWidth = key === 'nodePanel' ? width : prev.settings.nodePanelWidth;
    const sidebarWidth = key === 'navigation' ? width : prev.settings.sidebarWidth;

    return {
      ...prev,
      settings: {
        ...prev.settings,
        sidebarWidth,
        nodePanelWidth,
        layout: {
          ...prev.settings.layout,
          widths: newWidths
        }
      }
    };
  });
}
