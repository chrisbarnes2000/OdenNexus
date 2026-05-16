import { ProjectData, TransactionSource, ProjectTransaction } from '../types';
import { Guardian } from './Guardian';

/**
 * Applies a state update to the project while logging it as a transaction.
 * This ensures every mutation is traceable and prepares the system for undo/redo.
 * Now reinforced with the Guardian enforcement layer for proactive integrity.
 */
export function executeTransaction(
  prev: ProjectData,
  updater: (p: ProjectData) => ProjectData,
  source: TransactionSource,
  description: string
): ProjectData {
  // Apply the functional update
  const updatedProject = updater(prev);
  
  // Guard and heal the result
  const guardedProject = Guardian.protect(updatedProject);

  // Create transaction log
  const transaction: ProjectTransaction = {
    id: crypto.randomUUID(),
    source,
    timestamp: Date.now(),
    description
  };

  // Keep history limited to last 100 transactions for performance
  const history = [transaction, ...(prev.history || [])].slice(0, 100);

  return {
    ...guardedProject,
    history
  };
}
