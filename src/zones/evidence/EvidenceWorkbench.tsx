import React, { useState } from 'react';
import { 
  FileText, 
  BookOpen, 
  Mail, 
  Plus, 
  X, 
  Search, 
  ChevronRight,
  Database,
  Link as LinkIcon,
  Archive,
  Terminal,
  Clock,
  Send,
  MessageSquare,
  Sparkles,
  Info,
  Shield
} from 'lucide-react';
import { ProjectData, ContextSection, DocumentData, SourceData } from '../../shared/types';
import { useWorkflows } from '../../shared/context/WorkflowContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import NarrativeContext from './tabs/NarrativeContext';
import DataLibrary from './tabs/DataLibrary';
import EntityLedger from './tabs/EntityLedger';
import InformationCapture from './tabs/InformationCapture';

import ZoneInfoOverlay from '../../shared/components/layout/ZoneInfoOverlay';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface EvidenceWorkbenchProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  ui: any;
  onSwitchToMap: () => void;
  onSwitchToNexus: () => void;
  initialSubTab?: 'context' | 'docs' | 'sources' | 'ledger' | 'capture' | 'verification';
  initialSectionId?: string | null;
  initialEditingDocId?: string | null;
  onClearEditingDoc?: () => void;
  onClearSection?: () => void;
  onClearSubTab?: () => void;
}

export default function EvidenceWorkbench({ 
  project, 
  setProject, 
  onSelectNode, 
  ui,
  onSwitchToMap,
  onSwitchToNexus,
  initialSubTab,
  initialSectionId,
  initialEditingDocId,
  onClearEditingDoc,
  onClearSection,
  onClearSubTab
}: EvidenceWorkbenchProps) {
  const { import: importWorkflow } = useWorkflows();
  const {
    importText,
    setImportText,
    importFile,
    setImportFile,
    isImporting,
    handleSmartImport: onRunImport,
    handleBulkImport: onBulkImport
  } = importWorkflow;

  const [activeSubTab, setActiveSubTab] = useState<'context' | 'docs' | 'ledger' | 'capture'>(
    initialSubTab as any || (initialSectionId ? 'context' : (initialEditingDocId ? 'docs' : 'capture'))
  );
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  React.useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab as any);
      if (onClearSubTab) onClearSubTab();
    } else if (initialSectionId) {
      setActiveSubTab('context');
    } else if (initialEditingDocId) {
      setActiveSubTab('docs');
    }
  }, [initialSectionId, initialEditingDocId, initialSubTab, onClearSubTab]);

  const subTabs = [
    { id: 'docs', label: 'Data Library', icon: Database, description: 'Unified list of Records (PDF, TXT, IMG)', ai: false },
    { id: 'ledger', label: 'Entity Ledger', icon: Terminal, description: 'Verified Actor & Entity List', ai: false },
    { id: 'capture', label: 'Information Capture', icon: Plus, description: 'AI Extraction & Manual Ingestion', ai: true },
    { id: 'context', label: 'Narrative Context', icon: BookOpen, description: 'Investigation Log & Case Knowledge', ai: false },
  ] as const;

  const visibleSubTabs = subTabs;

  return (
    <div className="flex flex-col h-full bg-bg">
      <ZoneInfoOverlay 
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        zoneTitle="Evidence Workbench"
        color="#5a8fc4"
        icon={<Database size={40} />}
        description="The entry point for all archival data and raw intelligence."
        insights={[
          { title: "Record Centralization", description: "Upload PDFs, text files, or emails to create a permanent repository. Every claim in ODEN starts here." },
          { title: "Smart Capture", description: "Use the AI Extraction engine to batch-detect actors, institutions, and events from unstructured text without manual entry." },
          { title: "Traceable Fragments", description: "Highlight specific strings within documents to create 'Evidence Snippets' that anchor nodes to physical records." }
        ]}
      />
      <div className="flex-shrink-0 bg-panel border-b border-border px-6 pt-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#5a8fc4]/10 rounded-2xl flex items-center justify-center text-[#5a8fc4] shadow-inner border border-[#5a8fc4]/20">
              <Database size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight uppercase leading-none">Evidence Workbench</h1>
              <p className="text-[11px] text-muted font-serif italic uppercase tracking-[2px] mt-1 opacity-60">Unified Case Knowledge & Documentation Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsInfoOpen(true)}
              className="p-2.5 text-muted hover:text-[#5a8fc4] hover:bg-[#5a8fc4]/10 rounded-xl transition-all"
              title="Zone Insights"
            >
              <Info size={20} />
            </button>
            <button 
              onClick={onSwitchToNexus}
              className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30 rounded-lg text-accent hover:bg-accent/20 transition-all group"
            >
              <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent">Node Nexus</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-[1px]">
          {visibleSubTabs.map((tab) => (
            <button
              key={tab.id}
              id={`evidence-subnav-${tab.id}`}
              onClick={() => {
                setActiveSubTab(tab.id as any);
                if (tab.id !== 'context' && onClearSection) onClearSection();
                if (tab.id !== 'docs' && onClearEditingDoc) onClearEditingDoc();
              }}
              className={cn(
                "flex items-center gap-3 px-6 py-4 rounded-t-2xl transition-all relative border border-b-bg",
                activeSubTab === tab.id 
                  ? "bg-bg border-border text-accent z-10 font-bold" 
                  : "bg-transparent border-transparent text-muted hover:text-text"
              )}
            >
              <tab.icon size={18} className={cn("transition-colors", activeSubTab === tab.id ? "text-accent" : "text-muted")} />
              <div className="text-left">
                <div className="text-[12px] uppercase tracking-widest leading-none">{tab.label}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Unified Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {activeSubTab === 'docs' && (
          <DataLibrary 
            project={project} 
            setProject={setProject} 
            onSelectNode={onSelectNode}
            ui={ui}
            initialEditingDocId={initialEditingDocId}
            onClearEditing={onClearEditingDoc}
          />
        )}
        {activeSubTab === 'ledger' && (
          <EntityLedger 
            project={project} 
            setProject={setProject} 
            onSelectNode={onSelectNode}
            ui={ui}
          />
        )}
        {activeSubTab === 'capture' && (
          <InformationCapture
            project={project}
            setProject={setProject}
            importText={importText}
            setImportText={setImportText}
            importFile={importFile}
            setImportFile={setImportFile}
            isImporting={isImporting}
            onRunImport={onRunImport}
            onBulkImport={onBulkImport}
            onSwitchToIntegrity={() => {
              ui.setActiveTab('blueprint');
              ui.setIntegritySubTab('remedy');
            }}
          />
        )}
        {activeSubTab === 'context' && (
          <NarrativeContext 
            project={project} 
            setProject={setProject} 
            onSelectNode={onSelectNode}
            onSwitchToMap={onSwitchToMap}
            initialSectionId={initialSectionId}
          />
        )}
      </div>
    </div>
  );
}
