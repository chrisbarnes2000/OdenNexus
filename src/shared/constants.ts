import { NodeType, ProjectData } from './types';

export const TYPE_ICONS: Record<string, string> = {
  case: '📁',
  event: '⚡',
  actor: '👤',
  institution: '🏛️',
  gap: '🔍',
  location: '📍',
  media: '📷',
  document: '📄',
  concept: '💡',
  object: '📦',
  relation: '🔗',
  financial: '💵',
  witness: '👁️',
  suspect: '🕵️',
  law: '⚖️',
  science: '🧪',
  family: '👥',
  network: '🌐',
  period: '📅',
  victim: '💔',
  rumor: '🗣️',
  pattern: '📈',
  defendant: '⚖️',
  prosecution: '👔',
  defense: '💼',
  judge: '🔨',
  authority: '🛡️',
};

export const COLORS: Record<NodeType, string> = {
  case: '#ff4444', // Bright Red
  event: '#ff8800', // Orange-Red
  actor: '#c8923f', // Gold
  institution: '#7a9e7e', // Sage
  gap: '#5a8fc4', // Blue
  location: '#b07e85', // Dusty Rose
  media: '#c49a6c', // Tan
  document: '#7ab8b0', // Teal
  concept: '#a87ab8', // Purple
  object: '#7a9e6a', // Olive
  relation: '#c47a8a', // Pink
  financial: '#a8c44a', // Lime
  witness: '#7aaed4', // Sky Blue
  suspect: '#c46a4a', // Terracotta
  law: '#6a8ab8', // Steel Blue
  science: '#7ac4b8', // Mint
  family: '#c4606a', // Coral
  network: '#4ab8a8', // Turquoise
  period: '#c4a882', // Sand
  victim: '#7a8ab8', // Soft Indigo
  rumor: '#b87a9a', // Magenta
  pattern: '#6a8aaa', // Slate
  defendant: '#a03030', // Deep crimson
  prosecution: '#2e5a88', // Royal Blue
  defense: '#885e2e', // Bronze
  judge: '#4a4a4a', // Dark Gray / Robe
  authority: '#5a5a8f', // Indigo Authority
};

export const NODE_TYPES = (Object.keys(COLORS) as NodeType[]).map(type => ({ 
  id: type, 
  label: type.charAt(0).toUpperCase() + type.slice(1) 
}));

export function getNodeColor(type: string): string {
  if (!type) return '#888888';
  
  const t = type.toLowerCase();
  
  // Prefer exact matching on defined colors first
  if ((COLORS as any)[t]) {
    return (COLORS as any)[t];
  }
  
  // Handle blueprint ID mapping and common synonyms
  if (t.includes('event') || t.includes('incident')) return COLORS.event;
  if (t.includes('gap') || t.includes('missing') || t.includes('silence')) return COLORS.gap;
  if (t.includes('actor') || t.includes('person') || t.includes('individual') || t.includes('suspect')) return COLORS.actor;
  if (t.includes('institution') || t.includes('org') || t.includes('agency') || t.includes('company')) return COLORS.institution;
  if (t.includes('location') || t.includes('place') || t.includes('site') || t.includes('address')) return COLORS.location;
  if (t.includes('document') || t.includes('record') || t.includes('anchor') || t.includes('file') || t.includes('evidence')) return COLORS.document;
  if (t.includes('claim') || t.includes('concept') || t.includes('theory') || t.includes('idea')) return COLORS.concept;
  if (t.includes('media') || t.includes('narrative') || t.includes('photo') || t.includes('video')) return COLORS.media;
  if (t.includes('financial') || t.includes('money') || t.includes('transaction') || t.includes('bank')) return COLORS.financial;
  if (t.includes('object') || t.includes('item') || t.includes('artifact')) return COLORS.object;
  if (t.includes('pattern') || t.includes('trend')) return COLORS.pattern;
  if (t.includes('period') || t.includes('time') || t.includes('era')) return COLORS.period;
  if (t.includes('witness')) return COLORS.witness;
  if (t.includes('law') || t.includes('legal') || t.includes('statute')) return COLORS.law;
  if (t.includes('science') || t.includes('forensic') || t.includes('data')) return COLORS.science;
  if (t.includes('family') || t.includes('relative')) return COLORS.family;
  if (t.includes('network') || t.includes('group') || t.includes('cell')) return COLORS.network;
  if (t.includes('victim') || t.includes('casualty') || t.includes('injured')) return COLORS.victim;
  if (t.includes('defendant') || t.includes('accused')) return COLORS.defendant;
  if (t.includes('prosecution') || t.includes('prosecutor') || t.includes('da') || t.includes('state')) return COLORS.prosecution;
  if (t.includes('defense') || t.includes('defense counsel') || t.includes('attorney')) return COLORS.defense;
  if (t.includes('judge') || t.includes('magistrate') || t.includes('justice')) return COLORS.judge;
  if (t.includes('authority') || t.includes('officer') || t.includes('agent') || t.includes('detective')) return COLORS.authority;
  if (t.includes('rumor') || t.includes('hearsay')) return COLORS.rumor;
  if (t.includes('relation') || t.includes('connection')) return COLORS.relation;

  return (COLORS as any)[t] || '#888888';
}

