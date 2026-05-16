import { ProjectData, Proposal, NodeData, EdgeData } from '../../types';
import { approveProposal } from '../../services/projectActions';
import { addSystemLog } from '../../services/geminiService';
import { executeTransaction } from '../../lib/transactionUtils';
import { ProjectOperators } from '../../lib/projectOperators';

interface ProjectActionsProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
  markAsExported: () => void;
}

export function useProjectActions({
  project,
  setProject,
  setToast,
  markAsExported
}: ProjectActionsProps) {
  const handleApproveProposal = (proposal: Proposal) => {
    addSystemLog('System: Approve Proposal', 
      `User approved proposal [${proposal.id}] of type ${proposal.type}. Justification: ${proposal.justification}`,
      `Proposal integrated into project state.`
    );
    setProject(prev => executeTransaction(
      prev, 
      p => approveProposal(p, proposal),
      'manual',
      `Approved proposal: ${proposal.type} - ${proposal.justification.substring(0, 50)}`
    ));
  };

  const handleDismissProposal = (proposalId: string) => {
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        proposals: p.proposals.map(prop => prop.id === proposalId ? { ...prop, status: 'dismissed' } : prop)
      }),
      'manual',
      `Dismissed proposal [${proposalId}]`
    ));
  };

  const handleClearAllProposals = () => {
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        proposals: p.proposals.map(prop => prop.status === 'pending' ? { ...prop, status: 'dismissed' } : prop)
      }),
      'manual',
      'Cleared all pending proposals'
    ));
  };

  const handleEditProposal = (proposal: Proposal) => {
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        proposals: p.proposals.map(prop => prop.id === proposal.id ? proposal : prop)
      }),
      'manual',
      `Edited proposal [${proposal.id}]`
    ));
  };

  const handleAddNode = (node: Omit<NodeData, 'id'>) => {
    setProject(prev => executeTransaction(
      prev,
      p => ProjectOperators.upsertNode(p, node as any),
      'manual',
      `Created node: ${node.label}`
    ));
  };

  const handleAddEdge = (edge: EdgeData) => {
    setProject(prev => executeTransaction(
      prev,
      p => ProjectOperators.addEdge(p, edge),
      'manual',
      `Created relationship: ${edge.label}`
    ));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.caseName || 'oden-investigation'}.oden`;
    a.click();
    markAsExported();
    setToast({ message: 'Project snapshot exported successfully.', type: 'success' });
  };

  const handleReset = async () => {
    // Note: The actual deletion logic might still need the INITIAL_PROJECT from App.tsx
    // or we can pass it here. For now, let's just expose the logic.
  };

  return {
    handleApproveProposal,
    handleDismissProposal,
    handleClearAllProposals,
    handleEditProposal,
    handleAddNode,
    handleAddEdge,
    handleExport
  };
}
