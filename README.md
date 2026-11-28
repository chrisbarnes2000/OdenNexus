# ODEN Nexus
 
![ODEN Nexus Version](https://img.shields.io/badge/version-0.6.5--proto-blue.svg)
![Build Status](https://img.shields.io/badge/status-active-green.svg)

**ODEN Nexus** is a local-first investigative graph and structural integrity enhancement built upon the original **ODEN** (Observational Diagnostic Entry Network) system and investigative methodology created and developed by **RedLotus** ([OdenSystem.com](https://odensystem.com)).

> **Origin & Attribution Notice:** The foundational ODEN spatial evidence-mapping paradigm ("treat research like a map, not a filing cabinet"), Traceability Matrix methodology, institutional-silence mapping, portable `.oden` format, and prior automated FOIA/archival drafting, AI researcher, case briefing, and methodology auditing concepts originate with **RedLotus** ([OdenSystem.com](https://odensystem.com) / [Original AI Studio Reference](https://ai.studio/apps/4a6a2828-185d-48c9-8dd7-e8d74ae2ccf1)). **ODEN Nexus** represents independent engineering enhancements by **Christopher Barnes (Barnes Ventures / RapportVerse)** focused on write-time relational validation, identity deduplication, local-first security, PII redaction, and neurodivergent accessibility.

---

## 🛡️ ODEN Nexus Architectural Enhancements

Building atop RedLotus's foundational ODEN system and methodology, ODEN Nexus introduces:
- **The Guardian Layer (`Guardian.ts`)**: Write-time relational middleware that blocks mutations on `isLocked` assets and recovers broken/orphaned edges as traceable `"Investigative Breadcrumbs"` (`gap` nodes) rather than silently pruning them.
- **Identity & Cohesion Engine (`IdentityManager.ts`)**: Fuzzy matching, node-level `aliases`, Hard Merge / Soft Alias / `SAME_AS` Identity Linking, and the Actor Equality Protocol across person-centric roles.
- **Modular AI Governance & Security (`ODENAI.ts`, `KeyManager.ts`)**: Engine decomposition (`ExtractionEngine`, `AuditEngine`, `StrategyEngine`) with `CostOracle` token-budget limits, `LogService` trace logging, global `isAIEnabled` kill-switch, and client-side AES-GCM Bring-Your-Own-Key encryption.
- **Legal/Judicial & Temporal Tooling**: Dedicated legal classifications (`defendant`, `prosecution`, `defense`, `judge`, `authority`), `sanitizeTemporalDate` normalization, and the bounded `Temporal Playback Engine`.
- **PII Redaction & Neurodivergent Ergonomics**: One-click `isRedactedMode` entity/date/email redaction (with redacted PNG exports), WCAG 2.1/2.2 AA compliance, a toggleable low-glare `"Sensory Calm"` overlay (`#0d1611`), and the `#rapportverse` trust-orbit interoperability bridge.
- **Safety-Critical Governance**: Adapted NASA JPL "Power of 10" quality audits and ITIL v4 change/RCA controls. *(Note: External archival cards such as NARA Digital Vaults and PACER in `InformationCapture.tsx` are inactive `"COMING SOON"` UI placeholders with no active API integration; Pro/Enterprise settings are non-commercial sandbox test controls.)*

## 🔗 Live Deployments & Attribution

* **Original ODEN System & Methodology (RedLotus)**: [OdenSystem.com](https://odensystem.com) • [Original Reference App](https://ai.studio/apps/4a6a2828-185d-48c9-8dd7-e8d74ae2ccf1)
* **ODEN Nexus Preview (Barnes Ventures / RapportVerse)**: [Live Preview](https://ais-dev-i6isxlngvcml7cwxt7iust-154621295711.us-east5.run.app)
* **Provenance & Attribution Audit**: [PROVENANCE_AND_ATTRIBUTION.md](./Docs/Audits/PROVENANCE_AND_ATTRIBUTION.md)

---

## 🧠 Core Capabilities

ODEN Nexus preserves RedLotus's core investigative workflow—linking AI-assisted discovery with full manual fallback—inside modular workbenches:

* **Intelligence Capture**: Ingest records via AI-assisted extraction or manual acquisition forms with strict source-citation preservation.
* **Structural Synthesis & Audits**: Run methodology rules checks, contradiction scans, and narrative intelligence briefings grounded in the evidence graph.
* **Lead Strategy & FOIA Drafting**: Track investigative phases and compose formal FOIA/public-records drafts (building on RedLotus's prior FOIA drafting concept).
* **Knowledge Graph (Nexus)**: High-performance `react-konva` + `d3-force` spatial canvas with temporal playback and redaction export.

## 📈 Project Status & Planning
- **Provenance Audit**: [Docs/Audits/PROVENANCE_AND_ATTRIBUTION.md](./Docs/Audits/PROVENANCE_AND_ATTRIBUTION.md)
- **Strategic Roadmap**: [Docs/INDEX_ROADMAP.md](./Docs/INDEX_ROADMAP.md)
- **Methodology Audit Tracking**: [Docs/INDEX_AUDIT.md](./Docs/INDEX_AUDIT.md)
- **Structural Methodology**: [Docs/METHODOLOGY_METRICS.md](./Docs/METHODOLOGY_METRICS.md)
- **Module Map**: [Docs/STRUCTURE.md](./Docs/STRUCTURE.md)
- **Version History**: [Docs/CHANGELOG.md](./Docs/CHANGELOG.md)

## 🛠 Project Architecture

The system utilizes a modern full-stack TypeScript environment optimized for heavy graph processing and local-first privacy:

* **Frontend**: React 19 + Vite + Tailwind CSS 4.0.
* **Backend**: Node.js / Express serving as a local persistence and static/dev proxy.
* **Persistence**: `oden.db` (SQLite via `better-sqlite3`) + IndexedDB (`idb-keyval`) for local-first storage.
* **Graphics**: `react-konva` + `d3-force` for canvas-based graph visualization.
* **AI Integration**: `@google/genai` wrapped behind `ODENAI`, `CostOracle`, and AES-GCM BYOK encryption.

---

## 📂 Modular Structure

Following the recent refactor to the "Acquisition → Synthesis → Strategy" lifecycle, the project follows a domain-driven architectural pattern:

```text
src/
├── zones/
│   ├── intro/         # Onboarding and QuickStart dashboards
│   ├── map/           # Graph visualization and spatial analysis
│   ├── evidence/      # Centralized registries: Entity Ledger, Record Registry, Archival Registry
│   ├── integrity/     # System Schema & Verification Hub
│   ├── intelligence/  # Information Capture, Synthesis Lab, and Lead Strategy
│   └── settings/      # Project controls and AI configuration
├── shared/            # Common UI components, hooks, and services
└── lib/               # Foundational utilities and audit logic
```

---

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+ recommended)
*   A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Local Development

1.  **Clone the repository** (if external):
    ```bash
    git clone https://github.com/redlotus5832/ODEN-PLATFORM.git
    cd ODEN-PLATFORM
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment**:
    Create a `.env` file (see `.env.example`):
    ```env
    GEMINI_API_KEY=your_api_key_here
    ```
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## 📜 Methodology & Ethics

ODEN is built on the principle of **Traceability**. Every node in the graph must have an anchor in the physical or digital record. The "Audit" features are designed to minimize algorithmic bias by forcing the system to justify its logical leaps against the Traceability Matrix defined in `src/shared/prompts/methodology.md`.

---

*For technical discussion or archival research context, visit the [r/Archivists community post](https://www.reddit.com/r/Archivists/comments/1rllbqs/i_built_a_system_to_map_relationships_between). or the [r/DigitalHumanities community post](https://www.reddit.com/r/DigitalHumanities/comments/1rllmg5/i_built_a_system_to_map_relationships_between/)
