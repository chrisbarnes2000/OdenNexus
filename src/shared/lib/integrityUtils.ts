import { ProjectData, NodeData, EdgeData } from '../types';
import { AuditResult, METHODOLOGY_RULES } from './integrityRules';

export type { AuditResult };

export const runMethodologyCheck = (project: ProjectData): AuditResult[] => {
  if (!project) return [];
  const allNodes = project.nodes || [];
  const edges = project.edges || [];
  const nodes = allNodes;
  
  const edgeCountById: Record<string, number> = {};
  edges.forEach(e => {
    edgeCountById[e.from] = (edgeCountById[e.from] || 0) + 1;
    edgeCountById[e.to] = (edgeCountById[e.to] || 0) + 1;
  });

  const context = { nodes, edges, edgeCountById };

  return METHODOLOGY_RULES.map(rule => {
    const checkResult = rule.check(project, context);
    return {
      id: rule.id,
      title: rule.title,
      impact: rule.impact,
      pass: checkResult.pass,
      detail: checkResult.detail,
      failingNodeIds: checkResult.failingNodeIds,
      hasFix: !!rule.quickFix,
      targetPhaseId: rule.targetPhaseId
    };
  });
};

export const getFailingNodesMap = (results: AuditResult[]): Record<string, string[]> => {
  const failingNodesMap: Record<string, string[]> = {};
  results.forEach(r => {
    if (!r.pass && r.failingNodeIds) {
      r.failingNodeIds.forEach(id => {
        if (!failingNodesMap[id]) failingNodesMap[id] = [];
        failingNodesMap[id].push(r.title);
      });
    }
  });
  return failingNodesMap;
};

export const runQuickFix = (project: ProjectData, ruleId: string): ProjectData => {
  const rule = METHODOLOGY_RULES.find(r => r.id === ruleId);
  if (rule && rule.quickFix) {
    return rule.quickFix(project);
  }
  return project;
};
