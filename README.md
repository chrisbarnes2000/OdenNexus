# ODEN Nexus
 
![ODEN Nexus Version](https://img.shields.io/badge/version-0.6.6-blue.svg)
![Build Status](https://img.shields.io/badge/status-active-green.svg)

**ODEN Nexus (`2026–Present`)** is a local-first investigative graph and structural integrity enhancement built under the derivative `"Nexus"` designation upon the original **`"ODEN: Observational Diagnostic Entry Network"`** name and acronym and the **`"ODEN Investigative Methodology & Computational Framework."`** created and developed by **Kayla Glass (RedLotus)** ([UnverifiableOnline.com](https://unverifiableonline.com) · [OdenSystem.com](https://odensystem.com) · [ODEN-AI.com](https://oden-ai.com)).

> **Origin & Attribution Notice:** The foundational **`"ODEN: Observational Diagnostic Entry Network"`** name and acronym, spatial evidence-mapping paradigm, **`"Present, Don't Conclude!"`** human-first AI rule, structural silence analysis, temporal filtering, deterministic validation, portable `.oden` format, March 6 AI Helper normalization/merge specification, and prior automated FOIA/archival drafting, AI researcher, case briefing, and methodology auditing concepts originate with **Kayla Glass (RedLotus)** ([UnverifiableOnline.com](https://unverifiableonline.com) · [OdenSystem.com](https://odensystem.com) · [ODEN-AI.com](https://oden-ai.com)). Her separate **ODEN-AI** platform (`oden-ai.com`) already maintains a public-facing platform currently in final stages of development ahead of broader commercial launch, with its nonpublic codebase, specialized implementations, and ongoing development independent of ODEN Nexus. **ODEN Nexus (`2026–Present`)** represents independent derivative engineering enhancements by **Christopher Barnes (Barnes Ventures `2025–Present` / RapportVerse)**—motivated by navigating court proceedings in 2025–2026 alongside original ODEN's March 2026 confirmed use in AI industry research and inquiries regarding potential OSINT and human trafficking workflows—focused on write-time relational validation, judicial entity mapping, PII redaction, and neurodivergent accessibility. Clicking Kayla Glass's credit in the persistent application footer opens the full [Origins, Attribution & Lineage Monograph](./public/origins.html) (`#origins`) directly.

---

## 🛡️ ODEN Nexus Architectural Enhancements

Building atop Kayla Glass (RedLotus)'s foundational ODEN system and methodology, ODEN Nexus adds:
- **The Guardian Layer (`Guardian.ts`)**: Write-time relational middleware that blocks mutations on `isLocked` assets and recovers broken/orphaned graph edges and missing parent records as traceable `"Investigative Breadcrumbs"` (`gap` nodes) rather than silently pruning them (complementary to, and distinct from, ODEN's foundational documentary silence analysis).
- **Identity & Cohesion Engine (`IdentityManager.ts`)**: Fuzzy matching, node-level `aliases`, Hard Merge / Soft Alias / `SAME_AS` Identity Linking, and the Actor Equality Protocol across person-centric roles.
- **Modular AI Governance & Security (`ODENAI.ts`, `KeyManager.ts`)**: Engine decomposition (`ExtractionEngine`, `AuditEngine`, `StrategyEngine`) with `CostOracle` token-budget limits, `LogService` trace logging, global `isAIEnabled` kill-switch, and client-side AES-GCM Bring-Your-Own-Key encryption.
- **Legal/Judicial & Temporal Tooling**: Dedicated legal classifications (`defendant`, `prosecution`, `defense`, `judge`, `authority`), `sanitizeTemporalDate` normalization, and the bounded `Temporal Playback Engine`.
- **PII Redaction & Neurodivergent Ergonomics**: One-click `isRedactedMode` entity/date/email redaction (with redacted PNG exports), WCAG 2.1/2.2 AA compliance, a toggleable low-glare `"Sensory Calm"` overlay (`#0d1611`), and the `#rapportverse` trust-orbit interoperability bridge.
- **Safety-Critical Governance**: Adapted NASA JPL "Power of 10" quality audits and ITIL v4 change/RCA controls. *(Note: External archival cards such as NARA Digital Vaults and PACER in `InformationCapture.tsx` are inactive `"COMING SOON"` UI placeholders with no active API integration; Pro/Enterprise settings are non-commercial sandbox test controls.)*

## 🔗 Live Deployments & Attribution

* **Origins & Lineage Monograph**: `/origins.html` (or `#origins` inside ODEN Nexus)
* **Original Research & Platforms (Kayla Glass / RedLotus)**: [UnverifiableOnline.com](https://unverifiableonline.com) • [OdenSystem.com](https://odensystem.com) • [ODEN-AI.com](https://oden-ai.com)
* **ODEN Nexus Preview (Christopher Barnes / Barnes Ventures)**: [Live Preview](https://ais-dev-i6isxlngvcml7cwxt7iust-154621295711.us-east5.run.app)
* **Provenance & Attribution Audit**: [PROVENANCE_AND_ATTRIBUTION.md](./Docs/Audits/PROVENANCE_AND_ATTRIBUTION.md)
* **Starter Agreements & Governance**: [01_ATTRIBUTION_IP_BOUNDARY_AND_CONFIDENTIALITY_MOU.md](./Docs/Agreements/01_ATTRIBUTION_IP_BOUNDARY_AND_CONFIDENTIALITY_MOU.md)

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
