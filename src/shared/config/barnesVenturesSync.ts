export interface VenturePortfolioEntry {
  id: string;
  name: string;
  category: string;
  url: string;
  description: string;
  aidBaseFormId: string;
}

export const BARNES_VENTURES_SYNC_VERSION = '2026.12.sync-v1';
export const BARNES_VENTURES_RELEASE = 'v2.5.4';

export const BARNES_VENTURES_URLS = {
  hub: 'https://barnesventures.site',
  devHub: 'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app',
  privacyPolicy: 'https://barnesventures.site/Privacy-Policy',
  termsOfService: 'https://barnesventures.site/Terms-of-Service',
  careers: 'https://barnesventures.site/Careers',
  confirmMemberProd: 'https://barnesventures.site/api/ventures/confirm-member',
  confirmMemberDev: 'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api/ventures/confirm-member',
  syncManifestDev: 'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api/ventures/sync-manifest',
} as const;

export const BARNES_VENTURES_ASSETS = {
  crestLogo: 'https://barnesventures.site/assets/aistudio/BarnesVenturesLogo1_crest_512.png',
  headerBanner: 'https://barnesventures.site/assets/aistudio/BarnesVenturesHeader_04b26142.jpeg',
  founderPortrait: 'https://barnesventures.site/assets/aistudio/Chris1_e544347d.png',
} as const;

export const DARK_BENTO_PALETTE = {
  canvas: '#060E1E',
  surface: '#0B1528',
  primarySky: '#38BDF8',
  verifiedEmerald: '#10B981',
  textPrimary: '#F8FAFC',
  textMuted: '#CBD5E1',
  documentPaper: '#E2F0D9',
} as const;

export const BARNES_VENTURES_CANONICAL_COPY = {
  founderName: 'Christopher (Chris) Barnes',
  founderHandle: 'AstroNight',
  founderTitle: 'Resilient Systems Specialist | DevOps Engineer | Founder & Lead SRE',
  taglines: [
    'I see systems where others see only code.',
    'Resilience is designed in, not patched on.',
  ],
  verifiedMetrics:
    'Ex-Citi Equity Derivatives Pricing SME: 99.98% uptime supporting $2.5M+/day flow, -30% MTTR, -60% repeat incidents.',
  odenRedLotusGuardrail:
    'ODEN Nexus (2026–Present) is an independent derivative built atop Kayla Glass (RedLotus) original ODEN system & "Present, don\'t conclude" methodology.',
  northWestShedsGuardrail:
    'MiniBarnMaster operates under Lake Tapps, WA parent brand NorthWestSheds (NWSheds.com) alongside builder Aaron Barnes.',
} as const;

export const AIDBASE_CONFIG = {
  scriptUrl: 'https://client.aidbase.ai/create-ticket.ab.js',
  ticketFormID: 'pd6WGk8WX90jidw5ri8k2',
  referenceID: 'bv-oden-nexus',
  ecosystemReferenceID: 'bv-all',
  hostedFallbackUrl: 'https://hosted.aidbase.ai/tickets/pd6WGk8WX90jidw5ri8k2?referenceID=bv-oden-nexus',
  theme: 'dark',
  color: '#38BDF8',
  headline: 'BarnesVentures · Feedback & Support',
  description: 'Submit feedback or report an issue. Routed via BarnesVentures AidBase Workspace.',
  buttonText: 'Send Feedback',
} as const;

export const BARNES_VENTURES_PORTFOLIO: readonly VenturePortfolioEntry[] = [
  {
    id: 'rapportverse',
    name: 'RapportVerse',
    category: 'NeuroDiverse Support',
    url: 'https://Rapprt.space/',
    description:
      'A visual-first relationship intelligence and qualitative trust-mapping platform built for professionals who experience burnout, masking fatigue, or alienation inside transactional social networks.',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
  {
    id: 'ascend-ats',
    name: 'Ascend ATS',
    category: 'NeuroDiverse Support',
    url: 'https://ascend-ats.ai.studio/',
    description:
      'A safety-critical, privacy-first Applicant Tracking System built to replace opaque, keyword-gamed recruiting funnels with deterministic skills-matching and verified job transparency.',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
  {
    id: 'mentra-collective',
    name: 'Mentra Collective',
    category: 'NeuroDiverse Support',
    url: 'https://mentra-collective.ai.studio/',
    description:
      'An educational quantitative finance, equity derivatives, and community investment platform built for neurodivergent learners and newcomers intimidated by institutional trading software.',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
  {
    id: 'minibarnmaster',
    name: 'MiniBarnMaster',
    category: 'Family Ventures',
    url: 'https://minibarnmaster.ai.studio/',
    description:
      'A weather-resilient custom shed, barn, and geodesic dome design platform built under Lake Tapps, Washington parent brand NorthWestSheds (NWSheds.com).',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
  {
    id: 'lifecreatesart',
    name: 'LifeCreatesArt',
    category: 'Family Ventures',
    url: 'https://lifecreatesart.ai.studio/',
    description:
      'A fine-art portfolio, print-order inquiry, and cloud asset-management platform built for Pacific Northwest artist Tina Croft Barnes.',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
  {
    id: 'oden-nexus',
    name: 'ODEN Nexus',
    category: 'Legal / Educational',
    url: 'https://oden-nexus.ai.studio/',
    description:
      'Observational Diagnostic Entry Network Derivative: a local-first legal evidence-mapping and structural integrity enhancement layer built atop the original ODEN system by Kayla Glass (RedLotus).',
    aidBaseFormId: 'pd6WGk8WX90jidw5ri8k2',
  },
];
