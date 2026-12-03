export type NodeType = 
  | 'case' | 'actor' | 'institution' | 'gap' | 'location' | 'event' | 'media' 
  | 'document' | 'concept' | 'object' | 'relation' | 'financial' 
  | 'witness' | 'suspect' | 'law' | 'science' | 'family' | 'defendant'
  | 'prosecution' | 'defense' | 'judge' | 'authority'
  | 'network' | 'period' | 'victim' | 'rumor' | 'pattern';

export interface NodeSource {
  label: string;
  url?: string;
}

export interface NodeData {
  id: string;
  label: string;
  type: NodeType;
  description: string;
  tags: string[];
  sources: NodeSource[];
  sectionId?: string;
  placeholder?: boolean;
  sentiment?: string;
  eventType?: string;
  date?: string; // For temporal playback
  phaseId?: string; // Linked to Blueprint phase
  confidence?: 'high' | 'medium' | 'low';
  isLocked?: boolean;
  isMaster?: boolean;
  aliases?: string[]; // Internal name variants for the same entity
  trustMetrics?: {
    credibility: number;
    reliability: number;
    intimacy: number;
    selfOrientation: number;
    updatedAt: string;
  };
  x: number;
  y: number;
  fx?: number | null;
  fy?: number | null;
}

export interface EdgeData {
  from: string;
  to: string;
  type: string;
  label: string;
  weight: number;
  date?: string; // For temporal playback
  confidence?: 'high' | 'medium' | 'low';
  isLocked?: boolean;
  cohesionType?: 'identity' | 'relational' | 'temporal'; 
}

export interface ContextSection {
  id: string;
  category: string;
  heading: string;
  body: string;
  linkedNodeIds: string[];
  status?: 'draft' | 'verified' | 'final';
  isLocked?: boolean;
}

export interface DocumentData {
  id: string;
  title: string;
  category: string;
  status: 'received' | 'requested' | 'pending' | 'denied';
  institution?: string;
  date?: string;
  url?: string;
  description: string;
  originalContent?: string;
  transcript?: string;
  summary?: string;
  nodeIds: string[];
  imageData?: string;
  blob?: Blob | File; // Persistent binary data
  fileName?: string;
  mimeType?: string;
  boxFolder?: string;
  pageCount?: number;
  language?: string;
  sensitivity?: string;
  size?: number;
  isLocked?: boolean;
  sourceId?: string;
}

export interface PendingImport {
  id: string;
  sourceDocId?: string;
  title: string;
  result: SmartImportResult;
  text: string;
  file?: { name: string, mimeType: string, data: string, blob?: Blob | File, size?: number };
  options: { targetType: 'doc' | 'source' };
  status: 'pending' | 'applied' | 'dismissed';
}

export interface SourceData {
  id: string;
  title: string;
  institution: string;
  date: string;
  rg: string;
  url: string;
  notes: string;
  type: 'url' | 'email' | 'document' | 'other';
  sender?: string;
  recipient?: string;
  subject?: string;
  status?: 'draft' | 'sent' | 'replied' | 'closed';
  linkedNodeId?: string; // Link to a Gap or Institution
  provenance?: string;
  reliability?: 1 | 2 | 3 | 4 | 5;
  language?: string;
  accessMethod?: string;
  size?: number;
  isLocked?: boolean;
  snippet?: string;
  category?: string;
}

export interface Proposal {
  id: string;
  type: 'create_node' | 'create_edge' | 'merge_nodes' | 'attach_evidence' | 'promote_placeholder' | 'update_node' | 'create_context';
  data: any; // Specific to the proposal type
  justification: string;
  reasoning?: string; // Detailed methodology reasoning
  sourceSnippet?: string;
  sourceDocId?: string;
  status: 'pending' | 'approved' | 'dismissed';
  confidence?: 'high' | 'medium' | 'low';
}

export interface Contradiction {
  id: string;
  type: 'date' | 'role' | 'fact' | 'identity';
  description: string;
  severity: 'high' | 'medium' | 'low' | 'critical';
  involvedEntityIds: string[];
  involvedDocIds: string[];
  involvedSourceIds: string[];
  propositionA?: string;
  propositionB?: string;
  evidenceGaps?: string[];
  justification: string;
}

export type TransactionSource = 'manual' | 'ai' | 'import' | 'system';

export interface ProjectTransaction {
  id: string;
  source: TransactionSource;
  timestamp: number;
  description: string;
}

