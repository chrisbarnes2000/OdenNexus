import { BaseAIProvider } from "./BaseAIProvider";
import { IExtractionEngine, VerificationBatch, SmartImportResult } from "./types";
import { GoogleGenAI, Type } from "@google/genai";
import methodologyRaw from "../../prompts/methodology.md?raw";

const IMPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          type: { type: Type.STRING },
          description: { type: Type.STRING },
          placeholder: { type: Type.BOOLEAN },
          confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
          reasoning: { type: Type.STRING },
          phaseId: { type: Type.STRING }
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
          confidence: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
        }
      }
    },
    context: { type: Type.STRING },
    title: { type: Type.STRING, description: "A concise, descriptive investigation heading for this extraction (e.g. 'Suspect financial patterns in Zurich')" },
    fullTranscript: { type: Type.STRING },
    urls: { type: Type.ARRAY, items: { type: Type.STRING } },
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
        }
      }
    }
  },
  required: ["nodes", "edges", "context", "urls", "emails"]
};

export class GeminiExtractionEngine extends BaseAIProvider implements IExtractionEngine {
  async extract(text: string): Promise<SmartImportResult> {
    const prompt = `Analyze this text and extract investigative entities: ${text}\n\nFollow methodology: ${methodologyRaw}\n\nIMPORTANT: Provide a highly descriptive 'title' that summarizes the specific findings at a glance.`;
    
    const result = await this.executeAI<SmartImportResult>('extraction:extract', prompt, {
      type: 'json',
      schema: IMPORT_SCHEMA
    });

    return result as SmartImportResult;
  }

  async verify(batch: VerificationBatch): Promise<SmartImportResult> {
    const prompt = `
      VERIFICATION TASK:
      You are an expert investigator. Verify the following unverified 'placeholder' entities derived from this text.
      
      TEXT:
      ---
      ${batch.sourceText}
      ---

      ENTITIES TO VERIFY:
      ${batch.nodes.map(n => `- ${n.label} (${n.type}): ${n.description}`).join('\n')}

      ASSIGN HIGH CONFIDENCE to verified entities. Discard duplicates. Refine descriptions.
      
      OUTPUT JSON matching the standard ODEN schema.
    `;

    const result = await this.executeAI<SmartImportResult>('extraction:verify', prompt, {
      type: 'json',
      schema: IMPORT_SCHEMA
    });

    return result as SmartImportResult;
  }
}
