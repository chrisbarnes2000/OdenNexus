# ODEN Nexus Application Structure

## Overview
The application is organized into specialized **Zones**, each containing multiple **Tabs** that represent specific functional workflows. This hierarchy ensures modularity, maintainability, and a clear user flow.

## Documentation & Project Management
- **README.md**: High-level project vision and quick-start instructions.
- **CHANGELOG.md**: Chronological history of milestone customer-facing iterations.
- **CHANGELOG_DEV.md**: High-frequency engineering turn log per ITIL Practice 4.2.5.
- **STRUCTURE.md**: Unified module map and dependency hierarchy (this file).
- **ITIL_GOVERNANCE.md**: ITIL v4 / ITSM Service Management and safety-critical governance policy.
- **FSD_SPECIFICATION.md**: Functional Specification Document (FSD) standard per IEEE 830-1998.
- **DELEGATION_AND_CHECKIN.md**: 5-Point delegation framework and 3-5 day badgering protocol.
- **SPRINT_CEREMONIES.md**: Agile sprint lifecycle, poker story point baselines, and Kaizen retrospective engine.
- **INDEX_ROADMAP.md**: The master directory for all architectural and file-specific roadmaps.
- **INDEX_AUDIT.md**: The master directory for all methodology audit investigations.
- **NASAAudits/**: NASA JPL Power of 10 safety-critical rules and WCAG 2.1/2.2 AA scorecards.
- **RoadMaps/**: A specialized folder containing deep-dives for each system pillar (Architecture, Intelligence, Integrity).
- **Audits/**: A specialized folder for tracking audit status, logic, and remediation findings (`PROVENANCE_AND_ATTRIBUTION.md`, `RELATIONAL_MIDDLEWARE.md`, `INTEGRITY_LOGIC.md`, `AI_ENGINE_CONSOLIDATION.md`, `WORKFLOW_ORCHESTRATION.md`).
- **Agents_Instructions/**: Static guiding principles and logic patterns.
- **Social/**: Community strategy, drafts, and collaboration logs (RedLotus).
  - **Archives/**: Historical Reddit/LinkedIn content.
  - **Drafts/**: Platform-specific launch content and collaborator response/licensing drafts (`RedLotus_Reply_and_Licensing_Proposal.md`).
  - `Collaborator_Relations.md`: High-touch engagement tracking.
- **PublicRelations/**: Official partnership strategy and HCI standards.
  - `PARTNERSHIP.md`: RapportVerse bilateral charter and trust architecture.
  - `BRAND_BRIEF.md`: Strategic positioning, 6 core themes, anti-automation stance.
  - `DEVELOPER_GUIDE.md`: Topology interchange schema (`oden-rapportverse-sync.json`).
  - `HCI_GUIDELINES.md`: Neurodivergent ergonomics, Double Empathy theory.
  - `RAPPORTVERSE_INBOUND_INTEGRATION_GUIDE.md`: Inbound ingestion and UI mapping handbook for the RapportVerse engineering team.

---

## 1. Intro Zone (`/src/zones/intro`)
Focused on onboarding, initial briefing, and system guidance.
- **QuickStart**: The landing dashboard for new investigation sessions.
- **TutorialManager**: Handles the step-by-step system walkthrough.

## 2. Map Zone (`/src/zones/map`)
The visual engine for exploring entity relationships and network topology.
- **NetworkExplorer**: The interactive graph visualization (Konva/D3).
- **NodePanel**: Detail view and editor for individual network nodes.
- **OmniSearch**: Global crossing-checking and node jumping.

## 3. Evidence Zone (`/src/zones/evidence`)
The repository for raw archival data and narrative source material.
- **Tabs**:
  - **Entity Ledger**: The central source-of-truth for all identified entities (People, Orgs, Assets).
  - **Record Registry**: High-density list of all evidentiary documents and records.
    - **Components**: `DocumentPreviewOverlay` (Hardened preview hub), `RecordUpdateDrawer` (Global editor).
  - **Archival Registry**: Canonical registry for external source provenance and archival links.
  - **Narrative Context**: Long-form case overviews and strategic briefing documents.

## 4. Integrity Zone (`/src/zones/integrity`)
Data validation, schema enforcement, and structural audit tools.
- **Tabs**:
  - **System Schema & Audit**: Unified blueprint view, diagnostic audit functionality, and verification hub for systemic methodology and placeholder entity validation.

## 5. Intelligence Zone (`/src/zones/intelligence`)
The central analytical hub focused on the "Acquisition → Synthesis → Strategy" lifecycle.
- **Tabs**:
  - **Information Capture**: The primary ingestion engine supporting both Intelligent AI Extraction and Manual Fact Acquisition.
  - **Synthesis Lab**: Dual-mode environment for Intelligence Briefing (AI) and Network Nexus (Graph Analysis).
  - **Lead Strategy**: Unified center for Strategic Leads, Phase-Based Methodology, and automated FOIA verification.

## 6. Settings Zone (`/src/zones/settings`)
Technical controls, API management, and project persistence.
- **Control**: Central management for project metadata, exports, and AI parameters.

## 7. RapportVerse Alignment Zone (`/src/zones/rapportverse`)
Sovereign trust topology bridge, Maister Trust Equation calculator, and neurodivergent-affirming relationship visualizer.
- **RapportVerseBridge**: Dynamic concentric trust orbits, Maister Trust Quotient calculator, Double Empathy guidelines, and direct `.json` topology export to RapportVerse (`https://rapprt.space`).

---

## Shared Infrastructure (`/src/shared`)
- **Components**:
  - `layout`: Navigation, OverlayManager (Controller for global modals/drawers).
  - `integrity`: Registry Table/Sidebar, Entity/Edge Drawers.
  - `intelligence`: AI Assistant, Case Dialogue, Node/Import Editors.
  - `workbench`:
    - `ProposalDrawer`: Strategic proposal tray container.
    - `ProposalEditModal`: Interface for refining AI proposals.
    - `FOIADraftModal`: Record request draft viewer.
    - `ProposalTray`: Core proposal card rendering engine.
- **Constants**: Global system definitions and initial state blueprints.
  - `constants.ts`: Phased methodology metadata, node type colors, and the `INITIAL_PROJECT` template.
- **Hooks**: Shared logic (Storage, UI state, Component lifecycle).
  - `useUIState`: Centralized management for tabs, search, and visibility toggles.
  - `workflows`:
    - `useAIWorkflow`: AI analytical routine management.
    - `useImportWorkflow`: Document and batch ingestion logic.
    - `useProjectActions`: High-level project state mutations.
- **Lib**: Core utilities and type-safe helpers.
  - `Guardian.ts`: Relational/Structural enforcement middleware (Write-time protection).
  - `projectSanitizer.ts`: Legacy data migration and structural normalization engine.
  - `transactionUtils.ts`: Redux-like transaction standard for state modifications (Now guarded).
  - `projectOperators.ts`: Atomic pure functions for safe state mutation (Enhanced for identity/cohesion).
  - `IdentityManager.ts`: Centralized fuzzy matching, canonical resolution, and Cohesion Audit engine.
  - `utils.ts`: Standardized text normalization (`normalizeText`), high-precision temporal parsing (`sanitizeTemporalDate`), and UI layout helpers.
  - `integrityUtils.ts`: Forensic Audit engine for methodology verification.
  - `integrityRules.ts`: Methodology rule definitions.
- **Services**: External API integrations.
  - `ai/`: Unified AI Orchestration Layer.
    - `ODENAI.ts`: Central service container and registry.
    - `BaseAIProvider.ts`: Abstract base for logging, cost tracking, and client config.
    - `ExtractionEngine.ts`, `AuditEngine.ts`, `StrategyEngine.ts`: Modular functional engines.
    - `ExtractionService.ts`: Workflow orchestration and queue management.
    - `CostOracle.ts`: Token consumption and budget monitoring.
    - `LogService.ts`: Neural analytical trace logging.
    - `aiConfig.ts`: Model routing (Flash/Pro) and pricing schema.
  - `geminiService.ts`: Legacy functional wrapper (Refactored).
- **Types**: Project-wide TypeScript definitions.
- **Utils**: File parsing, text cleaning, and formatting helpers.
