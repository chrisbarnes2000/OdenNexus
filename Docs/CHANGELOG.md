# Changelog
 
## [0.9.0] - 2026-05-16
### Changed
- **Versioning Standard**: Transitioned from prototype (`-proto`) to stable semantic versioning.
- **Production Baseline**: Established a stable deployment configuration using a hardened full-stack architecture.

## [0.8.93-proto-recover-v2] - 2026-05-16
### Fixed
- **Deployment Stability**: Standardized path resolution in `server.ts` using `process.cwd()` to prevent runtime crashes caused by `import.meta` unavailability in CommonJS environment.
- **Path Resolution**: Fixed broken `rootDir` references in the production static file serving logic.

## [0.8.93-proto-recover] - 2026-05-16
### Fixed
- **Build Recovery**: Reverted `package.json` to a known stable configuration provided by the user while maintaining necessary full-stack production scripts.
- **Dependency Stabilization**: Adjusted core dependency versions (Express, Tailwind, Vite) to resolve hosting and deployment bottlenecks.

## [0.8.93-proto] - 2026-05-16
### Added
- **Dynamic Briefings**: Implemented a server-side API to fetch and stream the `CHANGELOG.md` file directly to the intro dashboard.
- **Markdown Renders**: Integrated `react-markdown` for high-fidelity rendering of system updates.

## [0.8.92-proto] - 2026-05-16
### Fixed
- **UI Readability**: Optimized typography and removed restrictive `max-width` constraints on document and entity titles in both Data Library and Registry tables.
- **Data Integrity**: Standardized Ref ID display with tooltips and improved visual hierarchy.

### Added
- **Layout Precision**: Enabled direct numeric input for all sidebar and manager widths in Project Settings.
- **Global Orchestration**: Migrated Entity, Record, and Edge managers to `OverlayManager` for unified global state access, reducing module-specific overhead.

## [0.8.91-proto] - 2026-05-16
### Fixed
- **Data Integrity**: Extended Ref ID field lengths across all tables to prevent truncation, ensuring full UUID visibility.
- **Dynamic Layout**: Implemented dynamic `max-width` for document and entity titles in registries, scaled based on layout width settings.

### Added
- **UX Interconnectivity**: Added "Test View" buttons for all sidebar width adjusters in Project Settings to allow immediate visual feedback and manual adjustment.
- **Global UI State**: Promoted Edge Manager Drawer visibility to global state for cross-module access.
- **Environment Settings**: Integrated direct shortcuts from settings adjusters to their respective operational drawers and modals.

## [0.8.90-proto] - 2026-05-16
### Changed
- **UX Interconnectivity**: Linked Methodology Pro-Tips (Extraction & Source Mapping) directly to their respective manual entry forms for accelerated testing workflows.
- **Direct Modeling**: Enabled direct Edit Modal access from Document identification labels, distinguishing "Testing Edits" from "Standard Preview" interactions.
- **Interface Reactivity**: Added hover distinctness to high-occupancy text fields (Titles/Refs) to indicate interactive depth.

## [0.8.89-proto] - 2026-05-16
### Changed
- **Data Library UX**: Significantly expanded the maximum display width for document and source titles in the identification tables to prevent premature truncation of complex record headings.
- **UI Normalization**: Adjusted container constraints to allow textual metadata to utilize more dynamic screen horizontal space.

## [0.8.88-proto] - 2026-05-16
### Changed
- **Data Integrity UX**: Significantly extended the visible length of Reference ID fields (to 24 characters) across all tables, drawers, and relational overlays to eliminate truncation ambiguity.
- **Guardian & Integrity Rules**: Updated automated recovery labels to display extended Ref IDs for faster investigative correlation.

## [0.8.87-proto] - 2026-05-16
### Changed
- **Data Integrity UX**: Extended the visible length of Reference ID fields across all entity and archival tables for improved record distinction.
- **Source Registry**: Integrated persistent Ref IDs into the Archival Source table for systematic tracking parity with evidence records.

## [0.8.86-proto] - 2026-05-16
### Changed
- **Data Acquisition UX**: Relocated manual Evidence Record and Archival Source forms to a full-width header position for non-obstructed data entry.
- **Methodology Enrichment**: Expanded Pro-Tips with "Source Mapping" guidance and explicit AI grounding disclosures.
- **Interface Normalization**: Synchronized vertical scroll behavior across all capture sub-modules.

## [0.8.85-proto] - 2026-05-16
### Changed
- **Ingestion Discovery Layout**: Relocated Analytical Acquisition Forms to the primary capture section to improve visibility and workflow flow.
- **Methodology Disclosure**: Integrated AI status indicators and disclosure disclaimers into the system Pro-Tips for investigative transparency.
- **User Interface**: Staggered the capture options to prioritize direct text input and folder ingestion prominence.

## [0.8.84-proto] - 2026-05-16
### Fixed
- **UI Consistency**: Added missing icon imports in the Quick Start briefing to resolve a rendering crash when accessing the system changelog.
- **Architecture**: Verified vertical scroll normalization across all high-density ledger views.

## [0.8.83-proto] - 2026-05-16
### Changed
- **Registry Optimization**: Refactored the Entity Ledger by merging the navigation sidebar into the main registry header for a unified interface.
- **UI real estate**: Removed the Status column from the Registry Table to prioritize Identification and Classification data width.
- **Diagnostic Hub**: Integrated System Health and Schema diagnostics into a collapsible header panel in the Registry.

## [0.8.82-proto] - 2026-05-16
### Fixed
- **Regression Patch**: Fixed a missing `useMemo` import in the Synthesis Lab that caused a UI crash after the metrics update.
- **Dynamic Metrics Enforcement**: Verified and enforced the Network Gravity calculation to scale dynamically with project data per `METHODOLOGY_METRICS.md`.

## [0.8.81-proto] - 2026-05-16
### Changed
- **Settings Optimization**: Promoted the **Persistence** tab to the primary default view in the Control Panel to emphasize local-first data integrity.
- **Ingestion UX Consolidation**: Unified the Ingestion Zone to lead with folder-based discovery. This resolves a UI glitch where multiple file pickers were triggered simultaneously and aligns with the structural intelligence requirement for batch record processing.

## [0.8.80-proto] - 2026-05-16
### Fixed
- **Critical Security Hardening**: Addressed several high-priority vulnerabilities identified by Dependabot:
  - Patched `protobufjs` to `7.5.8` (Addresses Arbitrary Code Execution and DoS).
  - Patched `@protobufjs/utf8` to `1.1.1` (Addresses UTF-8 decoding vulnerabilities).
  - Patched `@xmldom/xmldom` to `0.9.6` (Addresses Uncontrolled Recursion DoS).
  - Patched `fast-xml-builder` to `1.2.0` (Addresses dependency security gaps).
- **Dependency Integrity**: Implemented a global `overrides` strategy in `package.json` to ensure transitive dependencies remain secured across the investigative infrastructure.

## [0.8.79-proto] - 2026-05-16
### Added
- **Project Data Sanitization Engine**: Introduced `projectSanitizer.ts` to upgrade legacy project saves to the current schema dynamically at load-time.
- **Backwards Compatibility Shield**: Implemented defensive guards in `CostOracle.ts` and `ProjectStorage` to prevent `TypeError` crashes when reading incomplete legacy budget metadata.
- **Import Confirmation Protocols**: Added a mandatory validation modal in `OverlayManager` when importing file-based saves to prevent accidental data overwrites.

### Changed
- **Unified Schema Constants**: Centralized the `INITIAL_PROJECT` definition and investigation phase metadata into `src/shared/constants.ts`, eliminating redundant structural definitions across the UI.
- **Defensive Settings UI**: Updated `IntelligenceSettings` to dynamically hide budget and BYOK controls when AI support is disabled, maintaining a clean interface for manual workflows.

### Fixed
- **Legacy Budget Crash**: Resolved critical `TypeError: Cannot read properties of undefined (reading 'budget')` occurring during project imports by injecting default budget states for partial saves.

## [0.8.78-proto] - 2026-05-10
### Added
- **Identity Resolution Engine**: Introduced `IdentityManager.ts` to centralize fuzzy label matching and variant resolution across the graph.
- **Relational Recovery Middleware**: Implemented proactive "healing" in `Guardian.protect` that auto-reconstitutes orphaned edges as "Recovery Gap" nodes instead of pruning them.
- **Node Schema Enforcement**: Added validation gates to `Guardian` to ensure fundamental node attributes (label, type) are consistent at write-time.

### Changed
- **Operator Reinforcement**: Refactored `ProjectOperators.upsertNode` to utilize the new `IdentityManager` for duplicate prevention.
- **Lockdown Extension**: Extended `isLocked` protections in `Guardian.canModify` to cover edges and prevent accidental relational mutations on verified assets.

### Fixed
- **Integrity Leak**: Fixed a relational integrity vulnerability where deleting nodes could leave broken edge references in the state tree.

