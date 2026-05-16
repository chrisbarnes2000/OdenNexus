export const AI_MODELS = {
  FLASH: "gemini-3-flash-preview",
  PRO: "gemini-3-pro-preview",
};

export const PRICING = {
  [AI_MODELS.FLASH]: {
    inputPer1M: 0.10,
    outputPer1M: 0.40
  },
  [AI_MODELS.PRO]: {
    inputPer1M: 1.25,
    outputPer1M: 5.00
  }
};

export interface ModelAlias {
  id: string;
  recommended: string;
}

export const ROUTING_MAP: Record<string, string> = {
  "extraction": AI_MODELS.FLASH,
  "audit": AI_MODELS.FLASH,
  "synthesis": AI_MODELS.PRO,
  "chat": AI_MODELS.FLASH,
  "briefing": AI_MODELS.PRO,
  "foia": AI_MODELS.FLASH
};