export interface ProjectData {
  caseName: string;
  nodes: NodeData[];
  edges: EdgeData[];
  sections: ContextSection[];
  documents: DocumentData[];
  sources: SourceData[];
  blueprint: Record<string, string>;
  completedPhases: string[];
  aiInsight?: string;
  hasRunDiagnostic?: boolean;
  proposals: Proposal[];
  briefing?: string;
  briefingHistory?: { id: string; timestamp: number; content: string }[];
  contradictions?: Contradiction[];
  pendingImports?: PendingImport[];
  nameVariants?: Record<string, string>; // Maps variant labels to canonical labels
  history?: ProjectTransaction[];
  structuralSynthesis?: {
    overview: string;
    themes: {
      title: string;
      description: string;
      relevance: string;
      centerOfGravity?: string;
      nodeLabels: string[];
    }[];
    structuralSilence?: string;
    powerDynamics?: string;
  };
  preferences?: {
    jumpToMapOnSelect?: boolean;
  };
  settings: {
    isAIEnabled: boolean;
    visibleTabs: string[];
    hasSeenOnboarding: boolean;
    tabOrder?: string[];
    aiExtractionLimit: number;
    bulkUploadConcurrency: number;
    processedHashes: string[];
    customGeminiApiKey?: string;
    isApiKeyEncrypted?: boolean;
    budget: {
      monthlyLimitUSD: number;
      currentTokens: number;
      currentUSD: number;
      hardCapReached: boolean;
      lastResetDate: string; // ISO string for the 1st of the month
    };
    aiAutomation: {
      autoBatchSeconds: number; // 0 for off
      autoVerifyThreshold: number; // 0.0 - 1.0 (currently not used but for future proofing)
    };
    diagnosticsEnabled?: boolean;
    analyticsEnabled?: boolean;
    sidebarWidth?: number;
    nodePanelWidth?: number;
    theme?: 'light' | 'dark' | 'system';
    layout: {
      syncSidebars: boolean;
      widths: Record<string, number>;
    };
    lastSavedAt?: number;
    saveReminderIcon?: 'alert' | 'save' | 'database' | 'bell';
    accessibility: {
      reducedMotion: boolean;
      highContrast: boolean;
      fontSize: 'extra-small' | 'small' | 'standard' | 'large' | 'extra-large';
    };
    display: {
      compactMode: boolean;
      showLabels: boolean;
      themeVariant: 'modern' | 'classic' | 'high-fidelity';
    };
    vemetricEnabled: boolean | null;
    vemetricAnalytics?: {
      pageViews: number;
      functionUsage: Record<string, number>;
    };
    premium?: {
      tier: 'standard' | 'pro' | 'enterprise';
      licenseKey: string;
      showBorderLimit: boolean;
      glowEdges: boolean;
      customBorderColor: string;
      customPhysicsSpeed: number; // multiplier from 1x to 4x
      defaultTimelineSpeed?: number;
    };
  };
}

// Diagnostic Logs
export interface AILog {
  id: string;
  timestamp: number;
  service: string;
  prompt: string;
  response?: string;
  error?: string;
  model?: string;
}

export interface SmartImportResult {
  nodes: any[];
  edges: any[];
  context: string;
  fullTranscript?: string;
  urls: string[];
  emails: { sender: string, recipient: string, subject: string, date: string, url: string }[];
  title?: string;
  mergeProposals?: {
    existingNodeId: string;
    existingNodeLabel: string;
    incomingNodeIndex: number;
    incomingNodeLabel: string;
    reason: string;
  }[];
}

export interface IntelligenceLabProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  onUpdateBriefing: (briefing: string) => void;
  onUpdateContradictions: (contradictions: Contradiction[]) => void;
  onUpdateStructuralSynthesis: (synthesis: any) => void;
  onRunProposals: (focus?: string) => void;
  onRunSynthesize: () => void;
  onRunConflicts: () => void;
  onApproveProposal: (proposal: Proposal) => void;
  onDismissProposal: (proposalId: string) => void;
  onEditProposal: (proposal: Proposal) => void;
  onClearAllProposals: () => void;
  onSelectNode: (id: string) => void;
  onResynthesizeNode: (id: string) => Promise<string>;
  isProposing: boolean;
  initialSubTab?: 'lab' | 'strat' | 'foia' | 'graph';
}
