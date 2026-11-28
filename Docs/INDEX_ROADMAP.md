# ODEN Nexus: Master Roadmap Index & File Audit

### 📂 System Roadmap Index

### Current Focus
- [System Architecture](./RoadMaps/SYSTEM_ARCHITECTURE.md)
- [Intelligence Lab](./RoadMaps/INTELLIGENCE_LAB.md)
- [Integrity Infrastructure](./RoadMaps/INTEGRITY_INFRASTRUCTURE.md)

### 🏁 Completed Roadmaps
| Roadmap | Date | Outcome |
| :--- | :--- | :--- |
| [Premium Operations](./RoadMaps/PREMIUM_OPERATIONS.md) | 2026-05-20 | Integrated Temporal Playback Engine and AI Credit/Limit boosting. |

## 📁 File-Level Audit & Status

### 🗂 /src/shared (Core Infrastructure)
| File | Status | Technical Debt / Roadmap |
| :--- | :--- | :--- |
| `services/bulkProcessor.ts` | 🟡 Evolving | **80/100 Health**. Functional but needs better error recovery for long-running batches. Roadmap: Implement persistent task queue. |
| `App.tsx` | 🟢 Healthy | **85/100 Health**. High line count (564). Header and state logic extracted. Roadmap: Target <400 lines by moving Remaining UI handlers to specialized components. |
| `hooks/useProjectStorage.ts` | 🟢 Healthy | **90/100 Health**. Good IDB abstraction. Roadmap: Add revision history/undo-redo support. |
| `services/projectActions.ts` | 🟢 Healthy | **90/100 Health**. Uses Atomic Relational Operators. Roadmap: Implement robust revision history. |
| `lib/integrityUtils.ts` | 🟢 Healthy | **92/100 Health**. Rules engine decoupled. Roadmap: Implementation of Web Worker for heavy audits. |
| `context/WorkflowContext.tsx` | 🟢 Healthy | **92/100 Health**. Orchestrates workflows with Transactional State Wrapper. Roadmap: Use Command pattern for Undo/Redo (Audit: `workflow_orchestration.md`). |
| `geminiService.ts` | 🟢 Healthy | **95/100 Health**. Fully refactored into specialized engines with IDB persistence. Roadmap: Implement Token-cost tracking. |
| `hooks/useUIState.ts` | 🟢 Healthy | **95/100 Health**. Clean state container. Roadmap: None currently. |
| `types/index.ts` | 🟢 Optimal | **95/100 Health**. Comprehensive and well-organized. Roadmap: Add validation schemas (Zod). |

### 🔍 /src/zones (Operational Modules)
| File | Status | Technical Debt / Roadmap |
| :--- | :--- | :--- |
| `intelligence/IntelligenceLab.tsx`| 🟡 Evolving | **85/100 Health**. High density, good modularity. Roadmap: Improve state-propagation to nested tabs. |
| `evidence/EvidenceWorkbench.tsx`| 🟢 Healthy | **90/100 Health**. Solid zone layout. Roadmap: Add drag-and-drop ingestion directly to sub-tabs. |
| `integrity/IntegrityWorkbench.tsx`| 🟢 Healthy | **90/100 Health**. Recently consolidated. Roadmap: Add real-time visual audit overlays on the map. |
| `map/NetworkExplorer.tsx` | 🟢 Healthy | **92/100 Health**. Modularized into hooks and sub-components. Roadmap: Optimization into background cache for 1000+ nodes. |
| `settings/components/PremiumSettings.tsx`| 🟢 Healthy | **95/100 Health**. Implemented premium controls. |

### 📜 /src/shared/prompts (Intelligence)
| File | Status | Technical Debt / Roadmap |
| :--- | :--- | :--- |
| `synthesis.md` | 🟡 Needs Depth | **80/100 Health**. Overview is a bit generic. Roadmap: Force more specific node-to-theme mapping. |
| `proposals.md` | 🟢 Healthy | **95/100 Health**. Wide coverage. Roadmap: Add more 2nd-order relationship types. |
| `methodology.md` | 🟢 Optimal | **100/100 Health**. Core instructions are clear. |


## 🏗 Overall System Health
**Calculated Health Score:** 95/100
**Priority 1:** Scale Graph Performance (>1000 nodes via Worker/Cache).
**Priority 2:** Interactive Intelligence Briefings (Real-time AI synthesis).
**Priority 3:** Narrative Causality Mapping (Temporal proximity analysis).

