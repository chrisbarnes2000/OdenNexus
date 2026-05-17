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

    // Max character limit per text part to avoid token overflow (1M tokens ~ 4M characters)
    // We use a safe margin of 800k characters for the text component
    const MAX_TEXT_CHARS = 800000;
    
    // Detect DataURLs in the prompt and split into parts
    const dataUrlRegex = /data:([^;]+);base64,([^\s]+)/g;
    const parts: any[] = [];
    let lastIndex = 0;
    let match;
    let totalChars = 0;

    while ((match = dataUrlRegex.exec(prompt)) !== null && parts.length < 10) {
      // Add text before the DataURL
      const beforeText = prompt.substring(lastIndex, match.index);
      if (beforeText) {
        let safeText = beforeText;
        if (safeText.length > MAX_TEXT_CHARS) {
          safeText = safeText.substring(0, MAX_TEXT_CHARS) + "\n\n[TEXT TRUNCATED]";
        }
        parts.push({ text: safeText });
      }

      // Add the DataURL as inline data
      parts.push({
        inlineData: {
          mimeType: match[1],
          data: match[2]
        }
      });
      lastIndex = dataUrlRegex.lastIndex;
    }

    // Add remaining text
    if (lastIndex < prompt.length) {
      let remainingText = prompt.substring(lastIndex);
      if (remainingText.length > MAX_TEXT_CHARS) {
        remainingText = remainingText.substring(0, MAX_TEXT_CHARS) + "\n\n[TEXT TRUNCATED]";
      }
      parts.push({ text: remainingText });
    }

    if (parts.length === 0) {
      parts.push({ text: "[EMPTY PROMPT]" });
    }

    const logId = LogService.addLog({ 
      service: serviceName, 
      prompt: prompt.length > 5000 ? prompt.substring(0, 5000) + "... [LOG TRUNCATED]" : prompt,
      model: modelId
    });

    try {
      const result = await ai.models.generateContent({
        model: modelId,
        contents: [{ role: 'user', parts: parts }],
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
