import React, { useState, useEffect } from 'react';
import { getAILogs, AILog } from '../../shared/services/geminiService';
import { 
  Terminal, 
  Save, 
  ShieldAlert,
  BrainCircuit,
  Sidebar,
  Maximize2,
  Crown
} from 'lucide-react';
import { ProjectData } from '../../shared/types';
import { useWorkflows } from '../../shared/context/WorkflowContext';

import IntelligenceSettings from './components/IntelligenceSettings';
import PersistenceSettings from './components/PersistenceSettings';
import EnvironmentSettings from './components/EnvironmentSettings';
import DiagnosticsSettings from './components/DiagnosticsSettings';
import PremiumSettings from './components/PremiumSettings';

import { keyManager } from '../../shared/services/ai/KeyManager';

interface ControlProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onReset: () => void;
  changesCount: number;
  lastExportedCount: number;
  setToast: (toast: { message: string; type: 'success' | 'error' | 'info' }) => void;
  ui: any;
}

export default function Control({ 
  project, 
  setProject, 
  onReset, 
  changesCount,
  lastExportedCount,
  setToast,
  ui
}: ControlProps) {
  const { actions: projectActions } = useWorkflows();
  const { handleExport: onExport } = projectActions;

  const [logs, setLogs] = useState<AILog[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'save' | 'diagnostics' | 'intelligence' | 'environment' | 'licensing'>('save');
  const [tempApiKey, setTempApiKey] = useState('');

  useEffect(() => {
    keyManager.getKey().then(key => setTempApiKey(key || ''));
    
    // Initial logs fetch
    setLogs(getAILogs());
    
    // Poll for logs if diagnostics enabled
    let interval: any;
    if (project.settings.diagnosticsEnabled) {
      interval = setInterval(() => {
        setLogs(getAILogs());
      }, 5000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [project.settings.diagnosticsEnabled]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const unsavedChanges = changesCount - lastExportedCount;

  const toggleTabVisibility = (tabId: string) => {
    const currentVisible = project.settings.visibleTabs || [];
    const newVisible = currentVisible.includes(tabId)
      ? currentVisible.filter(t => t !== tabId)
      : [...currentVisible, tabId];
    
    // Ensure project tab is always visible
    if (!newVisible.includes('project')) newVisible.push('project');

    setProject({
      ...project,
      settings: {
        ...project.settings,
        visibleTabs: newVisible
      }
    });
  };

  const toggleAI = () => {
    setProject({
      ...project,
      settings: {
        ...project.settings,
        isAIEnabled: !project.settings.isAIEnabled
      }
    });
    setToast({ 
      message: `AI Features ${!project.settings.isAIEnabled ? 'Enabled' : 'Disabled'}. System will ${!project.settings.isAIEnabled ? 'now' : 'no longer'} call Gemini APIs.`, 
      type: 'success' 
    });
  };

  return (
    <div className="flex flex-col w-full h-full bg-bg text-text font-mono overflow-hidden">
      {/* Tab Header */}
      <div className="flex items-center gap-6 px-8 py-6 border-b border-border bg-panel flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center text-accent shadow-[0_0_20px_rgba(var(--color-accent),0.1)]">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-[2px] uppercase">Project Control Panel</h1>
            <p className="text-[10px] text-muted font-bold uppercase tracking-widest px-1 opacity-60">Diagnostics | Backup | Security</p>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex bg-bg/50 p-1 rounded-xl border border-border">
          {[
            { id: 'save', label: 'Persistence', icon: Save },
            { id: 'intelligence', label: 'Intelligence & Economics', icon: BrainCircuit },
            { id: 'environment', label: 'Interface & Context', icon: Maximize2 },
            { id: 'licensing', label: 'Premium Suit Licensing', icon: Crown },
            { id: 'diagnostics', label: 'Diagnostics', icon: Terminal },
          ].map((sub) => (
            <button 
              key={sub.id}
              onClick={() => setActiveSubTab(sub.id as any)}
              className={`px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeSubTab === sub.id ? 'bg-accent text-bg shadow-lg' : 'text-muted hover:text-text'}`}
            >
              <sub.icon size={14} /> {sub.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        {activeSubTab === 'intelligence' && (
          <IntelligenceSettings 
            project={project}
            setProject={setProject}
            setToast={setToast}
            tempApiKey={tempApiKey}
            setTempApiKey={setTempApiKey}
            toggleAI={toggleAI}
          />
        )}

        {activeSubTab === 'save' && (
          <PersistenceSettings 
            project={project}
            setProject={setProject}
            unsavedChanges={unsavedChanges}
            onExport={onExport}
            onReset={onReset}
            setToast={setToast}
            ui={ui}
          />
        )}

        {activeSubTab === 'environment' && (
          <EnvironmentSettings 
            project={project}
            setProject={setProject}
            changesCount={changesCount}
            toggleTabVisibility={toggleTabVisibility}
            setToast={setToast}
            ui={ui}
          />
        )}

        {activeSubTab === 'licensing' && (
          <PremiumSettings 
            project={project}
            setProject={setProject}
            setToast={setToast}
          />
        )}

        {activeSubTab === 'diagnostics' && (
          <DiagnosticsSettings 
            project={project}
            setProject={setProject}
            logs={logs}
            expandedLogId={expandedLogId}
            setExpandedLogId={setExpandedLogId}
            handleCopy={handleCopy}
            copiedId={copiedId}
          />
        )}
      </div>
    </div>
  );
}
