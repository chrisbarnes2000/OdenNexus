# Duplication Analysis
## Instructions
Analyze the investigative network for potential entity overlap and structural redundancy.

EXISTING NODES:
{{nodes}}

VARIANTS: {{variants}}

METHODOLOGY CONTEXT:
{{methodology}}

TASK:
Identify entities that likely represent the same real-world identity.
Generate `merge_nodes` proposals for these collisions.
Standardize on the most canonical label while preserving name variants.

OUTPUT:
JSON object with "proposals" array, specifically focused on `merge_nodes` actions.
Include a "justification" that references specific overlaps in description or connections.
