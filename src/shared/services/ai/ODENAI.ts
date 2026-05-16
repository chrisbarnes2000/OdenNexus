import { ProjectData } from "../../types";
import { ExtractionEngine } from "./ExtractionEngine";
import { AuditEngine } from "./AuditEngine";
import { StrategyEngine } from "./StrategyEngine";
import { ExtractionService } from "./ExtractionService";

export class ODENAI {
  public extraction: ExtractionEngine;
  public audit: AuditEngine;
  public strategy: StrategyEngine;
  public orchestrator: ExtractionService;

  constructor(project: ProjectData, onUpdate: (update: (prev: ProjectData) => ProjectData) => void) {
    this.extraction = new ExtractionEngine(project, onUpdate);
    this.audit = new AuditEngine(project, onUpdate);
    this.strategy = new StrategyEngine(project, onUpdate);
    this.orchestrator = new ExtractionService(project, onUpdate);
  }
}

// Singleton for easy access if needed, though useAIServices hook is preferred
let instance: ODENAI | null = null;
export function getODENAI(project: ProjectData, onUpdate: (update: (prev: ProjectData) => ProjectData) => void) {
  if (!instance || instance.orchestrator.getCostStats().monthlyLimit === 0) {
    instance = new ODENAI(project, onUpdate);
  }
  return instance;
}
