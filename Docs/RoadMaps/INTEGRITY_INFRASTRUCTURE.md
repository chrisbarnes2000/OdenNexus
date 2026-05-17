# ROADMAP PROPOSAL: Integrity Infrastructure

## Current Focus: Proactive Schema Enforcement

### Phase 1: Policy Lockdown
- [x] Enforce `NodeData` schema at the middleware level (Implemented via `Guardian.validateNode`).
- [x] Explicit logic for `isLocked` assets to prevent deletion of master nodes (Implemented via `Guardian.canModify`).
- [x] Identity Resolution & Fuzzy Matching (Implemented via `IdentityManager.ts`).

### Phase 2: Detection & Recovery Lab
- [x] Build a resolution wizard for batch audit remediation (Implemented via `RemedyWizard.tsx`).
- [x] **Rapid Intel Protocol**: Autonomous recovery logic for fragmented entities (Implemented via `Recovery Lab` / `AuditEngine`).
- [x] **Investigator Override**: Manual re-targeting of AI merge suggestions for high-precision identity resolution.
- [x] **Unrestricted Manual Reconcile**: Removed label-based filters from Entity Ledger merging to allow full user discretion.
- [x] **Identity Isolation**: "Force New" protocol to prevent unwanted merges during intelligent ingestion.
- [ ] Implement heatmap for isolated "silent" nodes in the network.