## [0.8.77-proto] - 2026-05-10
### Added
- **AI Service Consolidation**: Completed a major structural refactor of the intelligence layer into a unified class-based orchestration system.
  - **ODENAI Container**: Created a central registry (`ODENAI.ts`) that initializes specialized engines (Audit, Strategy, Extraction).
  - **Base AI Provider**: Introduced an abstract base class (`BaseAIProvider.ts`) to handle unified client initialization, error logging, and `CostOracle` reporting.
  - **Unified Token Tracking**: Integrated every AI engine with the `CostOracle`, ensuring 100% coverage for budget enforcement and usage analytics.
  - **Dynamic Routing & Pricing**: Implemented a centralized `aiConfig.ts` for model aliasing (Flash vs Pro) and unit economics management.
  - **Service Hook**: Added `useAIServices` hook to provide components with a stable, cost-aware AI interface.

### Changed
- Migrated `geminiService.ts` to a legacy wrapper that utilizes the consolidated container while preserving functional exports.
- Updated `useAIWorkflow` and `bulkProcessor` to utilize the new modular engine architecture, eliminating redundant client initializations.

### Fixed
- **Budget Bypass Hole**: Fixed a vulnerability where functional exports were bypassing the established usage budget and cost tracking.
- **API Type Safety**: Resolved several `GoogleGenAI` type mismatches by standardizing on `generateContent` and refining metadata parsing.

## [0.8.76-proto] - 2026-05-09
### Added
- **Methodology Metrics Expansion**: Implemented dynamic calculation for `Structural Integrity` (groundedness) and `Network Gravity` (centralization mass).
- **Relational Recovery**: The Forensic Audit now supports "Looping In" orphaned edges by auto-generating placeholder entities instead of purging data.
- **Enhanced Tutorial Experience**: Expanded the onboarding walkthrough with an "Advanced Module" covering structural intelligence, gravity metrics, and relational auto-healing.
- **New Documentation**: Added `METHODOLOGY_METRICS.md` defining the structural intelligence formulas used by the platform.

### Changed
- Refactored `Guardian.ts` to use non-destructive "Soft Enforcement". Structural anomalies are now flagged for human review in the Integrity Workbench instead of being auto-erased.
- Updated `SystemSchema` dashboard with dynamic metric visualization and structural health diagnostics.

### Fixed
- Fixed hardcoded logic in Network Gravity calculation.
- Improved `reference-integrity` auto-fix to preserve historical leads.

## [0.8.75-proto] - 2026-05-09
### Added
- **The Guardian (Relational Middleware)**: Implemented a central enforcement layer (`Guardian.ts`) that validates structural integrity at write-time.
- **Atomic Operators**: Rewritten `ProjectOperators` to use Guardian protections and enforce `isLocked` logic.
- **Global Transaction Guard**: Injected Guardian healing into `executeTransaction` to ensure every state change passes through an integrity filter.
- **Methodology Quick-Fixes**: Added automated remediation logic to the Forensic Audit engine for reference integrity and entity resolution.
- **New Audit Rules**: Expanded methodology checks with Chronological Depth verification.
- **Evidence Sub-tab Deep Linking**: Implemented granular navigation for the `EvidenceWorkbench`. Users can now deep-link directly into `docs` (Data Library), `ledger` (Entity Ledger), or `context` (Narrative Context) sub-tabs from across the application.
- **"Locate on Map" Integration**: Added a precision targeting button to the Entity Ledger registry. Clicking this icon highlights the entity on the Map and automatically switches the active view to the Nexus Core.

### Changed
- Refactored `projectActions` and `useProjectActions` to use guarded operators instead of manual spread mutations.
- Updated `NodeExplorer` and `OverlayManager` to wrap all state mutations in `executeTransaction`.
- Modularized `SystemSchema` to support interactive "Quick Fix" actions.

### Fixed
- Fixed a runtime crash in `IntegrityWorkbench` caused by a null pointer when matching chronological markers on entities without descriptions.
- Resolved React warning regarding invalid `ref` props on `React.Fragment` within `AnimatePresence` blocks.
- Fixed a runtime crash in `SystemSchema` caused by inconsistent prop signature after refactoring.
- Fixed inconsistent merge behavior by centralizing merge logic in `ProjectOperators`.
- **Navigation Aerodynamics**: Resolved several misdirected links that were pointing to the `Integrity` zone instead of the unified `Evidence` workbench.
- **OmniSearch Precision**: Enhanced the search integration to correctly handle sub-tab transitions when jumping to documents or narrative sections.
- **Theme Initialization Resilience**: Implemented a native media query listener for system theme preference. This eliminates the "light-glitch" during initial application boot and ensures responsive theme updates when OS settings change.
- **Map Legend Sizing**: Recalibrated Map Legend dimensions (`w-80 md:w-96`) to eliminate horizontal and vertical scrolling in high-density entity environments.

### Refactored
- **UI State Governance**: Expanded `useUIState` to manage sub-tab synchronization across the workbench lifecycle.
- **Type Safety Reinforcement**: Resolved several critical TypeScript errors in `NetworkExplorer`, `SynthesisLab`, and project reset logic to ensure a stable production build.

## [0.8.72-proto] - 2026-05-09
### Added
- **AI Service Decomposition**: Successfully refactored the monolithic `geminiService.ts` (707 lines) into specialized engines.
  - Created `src/shared/services/ai/schemas.ts` for centralized JSON definitions.
  - Created `src/shared/services/ai/ExtractionEngine.ts` for record and URL extraction.
  - Created `src/shared/services/ai/StrategyEngine.ts` for narrative generation and FOIA automation.
  - Created `src/shared/services/ai/AuditEngine.ts` for contradiction detection and structural synthesis.
  - Updated `geminiService.ts` to expose these modular components while maintaining backward compatibility.

## [0.8.71-proto] - 2026-05-09
### Added
- **Project Governance**: Conducted a comprehensive file-level audit and generated a multi-layered roadmap infrastructure.
  - Created `/Docs/ROADMAP_INDEX.md` as the central hub for technical debt tracking.
  - Created `/Docs/roadmaps/` folder with specialized deep-dives for System Architecture, Intelligence, and Integrity.
- **Documentation Overhaul**: Synchronized `README.md`, `STRUCTURE.md`, and `CHANGELOG.md` with the new tracking infrastructure.

### Fixed
- **Architectural Refactor**: Significantly reduced technical debt in `App.tsx` (~30% line count reduction).
  - Extracted global header into `src/shared/components/layout/Header.tsx`.
  - Consolidated app lifecycle side-effects into `src/shared/hooks/useAppInitialization.ts`.
  - Purged ~50+ unused imports and legacy service references from the main entry point.

## [0.8.70-proto] - 2026-05-09
### Changed
- **Integrity Workbench Consolidation**: Successfully integrated the `VerificationHub` component directly into the `SystemSchema` view within the Integrity zone. Removed the redundant tab-based navigation, creating a unified, high-density dashboard for systemic methodology audits.
- **Project Structure**: Cleaned up module structure by removing unused `SourceRegistry` and unused `EntityLedger` imports, aligning with the consolidated workbench architecture.

## [0.8.69-proto] - 2026-05-08
### Added
- **Zone Rebalancing**: Moved ArchivalRegistry and VerificationHub to Integrity Workbench, consolidated RecordRegistry to DataLibrary in Evidence, moved NetworkNexus to Intelligence Workbench.
- **DataLibrary**: Renamed RecordRegistry to DataLibrary, focusing evidence management.

### Fixed
- **IntegrityWorkbench**: Resolved runtime error caused by missing Archive and Shield icon imports.
- **SynthesisLab**: Resolved runtime error "`Cannot read properties of undefined (reading 'setToast')`" by correctly propagating the `ui` state object through `IntelligenceLab` to `SynthesisLab`, replacing deprecated individual props with centralized workflow management.

## [0.8.67-proto] - 2026-05-07
### Fixed
- **OverlayManager Glitch**: Resolved critical state toggle error where `onMinimize` incorrectly referenced the setter instead of the state.
- **Bulk Processing Resilience**: Implemented per-document 3-minute timeouts and `AbortSignal` propagation to prevent batch hangs during high-concurrency extraction.
- **Progress Reporting**: Optimized transition states in the bulk processor to ensure UI reflects completion accurately.
 
## [0.8.66-proto] - 2026-05-07
### Added
- **Data Inspection Layer**: Integrated XML/JSON/Review mode switching across all primary editing interfaces (NodePanel, EntityEditor, RecordUpdate, EdgeManager).
- **Source View Mode**: Added a "Terminal" view for exploring raw data structures directly in-app.

### Changed
- **UI Scaling**: Increased default drawer widths to 600px-640px to accommodate auto-generated inputs and prevent layout cropping.
- **Enhanced Data Density**: Optimized layout transitions for data-heavy views.

## [0.8.65-proto] - 2026-05-07
### Fixed
- **Resolved Gemini API 404 Errors**: Migrated legacy/deprecated `gemini-1.5-flash` model references in `GeminiExtractionEngine.ts` to the recommended `gemini-3-flash-preview`. This fixes "Requested entity was not found" errors during document import and batch verification workflows.

