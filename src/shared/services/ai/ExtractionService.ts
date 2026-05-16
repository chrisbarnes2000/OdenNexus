import { IExtractionEngine, SmartImportResult, ProjectData, VerificationBatch, NodeData } from './types';
import { localExtractionEngine } from './LocalExtractionEngine';
import { GeminiExtractionEngine } from './GeminiExtractionEngine';
import { CostOracle } from './CostOracle';
import { keyManager } from './KeyManager';

export class ExtractionService {
  private localEngine: IExtractionEngine = localExtractionEngine;
  private remoteEngine: GeminiExtractionEngine;
  private oracle: CostOracle;
  private project: ProjectData;
  private queue: (() => Promise<any>)[] = [];
  private isProcessing = false;

  constructor(project: ProjectData, onUpdate: (update: (prev: ProjectData) => ProjectData) => void) {
    this.project = project;
    this.oracle = new CostOracle(project, onUpdate);
    this.remoteEngine = new GeminiExtractionEngine(project, onUpdate);
    this.oracle.resetIfNecessary();
  }

  async smartImport(text: string, options: { skipAI?: boolean } = {}): Promise<SmartImportResult> {
    const customKey = await keyManager.getKey();
    const useLocalOnly = options.skipAI || (!this.oracle.isBudgetAvailable() && !customKey);

    if (useLocalOnly) {
      return this.localEngine.extract(text, {});
    }

    return this.enqueue(async () => {
      return this.remoteEngine.extract(text);
    });
  }

  async verifyBatch(nodes: NodeData[]): Promise<SmartImportResult> {
    const customKey = await keyManager.getKey();
    if (!this.oracle.isBudgetAvailable() && !customKey) {
      throw new Error('Monthly budget parity reached. Provide your own key to continue verification.');
    }

    const nodeIds = new Set(nodes.map(n => n.id));
    const relevantDocs = this.project.documents.filter(d => 
      d.nodeIds?.some(id => nodeIds.has(id)) || 
      nodes.some(n => d.originalContent?.includes(n.label))
    );
    
    const sourceText = relevantDocs
      .map(d => d.originalContent || '')
      .join('\n\n');

    const batch: VerificationBatch = {
      nodes,
      edges: this.project.edges.filter(e => nodes.some(n => n.id === e.from || n.id === e.to)),
      sourceText: sourceText || (this.project.sections || []).map(s => s.body).join('\n')
    };

    return this.enqueue(async () => {
      return this.remoteEngine.verify(batch);
    });
  }

  private async enqueue<T>(job: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await job();
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;
    
    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (job) {
        try {
          await job();
        } catch (e) {
          console.error("Queue job failed:", e);
        }
      }
    }
    
    this.isProcessing = false;
  }

  getCostStats() {
    return this.oracle.getStats();
  }
}
