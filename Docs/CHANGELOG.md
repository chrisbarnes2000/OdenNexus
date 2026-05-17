# Changelog

## [0.6.0-proto] - 2026-05-17
### Added
- **Standardized Text Normalization**: Implemented `normalizeText` helper in `src/shared/lib/utils.ts` to centralize safe string transformations, eliminating recurring "toLowerCase of undefined" runtime crashes across all investigative modules.
- **Version History Compression**: Refactored the `CHANGELOG.md` to provide a high-level summary of the development sprint following the 0.5.0-proto baseline, improving maintenance clarity.

### Refactored
- **Identity Manager & Operators**: Migrated `IdentityManager` and `ProjectOperators` to use the new `normalizeText` protocol for all label and variant matching.

---

## [0.5.0-proto] to [0.9.6] - 2026-04-30 to 2026-05-17 (Consolidated Development Sprint)

*This period represents the rapid evolution of the ODEN Nexus platform from a prototype architecture to a production-grade investigative workbench.*

### Core Architectural Evolutions
- **The 3-Zone Framework**: Established the primary architectural pillars: **Evidence Station** (Archival Acquisition), **Integrity Workbench** (Structural Validation), and **Intelligence Lab** (Neural Synthesis).
- **Neural Service Decomposition**: Refactored the monolithic AI service into specialized, cost-aware engines: `ExtractionEngine`, `StrategyEngine`, and `AuditEngine`, coordinated by a central `ODENAI` container.
- **The Guardian Layer**: Implemented `Guardian.ts`, a relational middleware that enforces structural invariants at write-time, preventing orphaned edges and malformed entity states.
- **Global Overlay Orchestration**: Migrated all complex UI interactions (modals, drawers, analysis overlays) to a unified `OverlayManager` to ensure zero-flicker transitions and stable state management.

### Investigative Capabilities
- **Inductive Evidence Ingestion**: Launched the "Smart Capture" and "Bulk Processor" modules, supporting multi-file batch extraction, PDF/Image OCR, and MARCXML/CSV/JSON archival imports.
- **Identity Resolution**: Developed the `IdentityManager` with fuzzy string matching and canonical variant resolution to automatically detect and reconcile duplicate entities.
- **Recovery & Healing Protocol**: Introduced the "Healed Entity" system which identifies structural "Gaps" (orphaned evidence) and auto-generates placeholder nodes via structural nexus tracing.
- **Narrative & FOIA Automation**: Built a full-stack strategy layer that generates high-fidelity narrative briefings and automated FOIA requests grounded in the project's evidence graph.

### Integrity & Security
- **Data Lockdown Protocols**: Implemented fine-grained entity and edge locking to prevent accidental mutations of verified project assets.
- **Source Deduplication**: Introduced a robust URL normalization engine and "Collision Hub" to resolve archival overlaps and repoint relational citations.
- **Bring Your Own Key (BYOK)**: Integrated AES-GCM encrypted local storage for investigator-provided API keys, bypassing global rate limits while maintaining privacy.
- **Project Sanitization**: Built a dynamic load-time sanitizer to ensure legacy project saves are upgraded to new structural schemas without data loss.

### User Experience (Zen Design)
- **High-Density Workbenches**: Optimized all registraries and ledgers with sticky headers, multi-column sorting, and responsive layout scaling.
- **Interface Flexibility**: Added "Compact Mode", "System Font Scaling", and adjustable sidebar/panel dimensions to support varying investigator preferences.
- **Theme Resilience**: Integrated OS-native media query listeners for theme synchronization, eliminating initial boot "light flickers".
- **Self-Documenting Environment**: Launched the `TutorialManager` and Zone-specific "Info" overlays for methodology-guided onboarding.