## [0.8.64-proto] - 2026-05-07
### Added
- **Project Tracking System**: Created `ROADMAP.md` as a formal artifact for project audits and architectural planning.
  - Performed baseline audit of current file sizes and complexity.
  - Defined active roadmaps for "System-Wide Relational Integrity" phases.
### Changed
- **Documentation Sync**: Synchronized `STRUCTURE.md` and `README.md` with the new tracking infrastructure.

## [0.8.63-proto] - 2026-05-07
### Fixed
- **Resolved "Duplicate Key" Console Errors**: Systematic identification and resolution of React duplicate key warnings across the codebase.
  - Consolidated global overlays (`Toast`, `Reset Confirmation`) into `OverlayManager`, removing redundant duplicate rendering paths in `App.tsx`.
  - Added unique key props to all direct children of `AnimatePresence` in `App.tsx`, `OverlayManager.tsx`, and `ProposalDrawer.tsx`.
  - Applied `mode="popLayout"` to major `AnimatePresence` containers to prevent identity conflicts during layout-shifting animations.
  - Eliminated duplicate AI processing overlays that were being rendered in both `App.tsx` (map view) and `OverlayManager.tsx` (global controller).
### Refactored
- **Final App De-bloating**: Completed the extraction of all remaining layout overlays into the `OverlayManager` infrastructure, further simplifying the main `App` entry point.

## [0.8.62-proto] - 2026-05-07
### Refactored
- **Architectural Refactor Phase 3 (State & Layout Modularization)**: Finalized the de-bloating of `App.tsx` by extracting UI state and global overlays.
  - Created `useUIState`: Centralized management of tabs, navigation state, search visibility, selection sets, and miscellaneous UI toggles.
  - Created `OverlayManager`: A dedicated controller for conditional rendering of all global modals, drawers, and analysis overlays, further decluttering the main layout.
- **Enhanced Code maintainability**: Successfully reduced the main `App.tsx` from over 1,500 lines (pre-refactor) to approximately 650 lines, meeting the 1,000-line threshold constraint and establishing a modular, hook-driven architecture.

## [0.8.61-proto] - 2026-05-07
### Refactored
- **Architectural Refactor Stage 2B (Logic Layer Isolation)**: Extracted nearly 400 lines of functional logic from the main `App.tsx` component into specialized custom hooks.
  - Created `useAIWorkflow`: Consolidates structural analysis, contradictions detection, synthesis, and FOIA drafting logic.
  - Created `useImportWorkflow`: Centralizes smart document ingestion, bulk file processing, and batch node verification.
  - Created `useProjectActions`: Isolates core project mutations for node/edge management and proposal approvals.
- **Improved Code Scalability**: Reduced `App.tsx` below the 1,000-line threshold while maintaining full functional parity, improving readability and testing potential for core workflows.

## [0.8.60-proto] - 2026-05-07
### Refactored
- **App.tsx Component Decomposition**: Significantly reduced `App.tsx` complexity by extracting large modal and drawer logic into dedicated, modular sub-components.
  - Created `ProposalDrawer`: Encapsulates the Strategic Proposal Tray, its navigation, information state, and full-screen controls.
  - Created `ProposalEditModal`: Isolated the logic for refining AI-generated structural proposals.
  - Created `FOIADraftModal`: Standardized the display and interaction for generated record requests.
- **Improved Code Maintainability**: Reduced the main App component size by approximately 200 lines, improving readability and establishing a pattern for future functional extraction.

## [0.8.59-proto] - 2026-05-07
### Fixed
- **Structural Proposal Guard**: Implemented mandatory safety checks to block proposal synchronization and synthesis analysis when no nodes are present in the project. This prevents redundant AI calls and significantly reduces potential request timeouts in empty project states.
- **Improved UX feedback**: Added responsive tooltips and disabled states with explanatory titles for structural sync buttons in the Strategy and Synthesis labs.

## [0.8.57-proto] - 2026-05-07
### Changed
- **Layout Calibration**: Recalibrated width sliders to ergonomic ranges (Sidebar: max 400px, Support Panel: max 550px) to maintain structure on large displays.
- **Visual Feedback**: Integrated blueprint-style SVG indicators for layout settings to show exactly which UI segments are affected.
- **Consistency**: Linked Strategic Proposal Tray width to the "Support Panel Reach" setting, ensuring a unified investigative environment.

## [0.8.56-proto] - 2026-05-07
### Changed
- **Compact Strategy**: Aggressively reduced height and padding of main app header, navigation tabs, and zone headers in Compact Mode.
- **Structural Density**: Shrinked zone-specific icons and removed redundant sub-descriptions in compact view to maximize information surface area.
- **Global UI Uniformity**: Forced consistent compact overrides across all investigative zones (Evidence, Integrity, Intelligence).

## [0.8.55-proto] - 2026-05-07
### Changed
- **Interface Alignment**: Standardized all descriptive text widths to `max-w-xl` across the Intelligence & Economics zone for visual consistency.
- **Scale Calibration**: Finalized the font adjustment engine to ensure global inheritance across all nested UI components.

## [0.8.54-proto] - 2026-05-07
### Changed
- **Economics Clarity**: Rewrote the "Operational Budget" description to provide deeper context on tokenization, model selection, and unit economics.
- **Font Scale Hierarchy**: Standardized system font scale to a logarithmic 10-20px range (XS: 10px, S: 12px, STD: 14px, L: 16px, XL: 20px).
- **Settings UI**: Added explicit pixel-size labels to the System Font Scale buttons for maximum precision.

## [0.8.53-proto] - 2026-05-07
### Added
- **Global Font Scaling**: Added `extra-small` and `small` font options. Font scaling now affects all interface text via global CSS overrides for higher information density.
- **Vemetric Analytics**: Integrated opt-in telemetry for page views and function usage tracking for future stability and performance improvements.
### Refactored
- **Settings Consolidation**: Merged "Economics" and "Intelligence" settings into a unified "Intelligence & Economics" tab to streamline AI services configuration.
- **UX Refinement**: Cleaned up the "Interface & Context" tab and removed redundant sub-tab components.

## [0.8.52-proto] - 2026-05-07
### Fixed
- **Visual Scaling Engine**: Forced CSS overrides using `!important` and explicit targeting of Tailwind utility classes to ensure Compact Mode and System Font Scale are correctly applied across all components.
### Changed
- **Economics Gateway**: Added "AI Automation & Batching" controls to the Economics tab, allowing users to configure auto-verification delays (0-120s) for synthesized document batches.
- **Legacy Deletion**: Removed the "Bulk Processor Configuration" from Intelligence settings as it no longer reflects the current extraction architecture.

## [0.8.51-proto] - 2026-05-07
### Changed
- **Settings Zone Refactor**: Merged "Layout & Inertia" and "Display & Access" into a unified "Interface & Context" tab for streamlined configuration.
- **BYOK Identity Integration**: Removed redundant, unencrypted API key fields from System Configuration in favor of the localized, AES-GCM encrypted "Economics" auth gateway.
- **Interface Stability**: Resolved a UI glitch where Interface and Onboarding controls were incorrectly rendered within the Diagnostics tab.
- **Navigation Aerodynamics**: Updated sub-tab taxonomy to better reflect the system's operational pillars (Economics, Persistence, Intelligence, Environment, Diagnostics).

## [0.8.50-proto] - 2026-05-05
### Fixed
- **Prompts Restoration**: Recreated the missing AI prompt repository in `/src/shared/prompts/` to resolve build errors and restore full AI analytical capabilities (Extraction, Synthesis, Briefing).
- **System Stability**: Resolved "Failed to resolve import" errors in `geminiService.ts` by anchoring all neural instruction sets.

## [0.8.49-proto] - 2026-05-04
### Added
- **Accessibility Protocols**: Implemented global "Reduced Motion", "High Contrast", and "Font Scaling" (Standard, Large, Extra-Large) options in Project Control.
- **Display Density Control**: Introduced "Compact Mode" to maximize information visibility on high-density displays by reducing global padding and margins.

## [0.8.48-proto] - 2026-05-04
### Changed
- **Unified Zone Headers**: Standardized the scale, typography, and icon containers across Evidence, Intelligence, and Integrity zones for a cohesive architectural identity.
- **Architectural UI Consistency**: Migrated all zone sub-navigation to a two-tier, high-density layout using rounded-t-2xl tab geometry and unified spacing.

## [0.8.47-proto] - 2026-05-04
### Fixed
- **Tutorial Interaction**: Fixed the tutorial "Close" button by resolving pointer-event conflicts and increasing z-index visibility.
- **Copy Correction**: Fixed typo in the Nexus Map tutorial step description.

## [0.8.46-proto] - 2026-05-04
### Added
- **Integrated Document forensic viewer**: Re-implemented the lost forensic preview engine for archival records (PDF, Images, Transcripts).
- **Metadata Management Drawer**: Restored the ability to manually edit Record titles, categories, forensic dates, and security states.
- **Record Registry Audit Controls**: Integrated "Quick Preview" and "Edit Metadata" actions directly into the Evidence Record Registry table.
### Fixed
- **Evidence Ledger Layout**: Resolved a UI issue where the "Classification" field spanned excessively; restricted it to a high-density 128px column.
- **Ledger Scrolling**: Fixed a container overflow issue in the Entity Ledger that was preventing table scrolling on larger datasets.
- **Intelligence Tab Visibility**: Explicitly allowed the Intelligence zone to remain accessible in "AI Dormant" mode, fulfilling the privacy-first workflow requirement.

