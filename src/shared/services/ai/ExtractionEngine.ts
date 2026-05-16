import { BaseAIProvider } from "./BaseAIProvider";
import { SmartImportResult } from "../../types";
import { PromptBuilder } from "./PromptBuilder";
import { IMPORT_SCHEMA, EXTRACTION_META_SCHEMA } from "./schemas";
import importTextRaw from "../../prompts/import_text.md?raw";
import importDocRaw from "../../prompts/import_doc.md?raw";
import extractionMetaRaw from "../../prompts/extraction_meta.md?raw";

export class ExtractionEngine extends BaseAIProvider {
  async extractEntitiesFromText(
    text: string, 
    limit: number = 8,
    signal?: AbortSignal
  ): Promise<SmartImportResult> {
    const contextSummary = `
      EXISTING SOURCE OF TRUTH ENTITIES (ALWAYS REFERENCE THESE):
      ${this.project.nodes.map(n => `- [Existing Label]: "${n.label}" (Type: ${n.type})`).join('\n    ')}
      
      NAME VARIANTS (Canonical Mappings):
      ${Object.entries(this.project.nameVariants || {}).map(([variant, canonical]) => `- "${variant}" -> "${canonical}"`).join('\n    ')}
   
      PROJECT CONTEXT: ${(this.project.briefing || "").substring(0, 500)}...
      EXISTING DOCUMENTS: ${this.project.documents.map(d => d.title).join(', ')}
      BLUEPRINT CATEGORIES: ${Object.entries(this.project.blueprint || {}).map(([id, label]) => `${id}: ${label}`).join(', ')}
    `;
   
    const prompt = PromptBuilder.build(importTextRaw, {
      contextSummary,
      text,
      limit
    });

    const result = await this.executeAI<SmartImportResult>('extraction:text', prompt, {
      type: 'json',
      schema: IMPORT_SCHEMA
    });

    return result as SmartImportResult;
  }

  async extractEntitiesFromDocument(
    file: { data: string, mimeType: string }, 
    limit: number = 8
  ): Promise<SmartImportResult> {
    const contextSummary = `
      EXISTING SOURCE OF TRUTH ENTITIES (ALWAYS REFERENCE THESE):
      ${this.project.nodes.map(n => `- [Existing Label]: "${n.label}" (Type: ${n.type})`).join('\n    ')}
      
      NAME VARIANTS (Canonical Mappings):
      ${Object.entries(this.project.nameVariants || {}).map(([variant, canonical]) => `- "${variant}" -> "${canonical}"`).join('\n    ')}
   
      PROJECT CONTEXT: ${(this.project.briefing || "").substring(0, 500)}...
      EXISTING DOCUMENTS: ${this.project.documents.map(d => d.title).join(', ')}
      BLUEPRINT CATEGORIES: ${Object.entries(this.project.blueprint || {}).map(([id, label]) => `${id}: ${label}`).join(', ')}
    `;
   
    const prompt = PromptBuilder.build(importDocRaw, {
      contextSummary,
      limit
    });

    const ai = await this.getClient();
    const base64Data = typeof file.data === 'string' && file.data.includes(';base64,') 
      ? file.data.split(';base64,')[1] 
      : file.data;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: [{
        role: 'user',
        parts: [
          { inlineData: { data: base64Data as string, mimeType: file.mimeType } },
          { text: prompt }
        ]
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: IMPORT_SCHEMA as any
      }
    });

    const text = result.text || "";

    if (result.usageMetadata) {
      this.oracle.recordUsage({
        promptTokens: result.usageMetadata.promptTokenCount || 0,
        responseTokens: result.usageMetadata.candidatesTokenCount || 0
      }, "gemini-3-flash-preview");
    }

    return this.safeJsonParse(text);
  }

  async extractUrlsFromNodes(nodes: any[]): Promise<{ urls: string[], emails: any[] }> {
    const prompt = PromptBuilder.build(extractionMetaRaw, {
      nodes: nodes.map(n => `- ${n.label}: ${n.description} (Sources: ${n.sources.map((s: any) => s.url).join(', ')})`).join('\n')
    });

    const result = await this.executeAI<any>('extraction:meta', prompt, {
      type: 'json',
      schema: EXTRACTION_META_SCHEMA
    });

    return result as { urls: string[], emails: any[] };
  }
}
