# ROADMAP PROPOSAL: System Architecture

## Current Focus: Recursive Validation & Scalability

### Phase 1: Modular Intelligence (AI Service Consolidation)
- [x] **Unified AI Container:** Consolidate functional and class-based engines into single registry (Audit: `AI_ENGINE_CONSOLIDATION.md`).
- [x] **Base Engine Abstraction:** Extract `BaseAIProvider` to handle logging, JSON parsing, and `CostOracle` reporting across all engines.
- [x] **Token Tracking Integration:** Connect `AuditEngine`, `StrategyEngine`, and `ExtractionEngine` to `CostOracle`.
- [x] **Dynamic Model Routing:** Implement model aliasing to support tiered routing logic from `ROUTING_RULES.md`.

### Phase 2: Structural Integrity
- [x] **Relational Recovery Middleware:** Implemented proactive healing in `Guardian.protect` (prevents orphans).
- [x] **Identity Resolution Engine:** Centralized identity resolution in `IdentityManager.ts`.
- [x] **Lockdown Enforcement:** Integrated `isLocked` guard across atomic operators.
- [ ] Implement Worker-based background auditing for high-density networks.

### Phase 3: Performance
- [ ] Optimize D3 rendering with background caching for >1000 nodes.
