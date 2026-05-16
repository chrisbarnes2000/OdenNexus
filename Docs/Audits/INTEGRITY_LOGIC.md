# AUDIT PROPOSAL: Integrity Logic
**Status:** 🟡 Proposal (Evolving from 280+ Lines)

## 1. Structural Issues
- **Hardcoded Methodology:** Logic is tightly coupled to specific check strings.
- **Synchronous Bottlenecks:** Heavy audits in main thread.
- **Reactive Resolution:** Audit finds issues but doesn't fix.

## 2. Proposed Refactor
- [ ] Decouple validator functions into a registry.
- [ ] Implement Worker-based background auditing.
- [ ] Add "Quick Fix" metadata to audit results for one-click resolution.
