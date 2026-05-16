import { GoogleGenAI } from "@google/genai";
import { ProjectData } from "../../types";
import { LogService } from "./LogService";
import { CostOracle } from "./CostOracle";
import { keyManager } from "./KeyManager";
import { AI_MODELS, ROUTING_MAP } from "./aiConfig";

export abstract class BaseAIProvider {
  protected project: ProjectData;
  protected onUpdate: (update: (prev: ProjectData) => ProjectData) => void;
  protected oracle: CostOracle;

  constructor(project: ProjectData, onUpdate: (update: (prev: ProjectData) => ProjectData) => void) {
    this.project = project;
    this.onUpdate = onUpdate;
    this.oracle = new CostOracle(project, onUpdate);
  }

  protected async getClient(): Promise<GoogleGenAI> {
    const customKey = await keyManager.getKey();
    return new GoogleGenAI({
      apiKey: customKey || process.env.GEMINI_API_KEY!
    });
  }

  protected async executeAI<T>(
    serviceName: string,
    prompt: string,
    options: { 
      model?: string, 
      schema?: any,
      type?: 'text' | 'json'
    } = {}
  ): Promise<T | string> {
    const customKey = await keyManager.getKey();
    if (!this.oracle.isBudgetAvailable() && !customKey) {
      throw new Error(`Monthly budget reached for ${serviceName}. Provide a custom API key to continue.`);
    }

    const modelId = options.model || ROUTING_MAP[serviceName.split(':')[0].toLowerCase()] || AI_MODELS.FLASH;
    const ai = await this.getClient();

    const logId = LogService.addLog({ 
      service: serviceName, 
      prompt,
      model: modelId
    });

    try {
      const result = await ai.models.generateContent({
        model: modelId,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: options.type === 'json' ? {
          responseMimeType: "application/json",
          responseSchema: options.schema
        } : undefined
      });

      const text = result.text || "";
      LogService.updateLog(logId, { response: text });

      if (result.usageMetadata) {
        this.oracle.recordUsage({
          promptTokens: result.usageMetadata.promptTokenCount || 0,
          responseTokens: result.usageMetadata.candidatesTokenCount || 0
        }, modelId);
      }

      if (options.type === 'json') {
        return this.safeJsonParse(text);
      }

      return text;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      LogService.updateLog(logId, { error: errorMsg });
      throw error;
    }
  }

  protected safeJsonParse(text: string | undefined, fallback: any = []): any {
    if (!text) return fallback;
    try {
      let cleaned = text.trim();
      if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json/, '');
      if (cleaned.endsWith('```')) cleaned = cleaned.replace(/```$/, '');
      cleaned = cleaned.trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON Parse Error:", text?.substring(0, 500));
      return fallback;
    }
  }
}
