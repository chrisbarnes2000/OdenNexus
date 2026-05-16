import React, { createContext, useContext, ReactNode } from 'react';
import { useAIWorkflow } from '../hooks/workflows/useAIWorkflow';
import { useImportWorkflow } from '../hooks/workflows/useImportWorkflow';
import { useProjectActions } from '../hooks/workflows/useProjectActions';

interface WorkflowContextType {
  ai: ReturnType<typeof useAIWorkflow>;
  import: ReturnType<typeof useImportWorkflow>;
  actions: ReturnType<typeof useProjectActions>;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

export const WorkflowProvider: React.FC<{ 
  children: ReactNode;
  workflows: WorkflowContextType;
}> = ({ children, workflows }) => {
  return (
    <WorkflowContext.Provider value={workflows}>
      {children}
    </WorkflowContext.Provider>
  );
};

export const useWorkflows = () => {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflows must be used within a WorkflowProvider');
  }
  return context;
};
