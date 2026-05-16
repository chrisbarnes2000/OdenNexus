import { ProjectData, NodeData, EdgeData, SmartImportResult } from '../../types';

export type { ProjectData, NodeData, EdgeData, SmartImportResult };

export interface TokenUsage {
  promptTokens: number;
  responseTokens: number;
}

export interface ExtractionMetrics {
  timestamp: number;
  tokens: TokenUsage;
  costUSD: number;
  engine: 'local' | 'gemini';
  method: 'regex' | 'nlp' | 'llm';
}

export interface VerificationBatch {
  nodes: NodeData[];
  edges: EdgeData[];
  sourceText: string;
}

export interface IExtractionEngine {
  extract(text: string, options: any): Promise<SmartImportResult>;
  verify(batch: VerificationBatch, customKey?: string): Promise<SmartImportResult>;
}

export interface ICostOracle {
  getStats(): { currentUSD: number, monthlyLimit: number, isWarning: boolean, isCapped: boolean };
  recordUsage(tokens: TokenUsage, engine: 'gemini'): void;
  resetIfNecessary(): void;
  isBudgetAvailable(): boolean;
}

export interface IKeyManager {
  encryptKey(key: string): Promise<{ encrypted: string, iv: string }>;
  decryptKey(encrypted: string, iv: string): Promise<string>;
  setKey(key: string): Promise<void>;
  getKey(): Promise<string | null>;
  clearKey(): void;
  isUserKeyProvided(): boolean;
}

export interface INexusStore {
  updateProject(update: (prev: ProjectData) => ProjectData): void;
  getProject(): ProjectData;
}
