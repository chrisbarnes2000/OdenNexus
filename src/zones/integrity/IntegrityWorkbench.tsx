import React, { useState } from 'react';
import { 
  Layers, 
  Info, 
  Fingerprint, 
  ShieldCheck, 
  Cpu, 
  List, 
  Globe,
  Shield
} from 'lucide-react';
import { ProjectData, NodeData, NodeType, SourceData, EdgeData } from '../../shared/types';
import { generateCaseNarrative, addSystemLog } from '../../shared/services/geminiService';
import { useWorkflows } from '../../shared/context/WorkflowContext';
import ZoneInfoOverlay from '../../shared/components/layout/ZoneInfoOverlay';
import { cn } from '../../shared/lib/utils';
import { runMethodologyCheck, getFailingNodesMap } from '../../shared/lib/integrityUtils';
import { COLORS, PHASES, getNodeColor } from '../../shared/constants';

// Sub-components
import SystemSchema from './tabs/SystemSchema';
import VerificationHub from './tabs/VerificationHub';

interface IntegrityWorkbenchProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
}

export default function IntegrityWorkbench({ project, setProject, onSelectNode }: IntegrityWorkbenchProps) {
  const { import: importWorkflow } = useWorkflows();
  const { handleVerifyBatch: onVerifyBatch } = importWorkflow;

  const [hasRunIntegrity, setHasRunIntegrity] = useState(false);
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
  const [localInsight, setLocalInsight] = useState<string | null>(project.aiInsight || null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const [selectedMergeSourceId, setSelectedMergeSourceId] = useState<string | null>(null);

  const normalizeUrl = (url: string | undefined) => {
    if (!url) return '';
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '').toLowerCase();
  };

  const handleMergeSources = (sourceToKeep: SourceData, sourceToDiscard: SourceData) => {
    setProject(prev => {
      // 1. Update nodes that point to either source
      const updatedNodes = prev.nodes.map(node => ({
        ...node,
        sources: node.sources.map(s => 
          (s.url && normalizeUrl(s.url) === normalizeUrl(sourceToDiscard.url || '')) ? { label: sourceToKeep.title, url: sourceToKeep.url || '' } : s
        )
      }));

      // 2. Update documents that point to the discarded source
      const updatedDocs = prev.documents.map(doc => ({
        ...doc,
        sourceId: doc.sourceId === sourceToDiscard.id ? sourceToKeep.id : doc.sourceId
      }));

      // 3. Remove the discarded source and update the kept one
      const updatedSources = prev.sources
        .filter(s => s.id !== sourceToDiscard.id)
        .map(s => {
          if (s.id === sourceToKeep.id) {
            return {
              ...s,
              notes: (s.notes || '') + (sourceToDiscard.notes ? `\n\n[Merged Notes]: ${sourceToDiscard.notes}` : ''),
              isLocked: true // Lock the canonical record
            };
          }
          return s;
        });

      return {
        ...prev,
        nodes: updatedNodes,
        documents: updatedDocs,
        sources: updatedSources
      };
    });
    
    addSystemLog('Source Unified', `Source "${sourceToDiscard.title}" merged into "${sourceToKeep.title}"`, 'Record consistency updated across investigation.');
    setSelectedMergeSourceId(null);
  };

  const toggleComplete = (id: string) => {
    setProject(prev => {
      const current = prev.completedPhases || [];
      const next = current.includes(id) 
        ? current.filter(p => p !== id) 
        : [...current, id];
      return { ...prev, completedPhases: next };
    });
  };

  const calculateBlueprintProgress = () => {
    const totalFields = PHASES.reduce((acc, phase) => acc + phase.fields.length, 0);
    const filledFields = PHASES.reduce((acc, phase) => {
      return acc + phase.fields.filter(f => !!project.blueprint[f.id]).length;
    }, 0);
    return Math.round((filledFields / totalFields) * 100);
  };

  const results = runMethodologyCheck(project);

  const handleRunAudit = () => {
    setHasRunIntegrity(true);
    addSystemLog('Diagnostic Audit Complete', 'Security and integrity checks executed across the global registry.', 'Validation complete.');
  };

  const handleGenerateInsight = async () => {
    setIsGeneratingInsight(true);
    try {
      const insight = await generateCaseNarrative(project);
      setLocalInsight(insight);
      setProject(prev => ({ ...prev, aiInsight: insight }));
    } catch (error) {
      console.error("Failed to generate insight:", error);
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-bg overflow-hidden font-sans">
      <ZoneInfoOverlay 
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        zoneTitle="Integrity Workbench"
        color="#7a9e7e"
        icon={<Layers size={40} />}
        description="The structural framework that defines the laws and norms of your investigation."
        insights={[
          { title: "Methodology Blueprint", description: "Define the legal and context frameworks. Use Phase-based sequencing to ensure your research follows institutional logic." },
          { title: "Entity Auditing", description: "The Global Registry is your source of truth. Reconcile identities, manage name variants, and audit node health." },
          { title: "Verification Audit", description: "Measure your progress against core parameters. Identify isolated nodes, missing legal anchors, and low-convergence patterns." }
        ]}
      />
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-12">
        <SystemSchema 
            project={project}
            results={results}
            hasRunIntegrity={hasRunIntegrity}
            onRunAudit={handleRunAudit}
            onResetAudit={() => { setHasRunIntegrity(false); }}
            isGeneratingInsight={isGeneratingInsight}
            localInsight={localInsight}
            onGenerateInsight={handleGenerateInsight}
            onSelectNode={onSelectNode}
            setProject={setProject}
        />
        
        <div className="pt-10 border-t border-border">
          <VerificationHub
            project={project}
            onVerify={onVerifyBatch}
            onSelectNode={onSelectNode}
          />
        </div>
      </div>
    </div>
  );
}
