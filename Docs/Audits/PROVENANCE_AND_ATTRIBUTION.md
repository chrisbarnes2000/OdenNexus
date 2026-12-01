# AUDIT: Codebase Provenance, Origin Attribution & Feature Lineage

**Status:** ✅ Verified (2026-11-28)  
**Priority:** Critical  
**Auditor:** ODEN Nexus Engineering & Governance Review  

---

## 1. Executive Summary
This audit establishes an explicit, verifiable boundary between:
1. **Original ODEN System, Investigative Methodology & Prior/Parallel Research Concepts** created and developed by **Kayla Glass (`RedLotus` · `unverifiableonline.com` · `odensystem.com` · `oden-ai.com` · `redlotus5832`)**;
2. **Unimplemented Archival UI Placeholders** (specifically NARA Digital Vaults, PACER, and International Registry Access); and
3. **Independent Architectural & Engineering Enhancements (`2026–Present`)** built by **Christopher Barnes (Barnes Ventures `2025–Present` / RapportVerse)** in **ODEN Nexus**.

---

## 2. Provenance & Feature Lineage Matrix

### A. Originated & Developed by Kayla Glass (RedLotus)
| Domain / Capability | Codebase Location(s) | Provenance & Lineage Notes |
| :--- | :--- | :--- |
| **`"ODEN Investigative Methodology & Computational Framework."`** | `src/shared/constants.ts` (`PHASES`), `src/shared/prompts/methodology.md`, `Docs/METHODOLOGY_METRICS.md` | Conceived by Kayla Glass (`Oct 2025` at `unverifiableonline.com`, released in early 2026 at `odensystem.com`), including the original **`"ODEN: Observational Diagnostic Entry Network"`** name and acronym (`"Nexus"` is the derivative designation). Includes spatial evidence mapping, **`"Present, Don't Conclude!"`** human-first AI authority, **structural silence and documentary gap analysis** (missing institutional records), temporal filtering, deterministic validation, and local-first standalone HTML persistence/exports. |
| **March 6 AI Helper Upgrade Spec (Normalization & Merge)** | `src/shared/lib/IdentityManager.ts` (foundational concepts) | Kayla Glass's March 6 specification explicitly established node normalization, duplicate prevention, graph-aware entity matching, merge suggestions, and user-approved graph modifications. |
| **Cross-Disciplinary Traction & Inquiries (AI Research, OSINT & Trafficking)** | Origins Monograph (`/origins.html`, `#origins`) | By March 2026, original ODEN gained confirmed independent use in **AI industry research** alongside inquiries regarding potential application in **OSINT workflows** and **human trafficking investigations**, underscoring the need for strict methodological integrity. |
| **Portable `.oden` Case Format** | `src/zones/settings/components/PersistenceSettings.tsx` | Portable `.oden` file export/import workflow preserving nodes, edges, documents, and case structure. |
| **Automated FOIA & Archival Request Drafting** | `src/shared/prompts/foia_generator.md`, `src/shared/components/workbench/FOIADraftModal.tsx`, `src/shared/services/ai/StrategyEngine.ts` | Originated by Kayla Glass in original ODEN (March 2026) and her separate **`ODEN-AI`** platform (`oden-ai.com`, already public-facing and in final pre-launch development ahead of broader commercial release; nonpublic codebase and ongoing development remain independent of ODEN Nexus). ODEN Nexus refactored execution behind `StrategyEngine` and `PromptBuilder`. |
| **AI Investigation Assistant & Intelligence Briefings** | `src/shared/components/intelligence/AIAssistant.tsx`, `src/shared/prompts/chat_assistant.md`, `src/shared/prompts/briefing.md`, `src/shared/services/ai/StrategyEngine.ts` | Core investigative chat assistant (**`"Present, Don't Conclude!"`**) and narrative case briefing concepts overlap with Kayla Glass's ODEN / `ODEN-AI` development. ODEN Nexus wrapped them in `ODENAI` with `isAIEnabled` gating and `CostOracle` budgeting. |
| **Methodology Auditing** | `src/shared/lib/integrityUtils.ts`, `src/shared/lib/integrityRules.ts`, `src/zones/integrity/IntegrityWorkbench.tsx` | Foundational deterministic methodological compliance scanning originated in Kayla Glass's ODEN system; ODEN Nexus decoupled rules into `METHODOLOGY_RULES` with automated Quick Fixes. |

---

### B. Inactive External Archival Placeholders (Not Implemented)
| UI Card / Reference | Codebase Location | Verified Runtime Status |
| :--- | :--- | :--- |
| **NARA Digital Vaults** | `src/zones/evidence/tabs/InformationCapture.tsx` (lines 336, 828–835) | **Inactive UI placeholder only** (`COMING SOON` badge, `opacity-50 grayscale pointer-events-none`). Zero NARA API client, credentials, or query logic exists anywhere in the repository. Real NARA integration belongs solely to Kayla Glass's independent `ODEN-AI` platform (`oden-ai.com`). |
| **PACER & International Registry Access** | `src/zones/evidence/tabs/InformationCapture.tsx` (lines 818–844) | **Inactive UI placeholders only** (`COMING SOON` badge, non-interactive). |

---

