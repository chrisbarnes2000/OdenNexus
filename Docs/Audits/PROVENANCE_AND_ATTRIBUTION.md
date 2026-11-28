# AUDIT: Codebase Provenance, Origin Attribution & Feature Lineage

**Status:** ✅ Verified (2026-11-28)  
**Priority:** Critical  
**Auditor:** ODEN Nexus Engineering & Governance Review  

---

## 1. Executive Summary
This audit establishes an explicit, verifiable boundary between:
1. **Original ODEN System, Methodology & Prior/Parallel Research Concepts** created and developed by **RedLotus (`OdenSystem.com` / `Artistic_Guide3656` / `redlotus5832`)**;
2. **Unimplemented Archival UI Placeholders** (specifically NARA Digital Vaults, PACER, and International Registry Access); and
3. **Independent Architectural & Engineering Enhancements** built by **Christopher Barnes (Barnes Ventures / RapportVerse)** in **ODEN Nexus**.

---

## 2. Provenance & Feature Lineage Matrix

### A. Originated & Developed by RedLotus (`OdenSystem.com`)
| Domain / Capability | Codebase Location(s) | Provenance & Lineage Notes |
| :--- | :--- | :--- |
| **Core ODEN Paradigm & Methodology** | `src/shared/constants.ts` (`PHASES`), `src/shared/prompts/methodology.md`, `Docs/METHODOLOGY_METRICS.md` | Spatial "map rather than filing cabinet" model, Traceability Matrix, phased investigative blueprint (`ph1`–`ph6`), and "institutional silences" / gap-detection methodology. |
| **Portable `.oden` Case Format** | `src/zones/settings/components/PersistenceSettings.tsx` | Portable `.oden` file export/import workflow preserving nodes, edges, documents, and case structure. |
| **Automated FOIA & Archival Request Drafting** | `src/shared/prompts/foia_generator.md`, `src/shared/components/workbench/FOIADraftModal.tsx`, `src/shared/services/ai/StrategyEngine.ts` | Originated by RedLotus in original ODEN (March 2026) and separate `ODEN-AI` research platform prior to May 2026 fork conversations. ODEN Nexus refactored execution behind `StrategyEngine` and `PromptBuilder`. |
| **AI Investigation Assistant & Intelligence Briefings** | `src/shared/components/intelligence/AIAssistant.tsx`, `src/shared/prompts/chat_assistant.md`, `src/shared/prompts/briefing.md`, `src/shared/services/ai/StrategyEngine.ts` | Core investigative chat assistant and narrative case briefing concepts overlap with RedLotus's ODEN / `ODEN-AI` development. ODEN Nexus wrapped them in `ODENAI` with `isAIEnabled` gating and `CostOracle` budgeting. |
| **Methodology Auditing** | `src/shared/lib/integrityUtils.ts`, `src/shared/lib/integrityRules.ts`, `src/zones/integrity/IntegrityWorkbench.tsx` | Foundational methodology compliance scanning concept originated in RedLotus's ODEN system; ODEN Nexus decoupled rules into `METHODOLOGY_RULES` with automated Quick Fixes. |

---

### B. Inactive External Archival Placeholders (Not Implemented)
| UI Card / Reference | Codebase Location | Verified Runtime Status |
| :--- | :--- | :--- |
| **NARA Digital Vaults** | `src/zones/evidence/tabs/InformationCapture.tsx` (lines 336, 828–835) | **Inactive UI placeholder only** (`COMING SOON` badge, `opacity-50 grayscale pointer-events-none`). Zero NARA API client, credentials, or query logic exists anywhere in the repository. |
| **PACER & International Registry Access** | `src/zones/evidence/tabs/InformationCapture.tsx` (lines 818–844) | **Inactive UI placeholders only** (`COMING SOON` badge, non-interactive). |

---

