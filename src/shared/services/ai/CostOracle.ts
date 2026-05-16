import { ICostOracle, TokenUsage } from './types';
import { ProjectData } from '../../types';
import { PRICING, AI_MODELS } from './aiConfig';

export class CostOracle implements ICostOracle {
  private project: ProjectData;
  private onUpdate: (update: (prev: ProjectData) => ProjectData) => void;

  constructor(project: ProjectData, onUpdate: (update: (prev: ProjectData) => ProjectData) => void) {
    this.project = project;
    this.onUpdate = onUpdate;
  }

  getStats() {
    const budget = this.project?.settings?.budget || { 
      currentUSD: 0, 
      monthlyLimitUSD: 0, 
      hardCapReached: true 
    };
    
    const currentUSD = budget.currentUSD || 0;
    const monthlyLimit = budget.monthlyLimitUSD || 0;
    
    return {
      currentUSD,
      monthlyLimit,
      isWarning: currentUSD >= monthlyLimit * 0.9,
      isCapped: !!budget.hardCapReached
    };
  }

  recordUsage(tokens: TokenUsage, modelId: string = AI_MODELS.FLASH): void {
    const pricing = PRICING[modelId] || PRICING[AI_MODELS.FLASH];
    const cost = (tokens.promptTokens / 1000000) * pricing.inputPer1M +
                 (tokens.responseTokens / 1000000) * pricing.outputPer1M;

    this.onUpdate(prev => {
      const newUSD = prev.settings.budget.currentUSD + cost;
      const hardCapReached = newUSD >= prev.settings.budget.monthlyLimitUSD;
      
      return {
        ...prev,
        settings: {
          ...prev.settings,
          budget: {
            ...prev.settings.budget,
            currentTokens: prev.settings.budget.currentTokens + tokens.promptTokens + tokens.responseTokens,
            currentUSD: newUSD,
            hardCapReached: hardCapReached
          }
        }
      };
    });
  }

  resetIfNecessary(): void {
    if (!this.project?.settings?.budget?.lastResetDate) return;
    
    const now = new Date();
    const lastReset = new Date(this.project.settings.budget.lastResetDate);
    
    if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      this.onUpdate(prev => ({
        ...prev,
        settings: {
          ...prev.settings,
          budget: {
            ...prev.settings.budget,
            currentTokens: 0,
            currentUSD: 0,
            hardCapReached: false,
            lastResetDate: startOfMonth
          }
        }
      }));
    }
  }

  isBudgetAvailable(): boolean {
    if (this.project?.settings?.customGeminiApiKey) return true; // BYOK bypasses limits
    return !this.project?.settings?.budget?.hardCapReached;
  }
}
