# AUDIT PROPOSAL: Relational Middleware
**Status:** 🟡 Proposal (High Complexity)

## 1. Structural Issues
- **Direct Mutation:** Services often bypass the relational registry.
- **Duplicate Logic:** ID resolution is inconsistent across ingestion points.
- **Manual Cleanup:** Edge redirection is handled manually during node merges.

## 2. Proposed Refactor
- [ ] Centralize "Identity Resolution" into a single, fuzzy-matching utility.
- [ ] Enforce "Atomic Operators" for all store writes.
- [ ] Implement a Relational Registry that auto-maintains edge integrity.
