# Smart Text Extraction
## Instructions
Analyze the following text and extract investigative entities and relationships according to the ODEN Nexus schema.

{{contextSummary}}

METHODOLOGY CONTEXT:
{{methodology}}

TEXT TO ANALYZE:
---
{{text}}
---

TASK:
1. Extract up to {{limit}} key entities (actors, institutions, events, etc.).
2. Map the relationships (edges) between these entities.
3. Provide a high-level context summary.
4. Extract all URLs and key email records.
5. Create a verbatim transcription of the text.
6. Suggest merges if an extracted entity likely represents an existing node in the project.

OUTPUT:
Produce a single valid JSON object matching the required schema.
Ensure professional, concise descriptions (max 20 words).
Identify 'gap' nodes where information is missing but implied.