## [0.8.45-proto] - 2026-05-04
### Fixed
- **Navigation Persistence**: Resolved an issue where the Intelligence navigation button would disappear when AI support was disabled.
### Changed
- **Manual Interface Optimization**: Refined the "Manual Fact Acquisition" UI to prioritize archival metadata over AI-assisted fields when in Dormant mode.

## [0.8.44-proto] - 2026-05-04
### Changed
- **Privacy Mode (AI Kill-Switch) Resilience**: Updated the Intelligence zone to remain fully operational when AI support is disabled, transitioning from "Smart Capture" to "Manual Acquisition" mode.
- **Enhanced Manual Lead Capture**: Introduced high-fidelity manual acquisition forms for Records and Sources, incorporating deep methodology metadata (Box/Folder, Page Count, Provenance, Reliability, Access Method).
- **Synthesis Lab Filtering**: Dynamically filtered AI-dependent sub-tabs (Briefing, Proposals, FOIA Drafts) when AI is off, prioritizing the Network Nexus graph and Phase-Based Methodology protocols.
- **Dynamic Action Logic**: Adjusted the primary "Capture" pipeline to bypass neural extractions and commit records directly to the evidence ledger based on global settings.
- **Documentation Overhaul**: Synchronized `README.md`, `STRUCTURE.md`, and `AGENTS.md` with the new "Acquisition → Synthesis → Strategy" architectural model.

## [0.8.43-proto] - 2026-05-04
### Changed
- **Workflow Refactor**: Aligned the workbench with the "Acquisition → Synthesis → Strategy" lifecycle.
- **Intelligence Zone Restructure**: Created 'Information Capture' tab for all data entry; split 'Synthesis Lab' into 'Briefing' and 'Nexus'; unified 'Strategy' into 'Leads' and 'FOIA'.
- **Evidence Zone Standardization**: Replaced 'Record Repo' and 'Archival Sources' with high-density 'Record Registry' and 'Archival Registry' components; added 'Entity Ledger'.
- **Integrity Zone Centralization**: Renamed 'Entity Registry' to 'Entity Validation' and linked to the global Evidence Ledger to focus on diagnostic reconciliation.
- **Manual Entry Support**: Introduced full manual entry forms for Evidence Records and Archival Sources within the Information Capture interface.

## [0.8.42-proto] - 2026-05-04
### Changed
- **Unified Integrity Dashboard**: Fully merged "Strategic Intelligence" (Live Audit) metrics into the System Schema view.
- **Metric Integration**: Added Structural Health, Network Density, Nexus Leaks, and Hunches diagnostic cards to the Integrity header.
- **Cleaned Up Registry**: Removed redundant Analytics Panel from the Entity Registry to centralize logic.

## [0.8.41-proto] - 2026-05-04
### Changed
- **Integrity Redesign**: Merged "Live Audit" / "Verification Audit" into the "System Schema" tab for a unified integrity dashboard.
- **System Schema Enhancements**: Integrated Methodology Diagnostic and Structural Verification Parameters directly into the Schema view.
- **Record Repository Upgrade**: Standardized the search and filtering interface to match the high-fidelity registry pattern used across the system.
- **Enhanced Filtering**: Added a new "Format" filter to the Record Repo to quickly isolate PDF, IMG, and TXT assets.

## [0.8.40-proto] - 2026-05-04
### Added
- **System Schema Visualization**: Implemented a radar-style "Cognitive Composition" visualizer in the Integrity zone to map entity type distribution.
### Fixed
- **Lead Strat Scrolling**: Corrected viewport height constraints and overflow properties in the `LeadStrat` workbench, enabling smooth scrolling for long phase sequences and fields.
- **Sub-tab Consistency**: Standardized the `initialSubTab` property across the Intelligence zone components.

## [0.8.39-proto] - 2026-05-04
### Fixed
- **Build Resolution Fix**: Resolved a critical production build error where AI prompts were not being correctly resolved after the architectural refactor.
- **Resource Migration Finalization**: Completed the migration of the `prompts/` directory to `/src/shared/prompts/`, ensuring consistent internal state for the Gemini service.

## [0.8.38-proto] - 2026-05-04
### Changed
- **Architectural Refactor (Zones > Tabs > Components)**: Successfully re-organized the entire application into a hierarchical "Zone-based" architecture.
  - Relocated core workflows into `/src/zones/` (Intro, Map, Evidence, Integrity, Intelligence, Settings).
  - Standardized Tab-based routing within zones for cleaner user flows.
  - Centralized shared logic, hooks, types, and generic components into a unified `/src/shared/` directory.
- **Component Renaming & Standardization**: Standardized component names to match their functional zones (e.g., `CognitiveComposition` -> `SystemSchema`, `InvestigationBlueprint` -> `LeadStrat`, `RelationshipGraph` -> `NetworkNexus`).
- **Resource Consolidation**: Moved `prompts/` and shared services to the `shared/` directory to ensure consistent AI behavior across different modules.
- **Improved Import Resolution**: Systematic update of the import map across 15+ core files to ensure structural integrity post-migration.

## [0.8.37-proto] - 2026-05-04
### Added
- **Record Repository Ledger Refactor**: Overhauled the Document Record Repository (Source Registry) from a card-based grid into a high-density table layout targeted for deep audits.
- **Persistent Triple-Header Architecture**: Designed a 3-layer sticky control system to maintain operational context during high-volume document scrolling:
  - **Layer 1**: Sticky Unified Search & Global Sync Analytics (Inventory/Collisions).
  - **Layer 2**: Sticky Advanced Filter Toolbar (Security State & Collision Intel).
  - **Layer 3**: Sticky Data Ledger Headers with multi-column sorting.
- **Advanced Metadata Filtering**: Introduced specialized logic for isolating locked archival records and identifying domain collisions.
- **Sync Integration**: Integrated inline "Sync/Merge" unification controls directly into the repository ledger for faster record reconciliation.

## [0.8.36-proto] - 2026-05-03
### Added
- **Advanced Registry Controls**: Introduced a 3-layer sticky header system in the Global Entity Registry for persistent context during deep audits.
- **Semantic Filtering Suite**: Added specialized filters for Entity Health (Optimal vs. Issues) and Lifecycle State (Verified, Hunch, Locked, Unlocked) to the unified ledger.
- **High-Density Stats**: Integrated real-time filtering metrics (Total Scope vs. Filtered Results) directly into the registry control bar.
- **Visual Polish**: Refined the search interface with reactive focus states, improved typography, and an "Advanced Toolbar" for surgical data isolation.

## [0.8.35-proto] - 2026-05-03
### Fixed
- **Persistent Registry Navigation**: Re-engineered the UI hierarchy for the Global Entity Registry to enable locked Search and Filter controls within a native scrolling table container.
- **Header Synchronization**: Synchronized the control header and table column headers to remain pinned during deep vertical audits, improving navigational context.

## [0.8.34-proto] - 2026-05-03
### Fixed
- **Registry Table Syntax**: Corrected critical JSX syntax error in `RegistryTable` caused by missing container termination.
- **Icon Integrity**: Restored missing `SearchIcon` reference in the unified registry interface to prevent runtime crashes.

## [0.8.33-proto] - 2026-05-03
### Fixed
- **Registry Navigation persistence**: Refactored the Global Entity Registry to use a persistent sticky header container containing both the search interface and semantic filters.
- **Sticky Search interface**: Implemented sticky behavior for search inputs in both the registry ledger and navigation sidebar, ensuring controls remain accessible during deep vertical audits.

## [0.8.32-proto] - 2026-05-03
### Added
- **Sticky Registry Header**: Implemented high-performance sticky header for the Global Entity Registry, improving orientation during deep audit sessions.
- **Integrity Type Filtering**: Introduced a semantic filter in the registry table header to isolate specific entity types (Actors, Events, Documents) from the unified ledger.

## [0.8.31-proto] - 2026-05-03
### Fixed
- **Repository Table Persistence**: Fixed state reset logic in `DocsTab` to ensure the document list reappears after editing or adding records.
- **Image Previews**: Restored visual previews for images by preserving Data URL prefixes in the storage layer.
- **Bulk Upload Entity Mapping**: Enhanced bulk processor to create individual `document` nodes for each imported file, providing better visibility in the Entity Registry.

## [0.8.30-proto] - 2026-05-03
### Added
- **HEIC Image Support**: Integrated `heic2any` to automatically convert HEIC/HEIF images to JPEG during archival capture, ensuring visual compatibility across all audit panels.

## [0.8.29-proto] - 2026-05-03
### Changed
- **Side Audit Evolution**: Refactored the "Analytics Panel" (Live Audit) into a high-density top banner variant within the Entity Registry, optimizing vertical space for data auditing.
- **Image Support in Evidence**: Introduced visual document previews within the `NodePanel` anchored evidence list, allowing for rapid audit of original archival assets.
- **Structural Integrity Icons**: Added image-presence indicators to the `RegistryTable` to highlight entities anchored to visual documentation.

