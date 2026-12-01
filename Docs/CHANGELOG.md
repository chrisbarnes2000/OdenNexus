# Changelog

## [0.6.6] - 2026-11-30
### Added
- **Origins, Attribution & Lineage Monograph (`#origins`, `/origins.html`)**: Added an in-app editorial broadsheet view and standalone static `/origins.html` page documenting **Kayla Glass (RedLotus)'s** original **ODEN (`Observational Diagnostic Entry Network`)** name, acronym, investigative methodology and computational framework (`unverifiableonline.com`, `odensystem.com`), **ODEN-AI** (`oden-ai.com`, public-facing platform in final pre-launch development with nonpublic codebase independent of Nexus), `"Present, don't conclude"` human-first AI rule, March 2026 confirmed independent use in AI industry research alongside inquiries regarding human trafficking and OSINT applications, and Christopher Barnes's 2025–2026 justice-system motivation driving ODEN Nexus (`2026–Present`, `"Nexus"` derivative) extensions.
- **Mirror Review Editorial Redlines & Starter Agreements**: Published surgical drop-in edits (including the Cover Story p. 6 `"Across the ventures I've founded and the platforms I've helped extend, there is a common thread"` quote update) and expanded callout boxes for the Cover Story and CXO drafts (`Docs/PublicRelations/MIRROR_REVIEW_REDLINES_AND_CALLOUTS.md`), portable `BarnesVentures.site` portfolio copy (`Docs/PublicRelations/BARNESVENTURES_PORTFOLIO_COPY.md`), collaborator replies (`Docs/Social/Drafts/RedLotus_Reply_2_and_Agreements.md`, `RedLotus_Reply_3_Confirmation.md`), and three starter governance/licensing drafts in `Docs/Agreements/`.

### Security
- **Full Dependency Vulnerability Remediation (22 Advisories Resolved)**: Updated direct and transitive packages across `package.json` and `package-lock.json` to patched, non-breaking releases (`npm audit` verified at 0 vulnerabilities):
  - **Document & XML Parsers**: Upgraded `fast-xml-parser` (`5.8.0` → `5.12.1`) and `mammoth` (`1.12.0` → `1.13.0`), resolving `@xmldom/xmldom` (`0.8.11` → `0.8.15`) injection and quadratic DoS advisories.
  - **Backend & AI SDK Transitives**: Resolved `protobufjs` (`7.6.6`), `proxy-addr` (`2.0.8`), `body-parser` (`1.20.9`), `qs` (`6.16.2`), `ws` (`8.23.1`), and eliminated vulnerable `rimraf`/`glob`/`minimatch`/`brace-expansion` chains via `@google/genai` (`^1.52.0`) lockfile refresh.
  - **Build & CSS Toolchain**: Aligned `vite` (`6.4.6`), `tsx` (`4.23.15` / `esbuild` `0.28.2`), `postcss` (`8.5.34`), `nanoid` (`3.3.20`), `browserslist` (`4.29.6`), `baseline-browser-mapping` (`2.11.40`), `source-map-js` (`1.2.4`), and `@babel/core` (`7.29.16`).

### Changed
- **Direct Footer Attribution Routing (`Footer.tsx`, `QuickStart.tsx`)**: Updated the persistent application footer and Quick Start attribution trigger (`Kayla Glass (RedLotus)`) to navigate directly to the in-app **Origins & Lineage** view (`#origins`), surfacing development history, feature-level attribution, and links to all three official platforms in one click.
- **Release Packaging**: Bumped project version from `0.6.5-proto` to `0.6.6` across `package.json`, `README.md`, `public/llms.txt`, and release changelogs for automated `v0.6.6` tagging.

## [0.6.5-proto] - 2026-09-21
### Added
- **RapportVerse Alignment Zone (`#rapportverse`)**: Established a dedicated sovereign trust topology bridge connecting ODEN evidentiary graphs with RapportVerse (`https://rapprt.space`).
- **Concentric Trust Orbits**: Interactive radial radar visualizer projecting case entities across Intimates, Allies, Extended Network, and Periphery orbits.
- **David Maister Trust Equation Engine**: Real-time qualitative calculator evaluating Credibility, Reliability, Intimacy, and Self-Orientation to determine Trust Quotients ($T$).
- **Neurodivergent Ergonomics & Sensory Calm**: Integrated soft emerald reading filter (`#0d1611`), Double Empathy guides, and object permanence scaffolding.
- **Topology Sync & Export**: One-click `.json` interchange payload formatter for seamless network sharing with RapportVerse.
- **Public Relations & HCI Suite**: Published bilateral partnership charter (`PARTNERSHIP.md`), living brand brief (`BRAND_BRIEF.md`), developer guide (`DEVELOPER_GUIDE.md`), and neurodivergent accessibility standards (`HCI_GUIDELINES.md`).

## [0.6.4-proto] - 2026-05-20
### Added
- **Premium Timeline Control**: Added user-controlled playback speed (0.7x to 5.0x) for the Temporal Playback Engine, restricted to Pro and Enterprise tiers.
- **Budget & Limit Boosting**: Integrated automated monthly budget limit increases (from $5 to $500/$2500) based on active premium license activation.
- **Premium Operations UI**: Expanded `PremiumSettings` console with dedicated panels for Timeline Speed and AI Credit/Limit management.

