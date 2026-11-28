# ODEN AI Component & Services Audit

This document outlines the specific areas of the ODEN application that utilize Artificial Intelligence (both direct LLM usage and workflows simulating or preparing for AI insight generation).

## Core AI Services & Engines

- **/src/shared/services/geminiService.ts**
  - The central gateway for large language model integration (Google Gemini).
  - Handles various prompts and model configurations for distinct analysis workflows (e.g. `generateCaseNarrative`, `chatInvestigation`).
- **/src/shared/services/ai/AuditEngine.ts**
  - Manages logical analysis and methodology audits against mapping structures.
  - Generates analytical insights concerning node reliability or contradiction extraction.
- **/src/shared/services/ai/StrategyEngine.ts**
  - Calculates tactical insights (e.g. relation-tracing proposals).
  - Drives text generation for requests like official FOIA applications.
- **/src/shared/hooks/useAIServices.ts**
  - A factory hook that instantiates and injects the context layer AI Engines into the application components securely.
- **/src/shared/hooks/workflows/useAIWorkflow.ts**
  - Centralizes stateful AI execution (FOIA generation, proposal extraction, structural synthesis).
  - Connects raw `geminiService`/engines outputs to standard application data (like Proposals) via Transactions.

## Visual Components Enabled by AI Settings

The `project.settings.isAIEnabled` strictly manages the capability for users to render/trigger elements within the following components:

- **/src/zones/integrity/tabs/SystemSchema.tsx**
  - *Neural Case Briefing*: High-level structure analysis to summarize the map's current configuration, returning a narrative representation via direct AI synthesis (`generateCaseNarrative`).
- **/src/zones/intelligence/tabs/SynthesisLab.tsx**
  - *FOIA Verify*: Drives record-based queries (drafted iteratively via `handleGenerateFoia` via AI text compilation).
  - *Intelligence Briefing (Brain Refresh)*: Runs standard summarizations across current graph states. Uses a visual simulation queue to frame context structuring but conceptually drives a synthesized overview.
- **/src/shared/components/intelligence/AIAssistant.tsx**
  - General purpose investigational Chat agent providing a conversational interface over node networks and hypotheses.
- **/src/shared/components/workbench/ProposalTray.tsx**
  - Not an AI trigger itself, but consumes AI data. Disabled overlay prevents consuming unverified AI structural generation if the user decides to toggle AI off.
- **/src/shared/components/workbench/FOIADraftModal.tsx**
  - Popover modal dedicated solely to generating standard structural outputs from the AI for localized data access generation. 
- **/src/shared/components/ui/AIDisabledOverlay.tsx**
  - The global UI barrier utilized to block the feature sections listed above when `isAIEnabled === false`.
- **/src/zones/map/NodePanel.tsx**
  - Includes specific localized triggers (like `(FOIA Draft)` button) referencing AI workflows for specific node entities.
- **/src/shared/components/layout/OverlayManager.tsx**
  - Hosts and delegates state to several overarching global workflows (like `FOIADraftModal`).

---
_Last Audited: `May 2026`_