## [0.8.28-proto] - 2026-05-03
### Changed
- **Intelligence Layout Evolution**: Repositioned the "Strategic Intelligence" metrics and protocols into a unified horizontal banner at the top of the Lab view.
- **Enhanced Readability**: Main analytical workspace now utilizes optimized proportions (8/12 grid for primary synthesis) with a dedicated side context column for the live network snapshot.
- **Visual Polish**: Refined the "Neural Intent Probe" interface with larger touch targets and improved structural spacing.

## [0.8.27-proto] - 2026-05-03
### Improved
- **Synthesis Lab Overhaul**: Completely redesigned the Intelligence Lab with a 12-column technical grid, improved typography (prose-serif), and integrated network metrics.
- **Visual Balance**: Refined card structures, spacing, and interactive states for a more polished "investigator's workbench" aesthetic.
- **Typography & Readability**: Optimized the analytical briefing output with high-contrast serif typography and improved markdown rendering.

## [0.8.26-proto] - 2026-05-03
### Fixed
- **Undefined Symbol Fix**: Restored the missing `Key` icon import in `ProjectManagementTab` that was causing component crashes.
- **Subtab Navigation Stability**: Resolved a structural nesting error in the Project tab where the "Layout" section was accidentally trapped inside the "Settings" block.
- **Type Safety Reinforcement**: Fixed multiple TypeScript errors in `LabWorkbench`, `NodeEditor`, and `SourceCard` related to property access and type comparisons.
- **Resource Management**: Removed duplicate `Database` icon imports in the main navigation.

## [0.8.25-proto] - 2026-05-03
### Added
- **AI-Powered Node Resynthesis**: Introduced a "Smart Enhance" feature in the `NodeEditor` and `NodePanel` components. This allows investigators to regenerate node descriptions based on their connected network, linked evidence, and global project context via the Gemini API.
- **Customizable Layout Controls**: Implemented adjustable width settings for the main navigation sidebar and the right-side Node Insight panel.
- **Save Reminders**: Added a customizable notification icon (Bell, Save, Database, etc.) to the PROJECT tab that dynamically appears when unsaved changes exceed a threshold.
- **Intelligence Lab Refactor**: Re-engineered the `IntelligenceLab` component into a more modular `LabWorkbench` architecture, extracting `SourceCard`, `NodeEditor`, and `RelationshipGraph` for improved maintainability.

### Improved
- **Integrated Workbench UI**: Optimized the Intelligence Lab with an embedded `RelationshipGraph` for rapid structural review.
- **Settings UX**: Added a new "Layout" sub-tab in the Project Control Panel for centralized UI customization.

### Fixed
- **Build Integrity**: Resolved a missing export for `NODE_TYPES` in `constants.ts` that was blocking production builds.
- **Component Stability**: Fixed `AnimatePresence` duplication in `LabWorkbench`.

## [0.8.24-proto] - 2026-05-03
### Fixed
- **Runtime Stability**: Resolved a critical "Cannot read properties of undefined (reading 'filter')" crash in `SmartImportView`.
- **Defensive Data Handling**: Implemented comprehensive null/undefined guards for `nodes` and `edges` across `SmartImportView` and `SmartText` components to ensure resilience against malformed AI outputs or incomplete project states.
- **Search Robustness**: Added defensive guards to `project.nodes` filtering and finding logic within the Intelligent Capture Linking interface.

## [0.8.23-proto] - 2026-05-02
### Fixed
- **UI Consistency**: Resolved a width discrepancy in `DocsTab` grid items where cards with shorter titles appeared narrower than those with longer titles.
- **Improved Responsiveness**: Refactored `DocsTab` card footer to use `flex-wrap`, ensuring the "VIEW ORIGINAL" button remains visible and functional even on narrow screen dimensions.
- **Layout Robustness**: Standardized card height in the document repository grid using `flex flex-col h-full`, preventing layout misalignment between disparate document types.

## [0.8.22-proto] - 2026-05-02
### Fixed
- **State Restoration**: Fixed a critical issue where the document repository would incorrectly hide after canceling a document edit.
- **Layout Robustness**: Implemented truncation on document titles in the repository grid to prevent UI breakage with ultra-long filenames.
- **Full-Screen Logic**: Standardized the visibility of the workbench list view when exiting full-screen edit mode.

## [0.8.21-proto] - 2026-05-02
### Added
- **Integrated PDF Viewer**: Implemented a native PDF preview engine within the `DocsTab` modal, allowing investigators to audit original PDF assets directly without external downloads.
- **Enhanced Bulk Processor Diagnostics**: Added granular "Transition" and "Integration" logging to the Nexus Bulk Processor, providing real-time visibility into record-to-state synchronization.

### Changed
- **Bulk UI Refinement**: Redesigned the Bulk Processing Overlay with prominent "Background" and "Abort" controls for faster task management during deep archival ingestion.
- **Unified Ingestion Enforcement**: Formally disabled direct document uploads in `SourcesTab`, strictly routing all structural ingestions through the Intelligent Capture system for better data provenance.
- **Metadata Visibility**: Updated the PDF preview modal with dynamic title headers and refined attachment fallback states for non-previewable binaries.

### Fixed
- **Full-Screen Edit Polish**: Resolved a UI "ghosting" glitch where sidebar toggle controls remained partially visible or incorrectly positioned when transitioning between workspace modes.

## [0.8.20-proto] - 2026-05-02
### Fixed
- **UI Glitch (Full-Screen)**: Resolved an issue in `DocsTab` where the sidebar toggle "X" was visible during full-screen editing.
- **Toggle Visibility**: Sidebar toggle buttons are now automatically hidden in full-screen mode across all workbench tabs.

### Added
- **Global Full-Screen Edit**: Introduced consistent full-screen editing capabilities for `SourcesTab` and `ContextTab`.

### Changed
- **Unified Ingestion**: Formally removed direct file upload from `SourcesTab`, redirecting users to the centralized Intelligent Capture system for archival records.

## [0.8.18-proto] - 2026-05-02
### Added
- **Unified Capture Hub**: Consolidated all document and source ingestion into the Smart Capture Panel.
- **Ingestion Target Selection**: Added toggle to categorize uploads as either "Evidence Document" or "Archive Source".
- **Raw Record Bypass**: Introduced secondary option to save records without triggerring AI extraction.
- **External Archival Links placeholder**: Added "COMING SOON" section for PACER, NARA, and other external registry connections.
- **Refined Document UX**: Removed redundant upload fields from the Docs list, orienting the workflow towards the intelligent capture funnel.

## [0.8.17-proto] - 2026-05-02
### Added
- **Multi-File Selection**: Evidence repository now supports selecting multiple files simultaneously via the manual file picker.
- **Folder Ingestion**: Implemented support for directory-level ingestion (`webkitdirectory`), allowing users to import entire archival folders in a single action.
- **Integrated Bulk Processing**: Manual multi-file uploads now automatically trigger the parallel high-density AI extraction engine for efficient large-scale data capture.

### Fixed
- **Ingestion Stability**: Eliminated a critical crash case where malformed file handles or empty import textures would trigger `substring` errors on undefined objects.

## [0.8.16-proto] - 2026-05-02
### Fixed
- **Runtime Stability (Import Logic)**: Fixed a critical failure where the application would crash with "Cannot read properties of undefined (reading 'substring')" during document ingestion and AI analysis.
- **Defensive Data Handling**: Implemented blanket safety guards across all string manipulation functions (`substring`) within `geminiService`, `projectActions`, and UI components (`DocsTab`, `RegistryTable`, `NodePanel`, `ProposalTray`) to ensure resilience against malformed or empty data structures.
- **JSON Parse Reliability**: Hardened the AI response parser to gracefully handle truncated or invalid JSON outputs without crashing the ingestion pipeline.

## [0.8.15-proto] - 2026-05-02
### Added
- **OCR & Transcript Archiving**: Implemented persistent document transcripts. The system now captures, stores, and displays full extracted text alongside original media assets.
- **Evidence Export Suite**: Added one-click export for transcripts (.txt) and original archival assets to support investigations requiring offline portability.
- **Transcript Editing**: Users can now manually correct or refine AI-extracted transcripts directly within the Evidence record modal.

### Improved
- **Universal Ingestion Integration**: Updated Gemini extraction prompts to prioritize verbatim text capture across all supported file types (PDF, Images, MARCXML, etc.).

## [0.8.14-proto] - 2026-05-02
### Added
- **Bring Your Own Key (BYOK) Support**: Implemented a secondary API key override in the Project Management tab. Users can now provide their own Gemini API key to bypass system-level rate limits or validation errors.
- **Strategic Key Injection**: Refactored the Gemini service to dynamically prioritize user-provided keys across all analytical operations (extraction, proposals, synthesis, etc.).

### Improved
- **System Resilience Warnings**: Integrated specific error context and compliance disclaimers (TOS/Billing) within the API configuration panel to guide users during rate-limit scenarios.