## [0.6.3-proto] - 2026-05-19
### Added
- **Temporal Playback Engine**: Constructed a fully featured play/pause/restart automation loop for chronicling historical events. Includes a dynamic vs. static edge filtering toggle to control whether relationship networks filter chronologically or remain fully visible, corrected to strictly render relationship links only if both endpoints are currently active on the timeline.
- **Scroll & Viewport Boundaries**: Integrated coordinates threshold protection utilizing dynamic bounding box constraints calculated from active nodule coordinates and screen scale. Restricts scroll wheel zooming between `0.15x - 3.0x` and locks the canvas coordinates within a tight 300px padded margin from the active node coordinates.
- **Background Tap Re-centering**: Activated the double-click (`onDblClick`) and double-tap (`onDblTap`) gestures on empty canvas areas and grid-lines to restore map boundaries natively via `fitToScreen`.
- **System Operations Hub**: Upgraded the standard changelog modal in `QuickStart.tsx` into an advanced multi-pane Operations & Maintenance Console. Contains a live Briefing Log, an interactive Kanban Milestone Board, and a QA Diagnostics Feedback editor.
- **Trace Feedback Optimizer**: Built an interactive GitHub Issue pre-compiler inside the operations modal. Packs description, severity tags, and a transparent debug payload into a preconfigured URL that launches the repository's issue creation page with no API keys or local storage permissions needed.
- **Transparent Telemetry Toggle**: Synchronized live project statistics (e.g. nodes, edges, docs counts, diagnostics states) directly within the feedback console, linked to the globlal 'Vemetric Analytics & Transparency' opt-in config.
- **rAF-Based Spotlight Tracking**: Refactored the coordinate tracking within `TutorialManager.tsx` to utilize a high-performance, smooth, continuous `requestAnimationFrame` (rAF) loop. The tracker adjusts instantly to layout transitions, side-pane animations, and smooth container scrolls with zero jitter.
- **Onboarding Visual Polish**: Sanitized obsolete, raw character fragments from tutorial card descriptions and aligned display items with standard Lucide graphics.

## [0.6.2-proto] - 2026-05-17
### Added
- **Legal & Judicial Framework**: Introduced new `NodeType` classifications for `prosecution`, `defense`, `judge`, and `authority`, with specialized color schemes for formal structural mapping.
- **Authority Title Parsing**: Implemented automated detection of legal and jurisdictional titles (e.g., Judge, District Attorney, Detective) to streamline entity role classification during registry entry.
- **Adaptive Type Inference**: Enhanced the real-time entity editor with predictive role logic that suggests structural types based on narrative context and identifier labels.

## [0.6.1-proto] - 2026-05-17
### Added
- **Temporal Precision Engine**: Enhanced `sanitizeTemporalDate` with high-precision `YYYY-MM-DD` extraction supporting textual months (e.g., "October 14, 2022") and underscore-ISO fallback patterns (`YYYY_MM_DD`).
- **Tactical Identity Strategies**: Integrated the refined resolution suite (Hard Merge, Alias Routing, Identity Linking, Verified Distinct) directly into the `EntityLedger` merge interface.
- **Temporal Anchor Sync**: Launched a diagnostic synchronization tool in `EntityLedger` to automatically ground isolated entities in time and upgrade chronological depth across the registry.
- **Automated Chronological Healing**: Enabled "Sync Temporal Anchors" as a global Quick Fix for Chronological Depth failures within the investigative `RemedyWizard`.
- **Actor Equality Protocol**: Introduced Person-centric type mapping in `IdentityManager` to treat Suspects, Victims, Witnesses, Family, and Defendants as compatible identities, reducing redundant entity creation.
- **Dedicated Defendant Support**: Added `defendant` as a core `NodeType` with specific legal-focused UI representation (crimson grounding).

### Fixed
- **Identity Fragmentation**: Updated extraction methodology to prioritize identity convergence across varying person roles (e.g., Suspect vs Witness).
- **Date Parser Limitations**: Expanded coverage for various date formats encountered in raw narrative evidence, reducing the "Identity Hub" grounding failures.

## [0.6.0-proto] - 2026-05-17
### Added
- **Relational Cohesion Hub**: Launched a specialized resolution module in `RemedyWizard` to manage identity overlaps via Hard Merge, Soft Alias, Identity Linking, or Distinct Marking.
- **Node-Level Aliases**: Extended `NodeData` with an `aliases` array to support internal name variants without graph clutter.
- **Cohesion Audit Engine**: Implemented `findCohesionConflicts` in `IdentityManager` to automatically detect structural identity collisions.
- **Identity Linkage**: Added `cohesionType` to `EdgeData` for explicit `SAME_AS` identity claims.

### Fixed
- **RemedyWizard Crash**: Resolved `Cannot read properties of undefined (reading 'length')` by implementing robust array guards.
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
