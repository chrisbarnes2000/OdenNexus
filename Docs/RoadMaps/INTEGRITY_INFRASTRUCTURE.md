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
- [x] **Actor Equality Protocol**: Grouping person-centric types (Suspect, Victim, Witness, Family, Defendant) for improved identity convergence and reduced role-clash duplicates.
- [ ] Implement heatmap for isolated "silent" nodes in the network.

### Phase 3: Chronological Depth & Temporal Grounding
- [x] **Temporal Precision Engine**: Narrative-driven date extraction (YYYY-MM-DD) with textual month parsing.
- [x] **Underscore-ISO Compatibility**: Support for archival-style `YYYY_MM_DD` markers.
- [x] **Diagnostic Sync Hub**: Tactical grounding of unanchored entities with high-fidelity system logging.
- [ ] Implement a Timeline view for sequential narrative verification.
- [ ] Automated "Causality" edge suggestion based on temporal proximity.
- 
+### Phase 4: Legal & Institutional Grounding
+- [x] **Legal Actor Suite**: Core support for `defendant`, `prosecution`, `defense`, and `judge` classifications.
+- [x] **Authority Title Auto-Audit**: Automated inference of structural roles from narrative metadata.
+- [ ] **Legal Document Extraction**: High-fidelity mapping of court records to legal actor nodes.
+- [ ] **Contradiction Detection (Legal)**: Identifying conflicting testimonies across legal teams.