## [0.8.13-proto] - 2026-05-02
### Added
- **Multi-Format Bulk Ingestion**: Implemented a comprehensive high-density ingestion engine supporting MARCXML, CSV, JSON, and multi-file batch uploads.
- **Nexus Bulk Processor Overlay**: Introduced a dedicated real-time status overlay for tracking large-scale ingestion progress, including error monitoring and cache-skipping visibility.
- **Intelligent Deduplication Cache**: Implemented SHA-256 content hashing to ensure the system skips already processed records, preserving API quota and preventing structural redundancy.
- **Processing Concurrency Control**: Added user-adjustable concurrency settings in the Project Control Panel to calibrate extraction speed against API rate limits.

### Improved
- **Structured File Parsing**: Added specialized parsers for Library/Archival standards (MARCXML) and generic data formats (CSV/JSON) in the investigation station.
- **Batch Processing Resilience**: Implemented `p-limit` for robust browser-side concurrency management during high-density analytical imports.

## [0.8.12-proto] - 2026-05-02
### Refactored
- **Domain-Driven Architecture**: Reorganized the global component structure into domain-specific modules (`layout`, `intelligence`, `workbench`, `tabs`, `integrity`) to improve project navigability and modular maintainability.
- **Import Normalization**: Systematically updated all component and service imports across the codebase to align with the new directory hierarchy.

### Fixed
- **Runtime Reliability**: Extended `toLowerCase` safety checks to `SmartImportView` and `ProposalTray` to eliminate remaining "undefined" property access crashes during data filtering and matching.
- **Boundary Corrections**: Updated `ErrorBoundary` path in `main.tsx` and corrected package-level resource referencing in `QuickStartTab`.

## [0.8.11-proto] - 2026-05-01
### Fixed
- **Runtime Stability**: Resolved `TypeError: Cannot read properties of undefined (reading 'toLowerCase')` by implementing robust null checks across `RegistryTable`, `SourceRegistry`, `EdgeManagerDrawer`, and `InvestigationBlueprint`.
- **URL Normalization**: Hardened `normalizeUrl` utility to gracefully handle undefined or malformed URI strings.

### Improved
- **Visual Identity**: Enhanced footer slogan in `QuickStartTab` with interactive highlights and decorative accents.

## [0.8.10-proto] - 2026-05-01
### Changed
- **Dynamic Versioning**: Updated the `QuickStartTab` footer version tag to pull directly from `package.json`, ensuring consistency across the application.
- **Architectural Improvements**: Enabled JSON module resolution in `tsconfig.json` to facilitate easier metadata access in frontend components.

## [0.8.9-proto] - 2026-05-01
### Refactored
- **Integrity Workbench Modularity**: Successfully refactored the monolithic `IntegrityWorkbench` component into a set of specialized, modular sub-components (`RegistrySidebar`, `RegistryTable`, `SourceRegistry`, `EntityEditorDrawer`, `EdgeManagerDrawer`).
- **Architectural Cleanup**: Formalized property interfaces for all integrity components and centralized state management in the workbench container, improving maintainability and component isolation.
- **Improved Data Flow**: Standardized event handlers for node/source merging and entity lifecycle management across the new modular architecture.

## [0.8.8-proto] - 2026-05-01
### Changed
- **Development Guidelines**: Updated `AGENTS.md` to formally prioritize security-first coding and architectural modularity. Future work will adhere to a modular sub-component pattern to ensure long-term maintainability.

## [0.8.7-proto] - 2026-05-01
### Added
- **Registry Sorting**: Implemented dynamic ascending/descending sorting for all entity registry columns (Status, Identification, Integrity, Health, Convergence).
- **Cognitive Distribution in Registry**: Replaced the legacy density block with the new Cognitive Composition bar in the registry sidebar for consistent analytical views.

## [0.8.6-proto] - 2026-05-01
### Added
- **Analytical Distribution Bar**: Implemented a "Cognitive Composition" visualizer in the Integrity Audit view. This bar dynamically partitions based on entity type volume, providing instant structural context.
- **Color-Coded Registry**: Integrated the map's visual color system into the Global Registry. Entity labels now feature a color-coded partitioned underline, and type badges are fully color-synced for improved cognitive association.

## [0.8.5-proto] - 2026-05-01
### Improved
- **Integrity Workbench Layout**: Significantly compacted the analytical registry table. Reduced horizontal cell padding and implemented pill-style formatting for the Core Integrity column to prevent crowding of action buttons on smaller viewports.
- **Data Density**: Refined "Identification" and "Health State" columns with enhanced truncation and simplified status labels for better readability in high-density views.

## [0.8.4-proto] - 2026-05-01
### Fixed
- **Environment Stability**: Implemented global error filters in `main.tsx` to suppress benign Vite WebSocket connection errors and unhandled rejections caused by disabled HMR in the sandboxed preview environment.

## [0.8.3-proto] - 2026-05-01
### Added
- **Navigation Preferences**: Added a new "Jump to Map on Selection" toggle in the Control Panel. By default, selecting a node in the Intelligence Lab now opens its details in the panel *without* forcing a switch to the Map tab, allowing for more focused review workflows.
### Fixed
- **App Controller Logic**: Global inspection actions now respect project-level interface preferences for a more consistent user experience.

## [0.8.2-proto] - 2026-05-01
### Refactored
- **Proposal Lifecycle UI**: Extracted `ProposalTray` card types into dedicated sub-components (`NodeProposalCard`, `MergeNodesCard`, etc.) for significantly improved code maintainability and layout predictability.
### Enhanced
- **Interactive Inspect**: Clicking source or target entity labels within any AI Proposal card (collapsed or expanded) now instantly opens the Node Panel to inspect record details before approval.
### Fixed
- **UI Redundancy**: Removed duplicate "Edit Details" triggers on Merge Node cards to declutter high-density proposal views.

## [0.8.1-proto] - 2026-05-01
### Added
- **Intelligent Capture Linking**: Users can now manually link extracted nodes in the "Smart Import" view to existing "Source of Truth" entities. This enables manual merging of AI-extracted data into existing records even when labels don't perfectly match (e.g., partial names).
### Fixed
- **Identity Consistency**: Manual links in Smart Import now propagate to the final project state, ensuring that descriptions and edges are correctly attributed to the pre-existing node ID rather than creating duplicates.

## [0.8.0-proto] - 2026-05-01
### Added
- **Manual Node Linking**: Users can now manually bind a "Create Node" proposal to an existing "Source of Truth" entity. This resolves identity gaps where AI extraction might miss subtle name variations (e.g., missing middle names).
- **Identity Propagation**: Manual links automatically re-route all related pending proposals (edges, evidence) in the tray to the existing node ID.
### Enhanced
- **Identity Governance UI**: Proposals linked manually are now identified with a distinct "MANUAL REF" badge and color-coding in the Proposal Tray summary.
- **Merging Support**: `approveProposal` service updated to handle `linkedId` as a priority for merging new AI descriptions into existing project nodes.

## [0.7.9-proto] - 2026-05-01
### Fixed
- **Runtime Stability**: Hardened multiple UI and service components against `substring` calls on undefined values. Specifically protected `ProposalTray`, `App`, `projectActions`, and `geminiService` from crashing when processing nodes or documents with missing metadata (e.g., titles or descriptions).

## [0.7.8-proto] - 2026-05-01
### Added
- **Source of Truth Enforcement**: Strengthened AI extraction prompts to strictly prioritize existing entities. The model is now explicitly instructed to reuse canonical labels from a provided 'Source of Truth' list rather than creating document-specific duplicates.
- **Reference Awareness in UI**: The Proposal Tray and Smart Import review now proactively detect matches against existing project nodes (including Name Variants) and display a clear "REFERENCE" or "SOURCE OF TRUTH MATCH" badge.
### Enhanced
- **Deduplication Logic**: Updated `SmartImportView` and `ProposalTray` to utilize the project's `nameVariants` mapping for more robust identity reconciliation before commitment.
- **Contextual Awareness**: Improved the way existing entities are presented to the Gemini model, using a structured list that emphasizes their "Source of Truth" status.

## [0.7.7-proto] - 2026-05-01
### Added
- **Source Registry Core**: Introduced a new archival control center in the Integrity Workbench for global source management. Analysts can now audit all extracted URLs, emails, and documents in a unified interface.
- **Manual Source Unification**: Implemented a "Merge Mode" for archival records, allowing analysts to manually select and collapse duplicate sources that lack exact URL matches.
### Enhanced
- **Extracted Link Aerodynamics**: The extraction engine now proactively reuses existing source records matching normalized URLs, preventing duplicate sprawl during high-density Intel capture.
- **Record Lockdown Toggle**: Exposed the "Lock Down" protection directly in the Entity Registry and Source Registry list views for immediate structural safeguarding.
- **Deduplication Intelligence**: Upgraded the Smart Import engine to check for existing `nameVariants` and fuzzy labels during commitment, ensuring a cleaner investigation map.
### Fixed
- **Mobile Navigation Stability**: Resolved usability issues in the mobile navigation tray by fixing icon toggles and ensuring the project title does not overflow available screen width.

