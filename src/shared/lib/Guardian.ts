import { ProjectData, NodeData, EdgeData, DocumentData, SourceData, Proposal } from '../types';

/**
 * THE GUARDIAN
 * A proactive enforcement layer that ensures relational and structural integrity 
 * across the investigation state at write-time.
 */

export const Guardian = {
  /**
   * Validates a node against the methodology schema.
   */
  validateNode(node: Partial<NodeData>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!node.label || node.label.trim().length === 0) {
      errors.push("Node label is required.");
    }
    if (!node.type) {
      errors.push("Node type is required.");
    }
    
    // Enforcement of methodology: every node should have at least the structure for sources
    if (node.sources && !Array.isArray(node.sources)) {
      errors.push("Sources must be an array.");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Validates an edge, ensuring it's not a ghost reference.
   */
  validateEdge(edge: EdgeData, nodes: NodeData[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const nodeIds = new Set(nodes.map(n => n.id));
    
    if (!nodeIds.has(edge.from)) {
      errors.push(`Edge references non-existent source node: ${edge.from}`);
    }
    if (!nodeIds.has(edge.to)) {
      errors.push(`Edge references non-existent target node: ${edge.to}`);
    }
    if (edge.from === edge.to) {
      errors.push("Self-referential edges (loops) are discouraged/blocked in this schema.");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Checks if an action is permitted on a resource (Lockdown Enforcement).
   */
  canModify(resource: NodeData | EdgeData | DocumentData | SourceData | undefined, action: 'edit' | 'delete' | 'merge'): boolean {
    if (!resource) return true; // New resources are always allowed
    if (resource.isLocked) {
      const resourceId = (resource as any).id || `${(resource as any).from}->${(resource as any).to}`;
      console.warn(`[Guardian] Action '${action}' blocked on locked resource: ${resourceId}`);
      return false;
    }
    return true;
  },

  /**
   * Validates the entire project state against basic relational invariants.
   */
  validateProject(project: ProjectData): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const nodeIds = new Set(project.nodes.map(n => n.id));

    project.edges.forEach(e => {
      if (!nodeIds.has(e.from)) errors.push(`Orphaned edge from non-existent node: ${e.from}`);
      if (!nodeIds.has(e.to)) errors.push(`Orphaned edge to non-existent node: ${e.to}`);
    });

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Sweeps the project and identifies structural anomalies.
   * Reinforced for Structural Integrity Phase 2: Proactive Healing.
   */
  protect(project: ProjectData): ProjectData {
    const nodeIds = new Set(project.nodes.map(n => n.id));
    const healedNodes = [...project.nodes];
    const missingIds = new Set<string>();

    // 1. Relational Recovery: Don't prune edges, recover missing nodes as Gaps
    project.edges.forEach(e => {
      if (!nodeIds.has(e.from)) missingIds.add(e.from);
      if (!nodeIds.has(e.to)) missingIds.add(e.to);
    });

    missingIds.forEach(id => {
      if (!nodeIds.has(id)) {
        healedNodes.push({
          id,
          label: `Recovered: ${id.slice(0, 24)}`,
          type: 'gap',
          description: 'Automatically recovered node from relational edge. INVESTIGATIVE BREADCRUMB.',
          tags: ['recovered', 'guardian-healed'],
          sources: [],
          placeholder: true,
          x: Math.random() * 200,
          y: Math.random() * 200
        } as NodeData);
        nodeIds.add(id);
      }
    });

    // 2. Schema Normalization
    const finalizedNodes = healedNodes.map(n => ({
      ...n,
      label: n.label || 'Unnamed Entity',
      type: n.type || 'gap',
      sources: Array.isArray(n.sources) ? n.sources : []
    }));

    // 3. History Management
    const normalizedHistory = (project.history || []).slice(0, 500);

    return {
      ...project,
      nodes: finalizedNodes,
      history: normalizedHistory
    };
  }
};
