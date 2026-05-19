import { Type } from "@google/genai";

export const IMPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "A concise, professional name for the entity (2-5 words). DO NOT include internal reasoning or meta-comments here." },
          type: { 
            type: Type.STRING, 
            description: "The most specific category from the allowed list.",
            enum: ['actor', 'institution', 'event', 'gap', 'location', 'document', 'financial', 'media', 'witness', 'suspect', 'law', 'science', 'family', 'network', 'period', 'victim', 'rumor', 'pattern', 'concept', 'object', 'case']
          },
          description: { type: Type.STRING, description: "A detailed summary of the entity's role in the investigation. NO reasoning or justification here. Max 20 words." },
          placeholder: { type: Type.BOOLEAN },
          confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
          reasoning: { type: Type.STRING, description: "Why this entity was extracted, specifically for RED events or BLUE gaps." },
          phaseId: { type: Type.STRING, description: "The ID of the blueprint phase this node belongs to (e.g., ph1, ph2, ph3, ph4, ph5, ph6)." }
        },
        required: ["label", "type", "description", "confidence", "reasoning"]
      }
    },
    edges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          from: { type: Type.STRING },
          to: { type: Type.STRING },
          label: { type: Type.STRING },
          type: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
          reasoning: { type: Type.STRING }
        },
        required: ["from", "to", "label", "confidence", "reasoning"]
      }
    },
    mergeProposals: {
      type: Type.ARRAY,
      description: "If an extracted node likely represents an existing entity but has a slightly different name (especially for institutions), suggest a merge here.",
      items: {
        type: Type.OBJECT,
        properties: {
          existingNodeId: { type: Type.STRING },
          existingNodeLabel: { type: Type.STRING },
          incomingNodeIndex: { type: Type.NUMBER, description: "Index of the node in the 'nodes' array above." },
          incomingNodeLabel: { type: Type.STRING },
          reason: { type: Type.STRING, description: "Why these likely represent the same entity (e.g., 'Same institution, different acronym')." }
        },
        required: ["existingNodeId", "existingNodeLabel", "incomingNodeIndex", "incomingNodeLabel", "reason"]
      }
    },
    context: { type: Type.STRING, description: "A high-level summary of the file's significance." },
    fullTranscript: { type: Type.STRING, description: "A verbatim or highly detailed transcription of the text content found in the file. Preserve structural elements and key names." },
    urls: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    emails: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sender: { type: Type.STRING },
          recipient: { type: Type.STRING },
          subject: { type: Type.STRING },
          date: { type: Type.STRING },
          url: { type: Type.STRING }
        },
        required: ["sender", "recipient", "subject", "date", "url"]
      }
    }
  },
  required: ["nodes", "edges", "context", "urls", "emails"]
};

export const RECOVERY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    proposals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sourceId: { type: Type.STRING, description: "The ID of the recovered node." },
          sourceLabel: { type: Type.STRING, description: "The label of the recovered node." },
          targetId: { type: Type.STRING, description: "The ID of the candidate node to merge into." },
          targetLabel: { type: Type.STRING, description: "The label of the candidate node." },
          mappingStrength: { type: Type.NUMBER, description: "Confidence score 0.0-1.0." },
          justification: { type: Type.STRING, description: "Reasoning for the merge based on structural or evidentiary links." },
          evidenceTraces: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific documents or relationships shared." }
        },
        required: ["sourceId", "sourceLabel", "targetId", "targetLabel", "mappingStrength", "justification"]
      }
    }
  },
  required: ["proposals"]
};

export const PROPOSAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    proposals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { 
            type: Type.STRING, 
            enum: ['create_node', 'create_edge', 'merge_nodes', 'attach_evidence', 'promote_placeholder', 'update_node', 'create_context'] 
          },
          data: { 
            type: Type.OBJECT,
            description: "The structured data for the proposal.",
            properties: {
              label: { type: Type.STRING, description: "A concise, professional name (2-5 words)." },
              type: { 
                type: Type.STRING, 
                description: "The exact node type from the allowed list.",
                enum: ['actor', 'institution', 'event', 'gap', 'location', 'document', 'financial', 'media', 'witness', 'suspect', 'law', 'science', 'family', 'network', 'period', 'victim', 'rumor', 'pattern', 'concept', 'object', 'case']
              },
              description: { type: Type.STRING, description: "Detailed description of the node. Max 15 words." },
              phaseId: { type: Type.STRING, description: "The blueprint phase ID (ph1-ph6)." },
              fromId: { type: Type.STRING },
              fromLabel: { type: Type.STRING },
              toId: { type: Type.STRING },
              toLabel: { type: Type.STRING },
              nodeId: { type: Type.STRING },
              nodeLabel: { type: Type.STRING },
              nodeAId: { type: Type.STRING },
              nodeALabel: { type: Type.STRING },
              nodeBId: { type: Type.STRING },
              nodeBLabel: { type: Type.STRING },
              mergedLabel: { type: Type.STRING },
              mergedDescription: { type: Type.STRING },
              heading: { type: Type.STRING },
              category: { type: Type.STRING },
              body: { type: Type.STRING },
              placeholder: { type: Type.BOOLEAN }
            },
          },
          justification: { type: Type.STRING },
          reasoning: { type: Type.STRING, description: "Detailed methodology reasoning for this proposal." },
          sourceSnippet: { type: Type.STRING },
          sourceDocId: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
        },
        required: ["type", "data", "justification", "confidence", "reasoning"]
      }
    }
  },
  required: ["proposals"]
};

export const CONTRADICTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    contradictions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['date', 'role', 'fact', 'identity'] },
          description: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ['critical', 'high', 'medium', 'low'] },
          involvedEntityIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          involvedDocIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          involvedSourceIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          propositionA: { type: Type.STRING, description: "One side of the contradiction." },
          propositionB: { type: Type.STRING, description: "The conflicting side of the contradiction." },
          evidenceGaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific missing pieces of info that would resolve this." },
          justification: { type: Type.STRING }
        },
        required: ["type", "description", "severity", "justification", "propositionA", "propositionB", "evidenceGaps"]
      }
    }
  },
  required: ["contradictions"]
};

export const SYNTHESIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overview: { type: Type.STRING, description: "A high-level summary of the project's structure." },
    themes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          relevance: { type: Type.STRING },
          centerOfGravity: { type: Type.STRING, description: "The most connected or critical node in this cluster." },
          nodeLabels: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    },
    structuralSilence: { type: Type.STRING, description: "Identify what is missing or gaps in logic." },
    powerDynamics: { type: Type.STRING, description: "Identify bottlenecks or controllers." }
  },
  required: ["overview", "themes", "structuralSilence", "powerDynamics"]
};

export const EXTRACTION_META_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    urls: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    emails: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sender: { type: Type.STRING },
          recipient: { type: Type.STRING },
          subject: { type: Type.STRING },
          date: { type: Type.STRING },
          url: { type: Type.STRING, description: "Optional link if the email is hosted online" }
        },
        required: ["sender", "recipient", "subject"]
      }
    }
  },
  required: ["urls", "emails"]
};
