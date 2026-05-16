import React from 'react';
import { Maximize2, Sidebar, ShieldAlert, Activity, Type, Check, Eye, EyeOff, Layers, Info, Map as MapIcon, Database, BrainCircuit, MessageSquare, Edit3, FileText, RefreshCw, Sun, Moon, Monitor, Contrast } from 'lucide-react';
import { ProjectData } from '../../../shared/types';
import { cn } from '../../../shared/lib/utils';

interface EnvironmentSettingsProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  changesCount: number;
  toggleTabVisibility: (tabId: string) => void;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
  ui: any;
}

export default function EnvironmentSettings({
  project,
  setProject,
  changesCount,
  toggleTabVisibility,
  setToast,
  ui
}: EnvironmentSettingsProps) {

  const toggleSync = () => {
    setProject({
      ...project,
      settings: {
        ...project.settings,
        layout: {
          ...project.settings.layout,
          syncSidebars: !project.settings.layout?.syncSidebars
        }
      }
    });
  };

  const updateWidth = (id: string, val: number) => {
    const sync = project.settings.layout?.syncSidebars;
    const newWidths = { ...project.settings.layout?.widths };

    if (sync) {
      Object.keys(newWidths).forEach(k => newWidths[k] = val);
    } else {
      newWidths[id] = val;
    }

    setProject({
      ...project,
      settings: {
        ...project.settings,
        layout: {
          ...project.settings.layout,
          widths: newWidths
        }
      }
    });
  };

  const handleTestView = (id: string) => {
    switch (id) {
      case 'registry':
        // Test with a generic search trigger or just show the ledger
        ui.setActiveTab('evidence');
        ui.setEvidenceSubTab('ledger');
        break;
      case 'chat':
        ui.setIsChatOpen(true);
        break;
      case 'nodePanel':
        if (project.nodes.length > 0) {
          ui.setSelectedNodeIds(new Set([project.nodes[0].id]));
        } else {
          // Open with sample ID if possible or just open empty? 
          // Prefer opening with the first real node
          setToast({ message: "No nodes available to preview.", type: 'error' });
        }
        break;
      case 'entityEditor':
        // Open with first node or NEW
        const topNodeId = project.nodes[0]?.id || 'NEW';
        ui.setEditingNodeIdFromPanel(topNodeId);
        break;
      case 'recordEditor':
        // Open with first doc or NEW
        const topDocId = project.documents[0]?.id || 'NEW';
        ui.setEditingDocIdFromPanel(topDocId);
        break;
      case 'edgeManager':
        ui.setIsEdgeManagerOpen(true);
        break;
      case 'overlay':
        ui.setIsProposalTrayOpen(true);
        break;
      default:
        break;
    }
  };

  return (
    <div className={cn("w-full h-full overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20", project.settings.display?.compactMode ? "p-4 space-y-6" : "p-8 space-y-12")}>

      {/* Layout & Dimensions */}
      <section className={cn("space-y-6", project.settings.display?.compactMode && "space-y-3")}>
        <div className="flex items-center gap-3">
          <Maximize2 size={18} className="text-accent" />
          <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Layout Synchronization & Dimensions</h3>
        </div>
        
        {/* Compact Mode */}
        <div className={cn("bg-surface border border-border rounded-3xl flex items-center justify-between group hover:border-accent/30 transition-all", project.settings.display?.compactMode ? "p-4 rounded-2xl" : "p-6")}>
          <div className="max-w-xl">
            <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Compact Mode</h4>
            <p className="text-[11px] text-muted leading-relaxed">
              Reduces global padding, margins, and font scales to maximize information density.
            </p>
          </div>
          <button
            onClick={() => setProject({
              ...project,
              settings: {
                ...project.settings,
                display: {
                  ...project.settings.display || { showLabels: true, themeVariant: 'modern' },
                  compactMode: !project.settings.display?.compactMode
                }
              }
            })}
            className={cn("w-12 h-6 rounded-full transition-colors relative flex items-center px-1 shadow-inner", project.settings.display?.compactMode ? "bg-accent" : "bg-muted/30")}
          >
            <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-md", project.settings.display?.compactMode ? "translate-x-6" : "translate-x-0")} />
          </button>
        </div>

        {/* Sync Toggle */}
        <div className={cn("bg-surface border border-border rounded-3xl flex items-center justify-between group hover:border-accent/30 transition-all", project.settings.display?.compactMode ? "p-4 rounded-2xl" : "p-6")}>
          <div className="max-w-xl">
            <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Synchronize All Sidebar Widths</h4>
            <p className="text-[11px] text-muted leading-relaxed">
              When enabled, adjusting the width of any sidebar will apply the same width to all other active sidebars.
            </p>
          </div>
          <button onClick={toggleSync} className={cn("flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-[11px] uppercase tracking-widest transition-all shadow-lg", project.settings.layout?.syncSidebars ? "bg-accent text-bg" : "bg-bg border border-border text-muted")}>
            {project.settings.layout?.syncSidebars ? 'Sync Active' : 'Independent Widths'}
          </button>
        </div>


        {/* Width Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'registry', label: 'Data Registry Table', icon: Database },
            { id: 'chat', label: 'Investigative chat (Left)', icon: MessageSquare },
            { id: 'nodePanel', label: 'Node Detail Panel (Right)', icon: Info },
            { id: 'entityEditor', label: 'Entity Editor Drawer (Right)', icon: Edit3 },
            { id: 'recordEditor', label: 'Record Editor Drawer (Right)', icon: FileText },
            { id: 'edgeManager', label: 'Edge Manager Drawer (Right)', icon: RefreshCw },
            { id: 'overlay', label: 'Strategic Proposals (Right)', icon: BrainCircuit },
          ].map(sb => (
            <div key={sb.id} className="p-5 bg-panel border border-border rounded-2xl space-y-4 group/adj hover:border-accent/30 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <sb.icon size={14} className="text-accent" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-text truncate">{sb.label}</span>
                </div>
                <button 
                  onClick={() => handleTestView(sb.id)}
                  className="px-2 py-1 bg-accent/10 border border-accent/20 rounded text-[8px] font-bold text-accent uppercase tracking-tighter hover:bg-accent hover:text-bg transition-all opacity-0 group-hover/adj:opacity-100"
                >
                  Test View
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[9px] font-mono text-muted uppercase">
                  <span>Width Scale</span>
                  <div className="flex items-center gap-1 bg-bg border border-border rounded px-2 py-1 focus-within:border-accent/50 transition-all">
                    <input 
                      type="number" 
                      value={project.settings.layout?.widths?.[sb.id] || 400} 
                      onChange={(e) => updateWidth(sb.id, parseInt(e.target.value) || 0)}
                      className="bg-transparent w-14 text-right focus:outline-none focus:text-accent font-bold text-[10px]"
                    />
                    <span className="opacity-30 text-[8px]">PX</span>
                  </div>
                </div>
                <input
                  type="range" min="250" max="1000" step="10"
                  value={project.settings.layout?.widths?.[sb.id] || 400}
                  onChange={(e) => updateWidth(sb.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-bg border border-border rounded-full appearance-none cursor-pointer accent-accent"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Navigation, Interface & Accessibility */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <Layers size={18} className="text-accent" />
          <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Navigation, Interface & Accessibility</h3>
        </div>

        {/* Visibility & Accessibility */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'guide', label: 'Quick Start', icon: Info },
              { id: 'map', label: 'Nexus Map', icon: MapIcon },
              { id: 'evidence', label: 'Evidence Workbench', icon: Database },
              { id: 'blueprint', label: 'Integrity Workbench', icon: Layers },
              { id: 'analysis', label: 'Intelligence Lab', icon: BrainCircuit },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => toggleTabVisibility(tab.id)}
                className={cn("p-4 bg-panel border border-border rounded-xl flex items-center justify-between group", project.settings.visibleTabs.includes(tab.id) ? "border-accent/50" : "opacity-60")}
              >
                <div className="flex items-center gap-3">
                  <tab.icon size={16} className={project.settings.visibleTabs.includes(tab.id) ? "text-accent" : "text-muted"} />
                  <span className="text-[11px] font-bold uppercase tracking-widest">{tab.label}</span>
                </div>
                {project.settings.visibleTabs.includes(tab.id) ? <Eye size={14} className="text-accent"/> : <EyeOff size={14} className="text-muted"/>}
              </button>
            ))}
          </div>
          
          <div className="space-y-4">
             {/* Accessibility Settings */}
            <div className="p-4 bg-surface border border-border rounded-xl flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-text">Reduced Motion</span>
              <button 
                onClick={() => setProject({ ...project, settings: { ...project.settings, accessibility: { ...project.settings.accessibility, reducedMotion: !project.settings.accessibility?.reducedMotion } } })}
                className={cn("w-10 h-5 rounded-full transition-colors relative flex items-center px-0.5", project.settings.accessibility?.reducedMotion ? "bg-accent" : "bg-muted/30")}
              >
                <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", project.settings.accessibility?.reducedMotion ? "translate-x-5" : "translate-x-0")} />
              </button>
            </div>
            
            <div className="p-4 bg-surface border border-border rounded-xl flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-text">High Contrast</span>
              <button 
                onClick={() => setProject({ ...project, settings: { ...project.settings, accessibility: { ...project.settings.accessibility, highContrast: !project.settings.accessibility?.highContrast } } })}
                className={cn("w-10 h-5 rounded-full transition-colors relative flex items-center px-0.5", project.settings.accessibility?.highContrast ? "bg-accent" : "bg-muted/30")}
              >
                <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", project.settings.accessibility?.highContrast ? "translate-x-5" : "translate-x-0")} />
              </button>
            </div>

            {/* Theme Settings */}
            <div className="p-4 bg-surface border border-border rounded-xl flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-text">Theme</span>
              <div className="flex bg-bg rounded-lg p-1">
                 {[
                   { id: 'light', icon: Sun },
                   { id: 'dark', icon: Moon },
                   { id: 'system', icon: Monitor },
                 ].map((t) => (
                   <button
                    key={t.id}
                    onClick={() => setProject({...project, settings: {...project.settings, theme: t.id as any}})}
                    className={cn("p-1.5 rounded-md transition-all", project.settings.theme === t.id ? "bg-accent text-bg" : "text-muted hover:text-text")}
                   >
                     <t.icon size={14} />
                   </button>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