## [0.7.6-proto] - 2026-04-30
### Added
- **Collision Hub**: Implemented a state-driven resolution menu for URL duplicates. Analysts can now explicitly choose which record to retain as the "Canonical" source during a merge.
- **Deep Referential Unification**: Enhanced the merge engine to globally sweep all Investigative Entities and Research Documents, repointing metadata citations to the surviving source record.
### Enhanced
- **Evidence UI Polishing**: Improved visual hierarchy for Source Cards, including specialized visual treatments for Archival URLs, Correspondence Logs, and Document Uploads.
- **Link Aerodynamics**: Enacted style changes to source links for better accessibility and distinct hover states.

## [0.7.5-proto] - 2026-04-30
### Added
- **Node Integrity Lockdown**: Implemented a "Lockdown" feature for investigation entities. Analysts can now protect specific nodes from accidental deletion, modification, or merging via the Registry Editor and Advanced Drawer.
- **Source Collision Management**: Optimized the Record Repository to detect and resolve duplicate sources with minor differences (protocol, casing, www.).
### Fixed
- **Navigation Aerodynamics**: Removed redundant text labels and "bullet icons" from the main navigation to prioritize clean, high-fidelity SVG iconography.
- **Mobile Menu Accessibility**: Fixed the positioning and visibility of the mobile navigation tray, ensuring it clears the optimized header.
- **Project Name Adaptability**: Enhanced the case input responsiveness to prevent horizontal overflow on small screens while maintaining accessibility to the Progress indicator.
- **UI Consistency**: Systematically removed text-based bullet points (`•`) across the Quick Start guide, Analysis Lab, and Project Control components, replacing them with modern structural dividers.

## [0.7.4-proto] - 2026-04-30
### Enhanced
- **Mobile Header Optimization**: Reduced branding footprint in phone/landscape views to maximize working area.
- **UI Consistency**: Replaced rotated plus with standard "Menu" icon for mobile navigation.

## [0.7.3-proto] - 2026-04-30
### Added
- **Mobile Adaptive Header**: Implemented a stacked header for small screens that preserves the project title and adds a compact blueprint progress indicator.
### Fixed
- **Mobile Navigation Overlay**: Resolved a visibility issue where the mobile dropdown was being clipped by parent overflow. Migrated to `fixed` positioning with enhanced `z-index` layering.
- **Header Responsiveness**: Fixed horizontal overflow issues by introducing responsive scaling for the case title input and stats indicators.
- **UI Polish**: Fully removed redundant text-based symbols from navigation items, enforcing a clean SVG-only iconography.

## [0.7.2-proto] - 2026-04-30
### Added
- **UI Clarification**: Removed redundant text-based icons (emojis/symbols) from navigation labels, prioritizing clean Lucide SVG icons.
### Fixed
- **Source Merging**: Resolved an event propagation issue that prevented the GitMerge button from firing. Added an "animate-pulse" state to highlight duplicate archival candidates.
- **Navigation Layout**: Optimized mobile navigation labels to display full text without symbol truncation.

## [0.7.1-proto] - 2026-04-30
### Added
- **Archival Consolidation (Merge)**: Introduced a "Merge Source" feature in the Record Repository. Analysts can now collapse duplicate archival records, automatically migrating all linked entity anchors to the canonical entry.
- **URL Normalization Engine**: Implemented a robust URL sanitization layer that ignores protocol (http/https), casing, `www.` prefixes, and trailing slashes during deduplication.
### Enhanced
- **Duplicate Detection**: The Record Repository now proactively highlights potential archival overlaps with a reactive "Merge" (GitMerge) action on record cards.
- **Extraction Accuracy**: AI-driven "Nexus Links" extraction now respects normalized URL uniqueness, significantly reducing noise in the source log.

## [0.7.0-proto] - 2026-04-30
### Added
- **Record Integrity Engine**: Implemented cross-referenced deduplication systems for all investigation inputs.
- **Source Deduplication**: "Nexus Links" extraction now automatically filters existing archival URLs and email threads, preventing redundant record creation.
- **Smart Merge Imports**: AI extractions now reconcile identities before committing. If a relationship or entity already exists, the system merges the new evidence into existing node descriptions rather than creating duplicates.
- **Manual Input Validation**: Sources Tab now prevents manual entry of duplicate archival URLs or correspondence subjects.

## [0.6.9-proto] - 2026-04-30
### Added
- **Investigation Metadata Expansion**: Added advanced metadata fields for Documents (Box/Folder, Page Count, Language, Sensitivity) and Sources (Provenance, Reliability, Access Method).
### Enhanced
- **Workbench UI Refinements**: Defaulted Record Repository to compact list view and optimized form layout with description fields positioned for better flow.
- **State Stability**: Resolved React component warnings by ensuring all investigation inputs are strictly controlled with empty initial states.

## [0.6.8-proto] - 2026-04-30
### Added
- **Intelligence Depth Control**: Introduced a new system setting to adjust the "Fixed 8" result limit. Users can now calibrate the number of extracted entities and analytical proposals (range: 4 to 20).
- **Dynamic Prompt Tokenization**: Updated the underlying AI prompts to respect user-defined extraction limits, optimizing token usage for high-complexity records.

## [0.6.7-proto] - 2026-04-30
### Added
- **Dynamic Heatmap Synthesis**: The Nexus Map heatmap now automatically detects "Gap" type nodes as high-priority hunches, ensuring structural silence is visible even without explicit placeholder flags.
- **Enhanced Map Controls**: Refined the visual states for the Heatmap toggle and Legend filters, adding reactive glows and better contrast for active layers.
### Enhanced
- **Visual Vocabulary**: Updated map legends to clarify the distinction between "Hunches" (unverified nodes) and canonical entities.
- **Node Opacity Logic**: Fine-tuned heatmap dimming to 15% for background nodes, making "Gap" nodes significantly more prominent for analytical focus.

## [0.6.6-proto] - 2026-04-30
### Added
- **Onboarding Journey**: Implemented a spotlight-based tutorial walkthrough (`TutorialManager`) that triggers on first load to guide users through the 3-Zone architecture.
- **Zone Insights**: Added interactive "Info" overlays to each major zone (Evidence, Integrity, Intelligence) providing deep-dives into operational methodology and structural logic.
- **System Configuration**: Introduced a new "Settings" sub-tab in the Project Control Panel for advanced UI customization.
- **AI Kill-Switch**: Implemented a global setting to completely disable AI features (Gemini API calls), allowing for 100% manual, high-privacy investigations.
### Enhanced
- **Dynamic Interface Control**: Analysts can now hide or rearrange main navigation tabs directly from the project settings.
- **AI-Aware Navigation**: The interface now dynamically filters out AI-dependent sub-tabs (like Smart Capture and Synthesis Lab) when AI is disabled.

## [0.6.5-proto] - 2026-04-30
### Enhanced
- **Contextual Persistence**: Implemented a sticky header in the `NodePanel` side menu, ensuring entity labels and navigation controls remain visible during deep evidence audits.
- **Methodology Revamp**: Redesigned the `QuickStart` interface to reflect the "3-Zone Architecture" (Evidence, Integrity, Intelligence), aligning the onboarding experience with the underlying investigative methodology.
- **Improved Scrollytelling**: Refined the visual rhythm of the QuickStart guide with high-fidelity iconography and clear zone-based progression for analysts.

## [0.6.4-proto] - 2026-04-30
### Enhanced
- **Smart Connection Search**: Replaced standard dropdowns with searchable input fields for establishing Nexus Links in both the `NodePanel` and `IntegrityWorkbench`.
- **Searchable Relationship Mapping**: Analysts can now rapidly filter through large entity sets by name to create relational connections.
- **Relational Manager UX**: Refined the Relational Link Manager with automatic clearing of search states and immediate visual feedback on link creation.

## [0.6.3-proto] - 2026-04-30
### Enhanced
- **Contextual Connection Editor**: Integrated relational and evidence management directly into the `NodePanel` side menu.
- **Relational Toggling**: Analysts can now rapidly establish or remove "Nexus Links" (edges) to other entities directly from the preview pane.
- **Evidence Anchoring**: Added quick-toggle buttons for linking existing project sources to investigated entities without switching tabs.
- **Improved Map Workflow**: Streamlined the investigation process by keeping connection tools available in the context of the map and document views.

## [0.6.2-proto] - 2026-04-30
### Fixed
- **Entity Registration Loophole**: Resolved a critical ID collision bug where new entities were being assigned the literal string 'NEW' instead of a UUID, preventing successful registration.
- **Improved Registry Feedback**: Implemented a localized notification system (toasts) within the Registry Editor to provide immediate confirmation for audit updates, registrations, and nexus link establishment.
### Enhanced
- **Regulatory Integrity Audit**: Introduced a specialized methodology check for "Washington state laws" and legal frameworks (RCW/Statutes) to ensure they are properly anchored to documentary evidence and relational context.
- **Evidence Anchor Integration**: Added an interactive "Existing Document Selector" to the Registry Editor, allowing analysts to rapidly link entities to established project sources with a single click.