### C. Independently Engineered in ODEN Nexus (Barnes Ventures / RapportVerse)
| Enhancement / Subsystem | Codebase Location(s) | Technical Contribution Summary |
| :--- | :--- | :--- |
| **Guardian Write-Time Middleware** | `src/shared/lib/Guardian.ts`, `src/shared/lib/transactionUtils.ts`, `src/shared/lib/projectOperators.ts` | Enforces node/edge schema invariants at write-time, blocks edits/deletes on `isLocked` resources, and performs proactive relational healing by turning missing endpoints into traceable `"Investigative Breadcrumbs"` (`gap` nodes) instead of pruning edges. |
| **Identity & Cohesion Engine** | `src/shared/lib/IdentityManager.ts`, `src/zones/integrity/tabs/RemedyWizard.tsx`, `src/shared/lib/utils.ts` (`normalizeText`) | Fuzzy entity matching, node-level `aliases`, Hard Merge / Soft Alias / `SAME_AS` Identity Linking, Actor Equality Protocol across person roles, and safe string normalization. |
| **Modular AI Orchestration & BYOK Encryption** | `src/shared/services/ai/ODENAI.ts`, `BaseAIProvider.ts`, `ExtractionEngine.ts`, `AuditEngine.ts`, `CostOracle.ts`, `LogService.ts`, `KeyManager.ts` | Splits AI calls into bounded engines with token-cost budgeting, IndexedDB trace logs, strict `isAIEnabled` barrier (`AIDisabledOverlay`), and client-side WebCrypto AES-GCM key encryption. |
| **Legal/Judicial & Temporal Tooling** | `src/shared/types/index.ts`, `src/shared/constants.ts`, `src/shared/lib/utils.ts` (`sanitizeTemporalDate`), `src/zones/map/` | Dedicated `defendant`, `prosecution`, `defense`, `judge`, and `authority` node types; `YYYY-MM-DD` / `YYYY_MM_DD` temporal extraction; Temporal Playback Engine; and bounded zoom/viewport limits. |
| **PII / Entity Redaction & Redacted Export** | `src/zones/intelligence/tabs/SynthesisLab.tsx` (`redactText`), `src/zones/map/components/MapControls.tsx`, `InvestigationNode.tsx`, `NetworkExplorer.tsx` | Global `isRedactedMode` toggle masking entity labels, dates, emails, and capitalized names/orgs across briefings and graph canvases, plus redacted PNG export. |
| **Neurodivergent Accessibility & Trust Bridge** | `src/zones/rapportverse/RapportVerseBridge.tsx`, `Docs/PublicRelations/HCI_GUIDELINES.md`, `Docs/NASAAudits/AUDIT_SUMMARY_SCORECARD.md` | WCAG 2.1/2.2 AA baselines, toggleable low-glare `"Sensory Calm"` overlay (`#0d1611`), concentric trust radar + David Maister Trust Equation calculator, and JSON topology export. |
| **Engineering Governance & Local SQLite Persistence** | `server.ts`, `Docs/ITIL_GOVERNANCE.md`, `Docs/FSD_SPECIFICATION.md`, `Docs/NASAAudits/` | Express + `better-sqlite3` (`oden.db`) local persistence, ITIL v4 change gates, and NASA JPL "Power of 10" audit scoring. |
| **Prototype Tier Sandbox Controls** | `src/zones/settings/components/PremiumSettings.tsx` | Client-side sandbox test keys (`ODEN-PRO-2026`, `NEXUS-ENTERPRISE-GOLD`) gating prototype UI features (timeline speed, boundary presets, local budget limit). Pre-revenue; zero live payment or Stripe pipeline. |

---

## 3. Attribution & Commercialization Guardrails
1. **Product Naming**: All user-facing headers, footers, onboarding cards, and discovery files must identify this fork as **ODEN Nexus** (not standalone "ODEN").
2. **Origin Credit**: Public and in-app attribution must explicitly identify **RedLotus (`OdenSystem.com`)** as the **original creator and developer** of ODEN, its underlying methodology, and prior/parallel FOIA, AI researcher, briefing, and methodology auditing concepts.
3. **Commercialization Gate**: Pro/Enterprise tier controls in `PremiumSettings.tsx` remain strictly non-commercial sandbox test controls unless and until a written licensing or revenue-share agreement is executed with RedLotus.
