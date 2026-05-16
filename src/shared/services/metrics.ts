import { ProjectData, NodeData, EdgeData } from '../types';
import { runMethodologyCheck, AuditResult } from '../lib/integrityUtils';

export interface NodeMetrics {
  connectivity: number; // Degree Centrality
  health: number; // 0-100 based on audit passes
  completeness: number; // 0-100 based on fields filled
  convergence: number; // 0-100 based on independent threads
  issues: string[];
}

export interface ProjectMetrics {
  totalNodes: number;
  activeNodes: number;
  placeholders: number;
  totalEdges: number;
  networkDensity: number;
  networkGravity: number; // New dynamic metric
  structuralIntegrity: number; // New dynamic metric
  overallHealth: number;
  typeDistribution: Record<string, number>;
  phaseDistribution: Record<string, number>;
  topNodes: { id: string; label: string; score: number }[];
}

/**
 * Calculates metrics for a single node
 */
export function calculateNodeMetrics(node: NodeData, project: ProjectData, auditResults: AuditResult[]): NodeMetrics {
  const nodeEdges = project.edges.filter(e => e.from === node.id || e.to === node.id);
  const connectivity = nodeEdges.length;
  
  // Basic completeness: How well documented is this entity?
  let filledFields = 0;
  const totalFields = 5;
  if (node.description?.trim()) filledFields++;
  if (node.sources && node.sources.length > 0) filledFields++;
  if (node.phaseId) filledFields++;
  if (node.sectionId) filledFields++;
  if (node.tags && node.tags.length > 0) filledFields++;
  const completeness = (filledFields / totalFields) * 100;

  // Health based on audit results: How well does this follow the methodology?
  const failingAudits = auditResults.filter(r => !r.pass && r.failingNodeIds?.includes(node.id));
  const totalAudits = auditResults.length || 1;
  const health = Math.max(0, 100 - (failingAudits.length / totalAudits) * 50); // Penalty per failing audit

  // Convergence (multiple types of connections): Does the entity appear in multiple contexts?
  const uniqueLinkTypes = new Set(project.edges.filter(e => e.from === node.id || e.to === node.id).map(e => e.type));
  const convergence = Math.min(100, (uniqueLinkTypes.size / 3) * 100);

  return {
    connectivity,
    health,
    completeness,
    convergence,
    issues: failingAudits.map(r => r.title)
  };
}

/**
 * Calculates global project metrics
 */
export function getNodeMetrics(node: NodeData, project: ProjectData) {
  const auditResults = runMethodologyCheck(project);
  const metrics = calculateNodeMetrics(node, project, auditResults);
  return {
    connectivity: metrics.connectivity,
    healthScore: Math.round(metrics.health)
  };
}

/**
 * Calculates global project metrics
 */
export function getProjectMetrics(project: ProjectData): ProjectMetrics {
  const activeNodes = project.nodes.filter(n => !n.placeholder);
  const n = activeNodes.length;
  const e = project.edges.length;
  
  // 1. Network Density: E / (N * (N-1) / 2)
  // Low density (0-20%) implies a needle-in-haystack investigation.
  // High density (>50%) implies a highly collaborative or complex closed cell.
  const density = n > 1 ? (2 * e) / (n * (n - 1)) : 0;

  // 2. Network Gravity: (Sum of connections for top 20% of nodes) / (Total connections)
  // This measures the 'mass' attraction of a few central actors.
  const connectivityScores = activeNodes.map(node => 
    project.edges.filter(edge => edge.from === node.id || edge.to === node.id).length
  ).sort((a, b) => b - a);
  
  const totalConnectivity = connectivityScores.reduce((sum, val) => sum + val, 0);
  const topCount = Math.max(1, Math.floor(n * 0.2));
  const gravityTopSum = connectivityScores.slice(0, topCount).reduce((sum, val) => sum + val, 0);
  const gravity = totalConnectivity > 0 ? (gravityTopSum / totalConnectivity) : 0;
  
  // 3. Structural Integrity: Ratio of nodes with at least one high-confidence source
  // This measures how 'grounded' the system is in physical records.
  const groundedNodes = activeNodes.filter(node => 
    (node.sources && node.sources.length > 0) || (node.confidence === 'high')
  ).length;
  const integrity = n > 0 ? (groundedNodes / n) : 0;
  
  const typeDistribution: Record<string, number> = {};
  project.nodes.forEach(node => {
    typeDistribution[node.type] = (typeDistribution[node.type] || 0) + 1;
  });

  const phaseDistribution: Record<string, number> = {};
  project.nodes.forEach(node => {
    const phase = node.phaseId || 'unassigned';
    phaseDistribution[phase] = (phaseDistribution[phase] || 0) + 1;
  });

  const auditResults = runMethodologyCheck(project);
  const healthScores = project.nodes.map(node => calculateNodeMetrics(node, project, auditResults).health);
  const overallHealth = healthScores.length > 0 ? healthScores.reduce((a, b) => a + b, 0) / healthScores.length : 0;

  // Top nodes by connectivity
  const topNodes = activeNodes
    .map(node => {
      const conn = project.edges.filter(e => e.from === node.id || e.to === node.id).length;
      return { id: node.id, label: node.label, score: conn };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    totalNodes: project.nodes.length,
    activeNodes: n,
    placeholders: project.nodes.filter(n => n.placeholder).length,
    totalEdges: e,
    networkDensity: Math.round(density * 100 * 10) / 10,
    networkGravity: Math.round(gravity * 100),
    structuralIntegrity: Math.round(integrity * 100),
    overallHealth: Math.round(overallHealth),
    typeDistribution,
    phaseDistribution,
    topNodes
  };
}