## [0.6.1-proto] - 2026-04-30
### Enhanced
- **Registry Editor Fields**: Extended the Advanced Registry Editor to support all `NodeData` fields, including tags, temporal dates, confidence levels, event types, and sentiment tones.
- **Relational Manager UX**: Re-prioritized the 'Relational Link Manager' by moving the 'Establish New Link' interface to the top of the drawer for faster relationship mapping.
- **State Hygiene**: Hardened state resetting logic in `IntegrityWorkbench` to prevent field contamination during batch entity registration.

## [0.6.0-proto] - 2026-04-30
### Refactored
- **Centralized Node Management**: Migrated all node and edge editing logic from the map-based `NodeExplorer` modal to the `Entity Registry` in the `Integrity` tab.
- **Unified Navigation**: Updated the map sidebar (`NodePanel`) and "Node Explorer" button to redirect users to the Registry for advanced entity updates and registration.
- **Architectural Cleanup**: Removed redundant `NodeExplorer` component and simplified global state by eliminating map-specific modal toggles.
- **Advanced Registry Editor**: Integrated a full-screen drawer in `IntegrityWorkbench` for deep entity auditing, identity reconciliation, and source management.

## [0.5.18-proto] - 2026-04-30
### Fixed
- **Stable React Keys & Collision Prevention**: Systematically implemented `crypto.randomUUID()` across the entire investigation state (Nodes, Sections, Sources, Documents, Proposals, Logs) to eliminate "duplicate key" errors and ensure structural integrity during complex merges and imports.
- **SmartImportView Syntax Recovery**: Resolved a critical syntax error and removed redundant interface definitions in `SmartImportView.tsx`.
- **Node Collision Safeguards**: Hardened ID generation in `NodeExplorer` and `App.tsx` log handlers to prevent collisions during batch entity creation.
- **Improved UI Stability**: Standardized keying patterns for analytical synthesis results and methodology audit ledgers.

## [0.5.17-proto] - 2026-04-30
### Fixed
- **Proposal Editing**: Fixed the "Edit Details" link in `ProposalTray` which was failing due to state persistence issues.
- **Inline Editor Sync**: Corrected `ProposalTray` save logic to ensure root fields like `justification` and `reasoning` are properly persisted at the top level of the proposal object.
- **Nexus Explorer State**: Fixed a bug in `NodeExplorer` where clicking "Edit Details" from the `NodePanel` would not switch the explorer to the appropriate 'Modify' view mode.
### Added
- **Extended Proposal support**: Added inline editing fields for `attach_evidence` and `promote_placeholder` proposal types.
- **Event Propagation Guard**: Added `stopPropagation` to proposal action links to prevent accidental UI toggles.

## [0.5.16-proto] - 2026-04-30
### Added
- **Diagnostic Ledger**: Implemented a central logging system in `System Diagnostics` tab to track merges, audit calls, and manual node updates.
- **Node Protection**: Enforced `isLocked` logic to disable merging, retiring, or deleting protected nodes in both `IntegrityWorkbench` and `NodeExplorer`.
- **System Trace**: Enhanced the diagnostics view to include trace details and system-level event logs alongside AI thought patterns.

## [0.5.15-proto] - 2026-04-30
### Changed
- Removed redundant project name input from the Neural Registry / Integrity Workbench header.
- Fixed missing "Manual Sources" field in the Node Explorer editor.
- Added preliminary support for linking existing evidence documents directly within the Node Explorer edit form.

## [0.5.14-proto] - 2026-04-30
### Changed
- Centered the project/case name input field in the header for a more balanced layout using a three-column flex structure.

## [0.5.13-proto] - 2026-04-30
### Changed
- Moved the search component from the header into the navigation bar for better space utilization.
- Increased the maximum width of the case/project name input field in the header.
- Separated state handling for navigation search and the OmniSearch command palette to prevent UI conflicts.

All notable changes to this project will be documented in this file.

## [0.5.12-proto] - 2026-04-30
### Added
- **Master Node Priority**: Introduced "Locked" and "Master" status for entities, allowing investigators to designate definitive sources of truth.
- **Entity Resolution Engine**: Added a "Merge" feature to deduplicate entities while preserving all relational data and source anchors.
- **Relocated Global Search**: Moved investigative search from the registry header to the navigation sidebars for a more focused workflow.
- **Dynamic Case Identification**: Added a persistent Case Name input in the main controller header for better project context.

## [0.5.11-proto] - 2026-04-30
### Fixed
- **Stable React Keys**: Replaced unstable array indices with unique, stable IDs across all investigative maps (Audit, Registry, Phases) to resolve rendering collisions and "duplicate key" errors.

## [0.5.10-proto] - 2026-04-30
### Added
- **Diagnostic Remediation Ledger**: Implemented a deep-dive audit view that lists every entity failing a structural check (e.g., missing sources, isolation) with specific "Structural Fix" suggestions.
- **Automated Health Checks**: Added a new "Entity Resolution" check to automatically detect potential duplicate identities across the investigative map.
- **Entity Health Registry**: Upgraded the Registry tab with real-time health badges, making it a live dashboard for entity integrity.

## [0.5.9-proto] - 2026-04-30
### Fixed
- **Runtime Crash in IntegrityWorkbench**: Fixed "Cannot read properties of undefined (reading 'map')" by adding null guards for phase examples.

## [0.5.8-proto] - 2026-04-30
### Changed
- **Optimized Phase Content Layout**: Moved "Linked Entities" to the bottom of the phase view to prioritize manual investigation input fields at the top of the workspace.

## [0.5.7-proto] - 2026-04-30
### Changed
- **Reverted Phase Navigation**: Swapped the accordion-style blueprint for a more efficient phased sidebar navigation to reduce scrolling and better utilize desktop width.
- **Enhanced Phase Workspace**: Improved the visual hierarchy of the active phase view, including larger text areas and clearer headers.

## [0.5.6-proto] - 2026-04-30
### Added
- **Refined Integrity Workbench**: Integrated high-fidelity methodology logic into the "Blueprint" and "Integrity" (Verification Audit) tabs.
- **Structural Entity Linking**: Added visual indicators for nodes linked to specific investigation phases and parameters.
- **Enhanced Verification Diagnostic**: Implemented a detailed audit system with impact assessment, logic divergence tracking, and AI-powered case synthesis.
- **Neural Case Briefing**: Integrated Gemini-powered structural synthesis directly into the Integrity tab.

### Changed
- **Navigation Centering**: Centered the four primary investigation tabs (Map, Evidence, Integrity, Lab) for better balance.
- **Case Identity Refinement**: Updated Case Name input with a serif, high-fidelity font and increased character capacity.
- **Map Defaults**: Set "Static Mode" (skip physics animation) as the default map state for faster interactions.

## [0.5.5-proto] - 2026-04-30
### Changed
- Pinned the Quick Start tab to the left side of the navigation bar for persistent access.
- Refined Case Name input styling: decreased font size and increased maximum width for better readability and longer names.

## [0.5.4-proto] - 2026-04-30
### Added
- Implemented "Entity Registry" sub-tab in the Integrity Workbench, providing a flat list of all nodes with search and status indicators.
- Added "Static Layout" option to Graph View to skip physics animations and see instant layout updates.

### Changed
- Decoupled Node Panel (Sidebar Menu) from the Map tab, making it a global investigation sidebar visible across all primary tabs.
- Centered the main navigation tabs for improved visual balance.
- Updated node selection logic to preserve tab context rather than forcing a jump to the Map.

## [0.5.3-proto] - 2026-04-30
### Changed
- Updated evidence-to-nexus shortcut to target the Map tab's Node Explorer sidebar instead of the Integrity workbench.

## [0.5.2-proto] - 2026-04-30
### Added
- Extracted `Navigation` into a dedicated component for better modularity.
- Added direct access to Node Nexus (Integrity tab) from the Evidence Workbench header.
- Implemented potential duplicate filtering in the Node Explorer merge tool to streamline entity convergence.

### Changed
- Refactored `App.tsx` layout to use the new `Navigation` component.
- Improved sidebar navigation with pinned Project tab and structural dividers.
- Refined Responsive navigation for mobile and desktop views.

## [0.5.1-proto] - 2026-04-30
### Added
- Created `useProjectStorage` hook to manage IndexedDB persistence and change tracking.
- Created `projectActions` service to centralize graph and project state mutations.
- Created `fileHandlers` utility for generic file/text extraction (DOCX, multi-modal).
- Extracted `SearchResults` into a dedicated component.

### Changed
- Modularized `src/App.tsx` by moving complex handlers and utility functions into dedicated files.
- Updated `package.json` versioning to synchronze with prompt updates.
- Simplified `App.tsx` state management using custom hooks.
- Refined file import flow to use shared utility logic.

## [0.5.0-proto] - 2026-04-30
### Added
- Migrated Smart Import to Evidence Workbench.
- Implemented Proposal side-tray to prevent jarring context switches.
- Defined the 3 primary zones: Nexus Core, Evidence Station, Intelligence Lab.

### Fixed
- Corrected Gemini API handling for Base64 document analysis.
