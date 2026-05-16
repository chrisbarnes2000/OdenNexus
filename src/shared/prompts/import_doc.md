# Smart Document Analysis
## Instructions
Analyze the provided document (image or PDF) and extract investigative entities and relationships according to the ODEN Nexus schema.

{{contextSummary}}

METHODOLOGY CONTEXT:
{{methodology}}

TASK:
1. Extract up to {{limit}} key entities found in the visual/textual data.
2. Map relationships (edges) identified in the document structure.
3. Provide a high-level summary of the document's significance.
4. Perform OCR to provide a full transcript of the document content.
5. Identify all URLs and communication metadata (emails).

OUTPUT:
Produce a single valid JSON object matching the required schema.
Use the methodology guidelines for confidence and gap detection.
Professional tone is mandatory.
