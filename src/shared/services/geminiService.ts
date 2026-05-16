import { ProjectData, SmartImportResult, AILog } from "../types";
import { LogService } from "./ai/LogService";
import { ODENAI } from "./ai/ODENAI";

export * from "./ai/LogService";
export * from "./ai/ExtractionService";

// Legacy functional exports for backward compatibility
// NOTE: These create transient instances and do NOT track costs/logs unless an onUpdate is provided.
// Prefer using useAIServices hook in React components.

export async function generateProposals(project: ProjectData, contextText?: string, methodologyFocus?: string) {
  const ai = new ODENAI(project, () => {});
  return ai.audit.generateProposals(contextText, methodologyFocus);
}

export async function detectContradictions(project: ProjectData) {
  const ai = new ODENAI(project, () => {});
  return ai.audit.detectContradictions();
}

export async function structuralSynthesis(project: ProjectData) {
  const ai = new ODENAI(project, () => {});
  return ai.audit.structuralSynthesis();
}

export async function resynthesizeNodeDescription(project: ProjectData, nodeId: string) {
  const ai = new ODENAI(project, () => {});
  return ai.audit.resynthesizeNodeDescription(nodeId);
}

export async function generateFOIARequest(project: ProjectData, target: string, recordType: string) {
  const ai = new ODENAI(project, () => {});
  return ai.strategy.generateFOIARequest(target, recordType);
}

export async function generateCaseNarrative(project: ProjectData) {
  const ai = new ODENAI(project, () => {});
  return ai.strategy.generateCaseNarrative();
}

export async function chatInvestigation(project: ProjectData, message: string, history: any[]) {
  const ai = new ODENAI(project, () => {});
  return ai.strategy.chatInvestigation(message, history);
}

export async function extractEntitiesFromText(
  text: string, 
  _nodes: any[] = [],
  _caseName: string = "",
  _docs: any[] = [],
  _sources: any[] = [],
  _blueprint: any = {},
  _variants: any = {},
  limit: number = 8,
  _customKey?: string,
  signal?: AbortSignal
) {
  // Use global project if possible, otherwise empty
  const ai = new ODENAI((window as any).ODEN_PROJECT || { nodes: [], edges: [], documents: [], sources: [], blueprint: {}, settings: { budget: {} } } as any, () => {});
  return ai.extraction.extractEntitiesFromText(text, limit, signal);
}

// Utility exports
export { type AILog, type SmartImportResult };
export const getAILogs = () => LogService.getLogs();
export const addLog = (log: any) => LogService.addLog(log);
export const updateLog = (id: string, updates: any) => LogService.updateLog(id, updates);
export const addSystemLog = (s: string, p: string, r?: string, e?: string) => LogService.addSystemLog(s, p, r, e);

export function safeJsonParse(text: string | undefined, fallback: any = []) {
  if (!text) return fallback;
  try {
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json/, '');
    if (cleaned.endsWith('```')) cleaned = cleaned.replace(/```$/, '');
    cleaned = cleaned.trim();
    return JSON.parse(cleaned);
  } catch (e) {
    return fallback;
  }
}