### C. Independently Engineered Extensions in ODEN Nexus (Christopher Barnes, `2026–Present`)
| Enhancement / Subsystem | Codebase Location(s) | Technical Contribution Summary |
| :--- | :--- | :--- |
| **Guardian Write-Time Middleware** | `src/shared/lib/Guardian.ts`, `src/shared/lib/transactionUtils.ts`, `src/shared/lib/projectOperators.ts` | Enforces node/edge schema invariants at write-time, blocks edits/deletes on `isLocked` resources, and handles broken/orphaned graph edges and missing parent records as traceable `"Investigative Breadcrumbs"` (`gap` nodes)—complementary to, and distinct from, ODEN's documentary silence methodology. |
| **Identity & Cohesion Engine (`IdentityManager`)** | `src/shared/lib/IdentityManager.ts`, `src/zones/integrity/tabs/RemedyWizard.tsx`, `src/shared/lib/utils.ts` (`normalizeText`) | Extends ODEN's duplicate-prevention concepts with fuzzy entity matching, node-level `aliases`, Hard Merge / Soft Alias / `SAME_AS` Identity Linking, Actor Equality Protocol across person roles, and safe string normalization. |
| **Modular AI Orchestration & BYOK Encryption** | `src/shared/services/ai/ODENAI.ts`, `BaseAIProvider.ts`, `ExtractionEngine.ts`, `AuditEngine.ts`, `CostOracle.ts`, `LogService.ts`, `KeyManager.ts` | Splits AI calls into bounded engines with token-cost budgeting, IndexedDB trace logs, strict `isAIEnabled` barrier (`AIDisabledOverlay`), and client-side WebCrypto AES-GCM key encryption. |
| **Legal/Judicial & Temporal Tooling** | `src/shared/types/index.ts`, `src/shared/constants.ts`, `src/shared/lib/utils.ts` (`sanitizeTemporalDate`), `src/zones/map/` | Motivated by navigating court proceedings during 2025–2026: dedicated `defendant`, `prosecution`, `defense`, `judge`, and `authority` node types; `YYYY-MM-DD` / `YYYY_MM_DD` temporal extraction; bounded Temporal Playback Engine; and zoom/viewport limits. |
| **PII / Entity Redaction & Redacted Export** | `src/zones/intelligence/tabs/SynthesisLab.tsx` (`redactText`), `src/zones/map/components/MapControls.tsx`, `InvestigationNode.tsx`, `NetworkExplorer.tsx` | Global `isRedactedMode` toggle masking entity labels, dates, emails, and capitalized names/orgs across briefings and graph canvases, plus redacted PNG export for sensitive abuse, neglect, trafficking, and legal records. |
| **Neurodivergent Accessibility & Trust Bridge** | `src/zones/rapportverse/RapportVerseBridge.tsx`, `src/zones/origins/OriginsHistory.tsx`, `public/origins.html`, `Docs/PublicRelations/HCI_GUIDELINES.md` | WCAG 2.1/2.2 AA baselines, toggleable low-glare `"Sensory Calm"` overlay (`#0d1611`), concentric trust radar + David Maister Trust Equation calculator, JSON topology export, and public Origins & Lineage broadsheets. |
| **Engineering Governance & Local SQLite Persistence** | `server.ts`, `Docs/ITIL_GOVERNANCE.md`, `Docs/FSD_SPECIFICATION.md`, `Docs/NASAAudits/` | Express + `better-sqlite3` (`oden.db`) local persistence, ITIL v4 change gates, and NASA JPL "Power of 10" audit scoring. |
| **Prototype Tier Sandbox Controls** | `src/zones/settings/components/PremiumSettings.tsx` | Client-side sandbox test keys (`ODEN-PRO-2026`, `NEXUS-ENTERPRISE-GOLD`) gating prototype UI features (timeline speed, boundary presets, local budget limit). Pre-revenue; zero live payment or Stripe pipeline. |

---

## 3. Attribution & Commercialization Guardrails
1. **Product Naming**: All user-facing headers, footers, onboarding cards, and discovery files must identify this fork as **ODEN Nexus (`2026–Present`, Derivative)** (not standalone "ODEN"), recognizing **`"ODEN: Observational Diagnostic Entry Network"`** as Kayla Glass's original name and acronym and **"Nexus"** as the derivative designation.
2. **Origin Credit & Footer Routing**: The persistent application footer attribution link (`Kayla Glass (RedLotus)`) routes directly to the in-app **Origins & Lineage** view (`#origins`), which credits her as the original creator and developer of **ODEN**, the **`"ODEN Investigative Methodology & Computational Framework."`**, **`"Present, Don't Conclude!"`**, and prior/parallel FOIA, AI researcher, briefing, and methodology auditing concepts, and links to all three platforms (`unverifiableonline.com`, `odensystem.com`, `oden-ai.com`) while keeping **`ODEN-AI`**'s nonpublic codebase, specialized implementations, and ongoing pre-launch development independent of Nexus.
3. **Commercialization Gate**: Pro/Enterprise tier controls in `PremiumSettings.tsx` remain strictly non-commercial sandbox test controls unless and until a written licensing or revenue-share agreement is executed with Kayla Glass (RedLotus). See starter agreements in `/Docs/Agreements/`.
