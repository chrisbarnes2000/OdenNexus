# Contradiction Detection
## Instructions
Audit the investigation records to identify factual inconsistencies, temporal impossibilities, and conflicting roles.

ENTITIES:
{{nodes}}

RECORDS & TRANSCRIPTS:
{{docs}}

ARCHIVAL SOURCES:
{{sources}}

METHODOLOGY CONTEXT:
{{methodology}}

TASK:
Identify 2-5 specific `contradictions` in the data.
Types:
- `date`: Conflicting timelines for the same event.
- `role`: Conflicting descriptions of an entity's affiliation.
- `fact`: Mutually exclusive factual claims.
- `identity`: Conflicting data about a single person or institution.

Identify the `involvedEntityIds`, `involvedDocIds`, and `involvedSourceIds`.
Formulate `propositionA` and `propositionB` (the conflicting sides).
Suggest `evidenceGaps` that would resolve the conflict.

OUTPUT:
JSON object with a "contradictions" array.
Maintain extreme objectivity.
