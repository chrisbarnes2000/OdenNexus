import { useState, useRef } from 'react';
import { ProjectData, Proposal, NodeData } from '../../types';
import { addSystemLog } from '../../services/geminiService';
import { useAIServices } from '../useAIServices';
import { executeTransaction } from '../../lib/transactionUtils';
import { useMemberGate } from '../../context/MemberGateContext';

interface AIWorkflowProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
  setActiveTab: (tab: string) => void;
}

export function useAIWorkflow({ 
  project, 
  setProject, 
  setToast, 
  setActiveTab 
}: AIWorkflowProps) {
  const [isGeneratingProposals, setIsGeneratingProposals] = useState(false);
  const [isDraftingFOIA, setIsDraftingFOIA] = useState(false);
  const [recoveryProposals, setRecoveryProposals] = useState<any[]>([]);
  const [generationTitle, setGenerationTitle] = useState('Structural Analysis');
  const generationRef = useRef<string | null>(null);

  const aiServices = useAIServices(project, setProject);
  const memberGate = useMemberGate();

  const ensureMemberVerified = (featureLabel: string): boolean => {
    if (memberGate.verified) return true;
    memberGate.openGateModal(
      `${featureLabel} requires a verified 16+ BarnesVentures Member Portable Token.`
    );
    return false;
  };

  const handleGenerateProposals = async (contextText?: string, customProject?: ProjectData, methodologyFocus?: string) => {
    if (!ensureMemberVerified('AI Structural Analysis')) return;
    setIsGeneratingProposals(true);
    let title = 'Structural Analysis';
    if ((methodologyFocus || '').toUpperCase().includes('DUPLICATION')) title = 'Duplication Profiler';
    if ((methodologyFocus || '').toUpperCase().includes('VALIDATION')) title = 'Node Validation';
    setGenerationTitle(title);
    
    const generationId = Date.now().toString();
    generationRef.current = generationId;
    
    setToast({ message: 'AI Analyst is scanning the structure... Please wait.', type: 'success' });
    
    // 3-minute timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), 180000)
    );

    try {
      const results = await Promise.race([
        aiServices.audit.generateProposals(contextText || '', methodologyFocus),
        timeoutPromise
      ]) as any[];

      // Check if cancelled
      if (generationRef.current !== generationId) return;

      const newProposals: Proposal[] = results.map((s: any) => ({
        id: crypto.randomUUID(),
        type: s.type,
        data: s.data,
        justification: s.justification,
        reasoning: s.reasoning,
        sourceSnippet: s.sourceSnippet,
        sourceDocId: s.sourceDocId,
        confidence: s.confidence,
        status: 'pending'
      }));
      
      setProject(prev => executeTransaction(
        prev,
        p => ({
          ...p,
          proposals: [...p.proposals, ...newProposals]
        }),
        'ai',
        `Generated ${newProposals.length} structural proposals: ${title}`
      ));
      
      setToast({ message: `Extracted ${newProposals.length} structural proposals for review.`, type: 'success' });
      setActiveTab('analysis');
    } catch (error) {
      if (generationRef.current !== generationId) return;
      
      console.error('Failed to generate proposals:', error);
      let errorMessage = error instanceof Error ? error.message : 'Unknown evaluation error';
      
      if (errorMessage === 'REQUEST_TIMEOUT') {
        errorMessage = 'Analysis timed out (3m limit). The project may be too complex or the network is slow.';
      }

      setToast({ message: `AI Analysis Failed: ${errorMessage}`, type: 'error' });
    } finally {
      if (generationRef.current === generationId) {
        setIsGeneratingProposals(false);
      }
    }
  };

  const handleCancelAI = () => {
    generationRef.current = null;
    setIsGeneratingProposals(false);
    setIsDraftingFOIA(false);
    setToast({ message: 'AI Analysis cancelled by user.', type: 'success' });
  };

  const handleDetectContradictions = async () => {
    if (!ensureMemberVerified('Contradiction Scan')) return;
    setIsGeneratingProposals(true);
    setGenerationTitle('Conflict Monitor Scan');
    addSystemLog('System: Action', 'User initiated Contradiction Detection scan.');
    try {
      const results = await aiServices.audit.detectContradictions();
      setProject(prev => executeTransaction(
        prev,
        p => ({ ...p, contradictions: results }),
        'ai',
        `Conflict Scan: Found ${results.length} contradictions`
      ));
      setToast({ message: `Contradiction scan complete. Found ${results.length} issues.`, type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to scan contradictions.', type: 'error' });
    } finally {
      setIsGeneratingProposals(false);
    }
  };

  const handleSynthesizeStructure = async () => {
    if (!ensureMemberVerified('Structural Synthesis')) return;
    setIsGeneratingProposals(true);
    setGenerationTitle('Structural Synthesis');
    try {
      const res = await aiServices.audit.structuralSynthesis();
      setProject(prev => executeTransaction(
        prev,
        p => ({ ...p, structuralSynthesis: res }),
        'ai',
        'Updated Structural Synthesis'
      ));
    } catch (error) {
      setToast({ message: 'Failed to synthesize structure.', type: 'error' });
    } finally {
      setIsGeneratingProposals(false);
    }
  };

  const handleRunRecoveryAudit = async (): Promise<any[]> => {
    if (!ensureMemberVerified('Recovery Nexus Scan')) return [];
    setIsGeneratingProposals(true);
    setGenerationTitle('Recovered Entity Recovery (Nexus Scan)');
    setToast({ message: 'Tracing Structural Nexus for recovered entities...', type: 'success' });
    try {
      const results = await aiServices.audit.runRecoveryAudit();
      setRecoveryProposals(results);
      setToast({ message: `Nexus Trace complete. Found ${results.length} mapping signals.`, type: 'success' });
      return results;
    } catch (error) {
      setToast({ message: 'Recovery Nexus Scan failed.', type: 'error' });
      return [];
    } finally {
      setIsGeneratingProposals(false);
    }
  };

  const handleDraftFOIA = async (nodeLabel: string, nodeType: string) => {
    if (!ensureMemberVerified('FOIA Request Drafting')) return null;
    setIsDraftingFOIA(true);
    addSystemLog('System: Action', `User requested FOIA draft for target: ${nodeLabel}`);
    try {
      const draft = await aiServices.strategy.generateFOIARequest(nodeLabel, nodeType);
      return draft;
    } catch (error) {
      setToast({ message: 'Failed to generate FOIA draft.', type: 'error' });
      return null;
    } finally {
      setIsDraftingFOIA(false);
    }
  };

  const handleResynthesizeNode = async (nodeId: string): Promise<string> => {
    if (!ensureMemberVerified('Node Resynthesis')) {
      throw new Error('16+ Member Verification required.');
    }
    const targetNode = project.nodes.find(n => n.id === nodeId);
    addSystemLog('System: Action', `User requested Resynthesis for Node: ${nodeId}`);
    try {
      const newDesc = await aiServices.audit.resynthesizeNodeDescription(nodeId);
      setProject(prev => executeTransaction(
        prev,
        p => ({
          ...p,
          nodes: p.nodes.map(n => n.id === nodeId ? { ...n, description: newDesc } : n)
        }),
        'ai',
        `Resynthesized node description: ${targetNode?.label || nodeId}`
      ));
      setToast({ message: 'Node description resynthesized based on connection network.', type: 'success' });
      return newDesc;
    } catch (error) {
      setToast({ message: 'Failed to resynthesize node description.', type: 'error' });
      throw error;
    }
  };

  return {
    isGeneratingProposals,
    isDraftingFOIA,
    generationTitle,
    recoveryProposals,
    setRecoveryProposals,
    handleGenerateProposals,
    handleCancelAI,
    handleDetectContradictions,
    handleSynthesizeStructure,
    handleRunRecoveryAudit,
    handleDraftFOIA,
    handleResynthesizeNode
  };
}
