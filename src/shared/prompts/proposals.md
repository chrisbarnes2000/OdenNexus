# Investigation Proposals
## Instructions
Based on the current state of the investigation and the provided context, generate structural proposals to improve the map's integrity and depth.

EXISTING NODES:
{{nodes}}

CURRENT EDGE COUNT: {{edgeCount}}
VARIANTS: {{variants}}
BLUEPRINT CATEGORIES:
{{blueprint}}

METHODOLOGY CONTEXT:
{{methodology}}

CURRENT FOCUS/TASK: {{focus}}
ADDITIONAL CONTEXT TEXT:
---
{{text}}
---

TASK:
Generate up to {{limit}} proposals of the following types:
- `create_node`: Add a missing entity implied by context.
- `create_edge`: Connect existing entities that have unmapped relationships.
- `merge_nodes`: Suggest collapsing duplicate or highly overlapping entities.
- `attach_evidence`: Link specific documents to relevant nodes.
- `promote_placeholder`: Convert a 'gap' or placeholder node into a verified entity.
- `create_context`: Add a narrative summary or section to the briefing.

Each proposal must include a justification and detailed reasoning following the investigative methodology.
Provide a specific sourceSnippet if applicable.

OUTPUT:
A JSON object with a "proposals" array.
