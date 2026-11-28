TESTING 1 2 3 


# ODEN Nexus
 
![ODEN Nexus Version](https://img.shields.io/badge/version-0.6.1--proto-blue.svg)
![Build Status](https://img.shields.io/badge/status-active-green.svg)

ODEN Nexus is a high-fidelity structural intelligence platform designed for tracing complex histories, genealogical voids, and institutional silences. It moves beyond simple data visualization to map the *context* around events—identifying not just what exists in the record, but where the record remains structurally mandated yet silent.

## 🛡️ The Guardian Architecture
The platform enforces **Integrity-First** data modeling. Every transaction is filtered through the **Guardian Layer**, a relational middle-ware that ensures:
- **Write-Time Validation**: No inconsistent nodes or orphaned edges can enter the system.
- **Relational Healing**: Automated pruning of dangling references and normalization of entity identities.
- **Structural Normalization**: Consistent text sanitization via `normalizeText` to prevent runtime crashes during data imports.
- **Methodology Compliance**: Real-time auditing against strategic investigative phases.

## 🔗 Live Deployments

*   **Development Build (Nexus)**: [Live Preview](https://ais-dev-i6isxlngvcml7cwxt7iust-154621295711.us-east5.run.app)
*   **Original Reference (ODEN Platform)**: [AI Studio App](https://ai.studio/apps/4a6a2828-185d-48c9-8dd7-e8d74ae2ccf1)
*   **Production Host**: [odensystem.com](https://odensystem.com)

---

## 🧠 Core Intelligence Capabilities

ODEN Nexus integrates advanced LLM synthesis to automate the labor-intensive stages of investigative research, with a robust fallback for manual discovery:

*   **Intelligence Capture**: Seamlessly ingest records via AI-assisted extraction or high-fidelity manual acquisition forms.
*   **Structural Synthesis**: Automatically audit nodes for compliance with established methodology and generate insights.
*   **Lead Strategy**: Unified environment for prioritizing strategic leads and managing automated FOIA verification.
*   **Knowledge Graph (Nexus)**: High-performance canvas for visualizing and querying the web of relationships between entities.

## 📈 Project Status & Planning
- **Strategic Roadmap**: Detailed architectural phases and technical debt audits are maintained in [INDEX_ROADMAP.md](./INDEX_ROADMAP.md).
- **Methodology Audit Tracking**: Status of system-level audit investigations in [INDEX_AUDIT.md](./INDEX_AUDIT.md).
- **Structural Methodology**: Definitions for structural intelligence metrics in [METHODOLOGY_METRICS.md](./METHODOLOGY_METRICS.md).
- **Module Map**: Current file organization and dependency hierarchy in [STRUCTURE.md](./STRUCTURE.md).
- **Version History**: Chronological change log in [CHANGELOG.md](./CHANGELOG.md).

## 🛠 Project Architecture

The system utilizes a modern full-stack TypeScript environment optimized for heavy graph processing and document analysis:

*   **Frontend**: React 19 + Vite + Tailwind CSS 4.0.
*   **Backend**: Node.js / Express serving as a secure proxy for AI operations and local persistence.
*   **Persistence**: `oden.db` (SQLite) for rapid, local-first data retrieval.
*   **Graphics**: `react-konva` for high-performance canvas-based graph visualization.
*   **AI Integration**: Native `@google/genai` implementation with custom prompt engineering for the methodology-enforcement-officer archetype.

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