export const EDGE_COLORS: Record<string, string> = {
  financial: '#a8c44a', // Lime
  personal: '#c4606a', // Coral
  professional: '#6a8ab8', // Steel Blue
  conflict: '#ff4444', // Bright Red
  evidence: '#7ab8b0', // Teal
  temporal: '#c4a882', // Sand
  spatial: '#b07e85', // Dusty Rose
  import: '#444444',   // Dark Gray
  other: '#888888',    // Gray
};

export const INITIAL_PROJECT: ProjectData = {
  caseName: '',
  nodes: [],
  edges: [],
  sections: [],
  documents: [],
  sources: [],
  blueprint: {},
  completedPhases: [],
  proposals: [],
  settings: {
    isAIEnabled: false,
    visibleTabs: ['guide', 'map', 'evidence', 'blueprint', 'analysis', 'project'],
    hasSeenOnboarding: false,
    tabOrder: ['guide', 'map', 'evidence', 'blueprint', 'analysis', 'project'],
    aiExtractionLimit: 8,
    bulkUploadConcurrency: 3,
    processedHashes: [],
    customGeminiApiKey: '',
    budget: {
      monthlyLimitUSD: 5.0,
      currentTokens: 0,
      currentUSD: 0,
      hardCapReached: false,
      lastResetDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
    },
    aiAutomation: {
      autoBatchSeconds: 0,
      autoVerifyThreshold: 0.5
    },
    diagnosticsEnabled: false,
    analyticsEnabled: false,
    sidebarWidth: 280,
    nodePanelWidth: 400,
    theme: 'system' as any,
    layout: {
      syncSidebars: false,
      widths: {
        navigation: 280,
        registry: 300,
        intelligence: 320,
        nodePanel: 500,
        entityEditor: 640,
        edgeManager: 500,
        overlay: 400,
        chat: 400
      }
    },
    saveReminderIcon: 'alert' as any,
    accessibility: {
      reducedMotion: false,
      highContrast: false,
      fontSize: 'standard' as any
    },
    display: {
      compactMode: false,
      showLabels: true,
      themeVariant: 'modern' as any
    },
    vemetricEnabled: null,
    vemetricAnalytics: {
      pageViews: 0,
      functionUsage: {}
    },
    premium: {
      tier: 'standard',
      licenseKey: '',
      showBorderLimit: true,
      glowEdges: false,
      customBorderColor: '#ff3333',
      customPhysicsSpeed: 1,
      defaultTimelineSpeed: 1500
    }
  }
};

export const PHASES = [
  {
    id: 'ph1',
    num: '01',
    title: 'Cognitive Baseline',
    subtitle: 'System Parameterization',
    desc: 'Establish the core boundaries of the investigation. Before a verification audit can be conducted, the "Neural Schema" must be strictly defined to prevent narrative drift.',
    examples: [
      { label: 'Subject String', text: '1909 Grand Canyon cave story / Operation Paperclip / MH370' },
      { label: 'Spatio-Temporal Bounds', text: '1906–1922, Arizona Territory / June 1987, rural Ohio' }
    ],
    fields: [
      { id: 'bp-event', label: 'Primary Investigation Subject', placeholder: 'The core event or entity under review...', type: 'text' },
      { id: 'bp-period', label: 'Temporal and Spatial Anchor', placeholder: 'Specific dates and geographic coordinates...', type: 'text' },
      { id: 'bp-claim', label: 'Core Claim Thesis', placeholder: 'What specific claim is being tested for structural integrity?', type: 'textarea' },
      { id: 'bp-actors', label: 'Primary Actor Set', placeholder: 'List names or groups expected to be central to this thesis...', type: 'textarea' },
    ]
  },
  {
    id: 'ph2',
    num: '02',
    title: 'Control Architecture',
    subtitle: 'Governance Mapping',
    desc: 'Map the physical and informational custodians. Identify who controlled the ground (physical sites) and who controlled the signal (public narrative).',
    examples: [
      { label: 'Physical Custodian', text: 'Ralph Cameron (mining claims) | Bureau of Land Management' },
      { label: 'Editorial Controller', text: 'Hearst Press Network | Smithsonian Institutional Credentials' }
    ],
    fields: [
      { id: 'bp-physical', label: 'Physical Control Layers', placeholder: 'Who owned the land? Who controlled entry/site access?', type: 'textarea' },
      { id: 'bp-narrative', label: 'Narrative Gatekeepers', placeholder: 'Who reported this? Who had the power to shape the record?', type: 'textarea' },
      { id: 'bp-conflicts', label: 'Conflicts of Interest', placeholder: 'Document overlapping interests between controllers...', type: 'textarea' },
    ]
  },
  {
    id: 'ph3',
    num: '03',
    title: 'Traceability Matrix',
    subtitle: 'Expected Paper Trail',
    desc: 'Predict the archival footprint. If the claim is factually anchored, specific administrative records MUST exist based on the institutional protocols of the era.',
    fields: [
      { id: 'bp-records', label: 'Primary Record Requirements', placeholder: 'Logs, Travel Vouchers, Manifests, Ledger Entries...', type: 'textarea' },
      { id: 'bp-adjacent', label: 'Adjacent Benchmarks', placeholder: 'Do similar records exist for nearby cases/dates? (Evidence of preservation)', type: 'textarea' },
      { id: 'bp-survivability', label: 'Survivability Estimate', placeholder: 'What is the probability of record preservation given the era\'s protocols?', type: 'text' },
    ]
  },
  {
    id: 'ph4',
    num: '04',
    title: 'Validation Efforts',
    subtitle: 'Verification Log',
    desc: 'The archive request history is itself evidence. Trace the process of retrieval, referral, and denial to map the informational resistance.',
    fields: [
      { id: 'bp-requests', label: 'Active Request Serial Log', placeholder: 'Date | Recipient | FOIA Code | Current Status...', type: 'textarea' },
      { id: 'bp-denials', label: 'Denial Rationale Matrix', placeholder: 'Classification, Privacy Act, "No Record Found", Destroyed...', type: 'textarea' },
    ]
  },
  {
    id: 'ph5',
    num: '05',
    title: 'Structural Silence',
    subtitle: 'Gap Mapping',
    desc: 'Audit the patterns of absence. Silence is only significant when it occurs where a record is structurally mandated by the Traceability Matrix.',
    fields: [
      { id: 'bp-gaps', label: 'Documented Archival Gaps', placeholder: 'e.g. Smithsonian Archives | Expedition Ledger | 1909 | Missing', type: 'textarea' },
      { id: 'bp-patterns', label: 'Anomalous Absences', placeholder: 'Consistent patterns of denial indicating systemic redaction...', type: 'textarea' },
    ]
  },
  {
    id: 'ph6',
    num: '06',
    title: 'Integrity Conclusion',
    subtitle: 'Thematic Synthesis',
    desc: 'Final structural synthesis. Determine if the claim is structurally supported, falsified, or obscured by active informational control.',
    fields: [
      { id: 'bp-anchors', label: 'Final Structural Conclusions', placeholder: 'Synthesize finding into a final integrity assessment...', type: 'textarea' },
      { id: 'bp-confidence', label: 'Confidence Score (0-100)', placeholder: 'Final quantitative metric of case integrity.', type: 'text' },
    ]
  }
];
