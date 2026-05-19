import { ProjectData, NodeData, EdgeData, NodeType, Proposal, DocumentData, SourceData, ContextSection } from '../types';
import { Guardian } from './Guardian';
import { normalizeText, sanitizeTemporalDate, extractYear } from './utils';

import { IdentityManager } from './IdentityManager';

/**
 * ATOMIC OPERATORS
 * Low-level pure functions that enforce relational invariants during state changes.
 * Now reinforced with the Guardian enforcement layer.
 */

export const ProjectOperators = {
  /**
   * Adds a node if it doesn't exist by label, or updates it if it does.
   * Reinforced with IdentityManager for proactive resolution.
   */
  upsertNode(project: ProjectData, nodeData: Partial<NodeData> & { label: string }): ProjectData {
    const existing = IdentityManager.resolveCanonical(project, nodeData.label);

    if (existing) {
      // Guardian Lockdown Check
      if (!Guardian.canModify(existing, 'edit')) return project;

      const updatedNodes = project.nodes.map(n => n.id === existing.id ? {
        ...existing,
        ...nodeData,
        description: nodeData.description || existing.description,
        type: nodeData.type || existing.type,
      } : n);
      
      return Guardian.protect({ ...project, nodes: updatedNodes });
    }

    // Guardian Schema Check for new nodes
    const validation = Guardian.validateNode(nodeData);
    if (!validation.valid) {
      console.error("[ProjectOperators] Node validation failed:", validation.errors);
      // We still try to create it but with defaults if critical fields are missing
    }

    const newNode: NodeData = {
      id: crypto.randomUUID(),
      tags: [],
      sources: [],
      x: Math.random() * 800 - 400,
      y: Math.random() * 600 - 300,
      ...nodeData
    } as NodeData;

    return Guardian.protect({ ...project, nodes: [...project.nodes, newNode] });
  },

  /**
   * Removes a node AND redirects/removes associated edges.
   */
  removeNode(project: ProjectData, nodeId: string): ProjectData {
    const node = project.nodes.find(n => n.id === nodeId);
    
    // Guardian Lockdown Check
    if (!Guardian.canModify(node, 'delete')) return project;

    return Guardian.protect({
      ...project,
      nodes: project.nodes.filter(n => n.id !== nodeId),
      edges: project.edges.filter(e => e.from !== nodeId && e.to !== nodeId),
      // Also clean up document references
      documents: project.documents.map(d => ({
        ...d,
        nodeIds: d.nodeIds?.filter(id => id !== nodeId)
      })),
      sections: project.sections.map(s => ({
        ...s,
        linkedNodeIds: s.linkedNodeIds?.filter(id => id !== nodeId)
      }))
    });
  },

  /**
   * Adds an edge, ensuring no duplicates and valid references.
   */
  addEdge(project: ProjectData, edge: EdgeData): ProjectData {
    // Guardian Validation
    const validation = Guardian.validateEdge(edge, project.nodes);
    if (!validation.valid) {
      console.warn("[ProjectOperators] Edge validation failed:", validation.errors);
      return project;
    }

    const isDuplicate = project.edges.some(e => 
      e.from === edge.from && e.to === edge.to && normalizeText(e.label) === normalizeText(edge.label)
    );
    if (isDuplicate) return project;

    return Guardian.protect({ ...project, edges: [...project.edges, edge] });
  },

  /**
   * Merges two nodes, redirecting all edges from B to A.
   */
  mergeNodes(project: ProjectData, nodeAId: string, nodeBId: string, updates: Partial<NodeData>): ProjectData {
    const nodeA = project.nodes.find(n => n.id === nodeAId);
    const nodeB = project.nodes.find(n => n.id === nodeBId);
    
    if (!nodeA || !nodeB) return project;

    // Guardian Lockdown Check
    if (!Guardian.canModify(nodeA, 'merge') || !Guardian.canModify(nodeB, 'merge')) {
      return project;
    }

    const mergedNode: NodeData = {
      ...nodeA,
      ...updates,
      sources: Array.from(new Set([...(nodeA.sources || []), ...(nodeB.sources || [])])),
      tags: Array.from(new Set([...(nodeA.tags || []), ...(nodeB.tags || [])])),
      aliases: Array.from(new Set([...(nodeA.aliases || []), ...(nodeB.aliases || []), nodeB.label])),
    };

    // Edge redirection
    const updatedEdges = project.edges.map(e => {
      let from = e.from;
      let to = e.to;
      if (from === nodeBId) from = nodeAId;
      if (to === nodeBId) to = nodeAId;
      return { ...e, from, to };
    }).filter(e => e.from !== e.to); // Remove self-loops created by merge

    // Add variant mapping
    const nameVariants = { ...(project.nameVariants || {}) };
    if (nodeB.label !== mergedNode.label) {
      nameVariants[nodeB.label] = mergedNode.label;
    }

    return Guardian.protect({
      ...project,
      nodes: project.nodes.filter(n => n.id !== nodeAId && n.id !== nodeBId).concat(mergedNode),
      edges: updatedEdges,
      nameVariants
    });
  },

  /**
   * Adds a name variant for an existing node.
   */
  addVariant(project: ProjectData, variant: string, canonical: string): ProjectData {
    const nameVariants = { ...(project.nameVariants || {}) };
    nameVariants[variant] = canonical;
    return Guardian.protect({ ...project, nameVariants });
  },

  /**
   * SYNC TEMPORAL ANCHORS
   * Audits all nodes and attempts to extract precise dates (YYYY-MM-DD) or years (YYYY).
   * Scans labels and descriptions if explicit temporal markers are missing.
   */
  syncTemporalAnchors(project: ProjectData): ProjectData {
    const updatedNodes = project.nodes.map(node => {
      let nextDate = node.date || "";
      
      // If date is missing or low-precision (just year), try to find higher precision in label/description
      const isLowPrecision = nextDate && nextDate.length === 4;
      
      if (!nextDate || nextDate.trim() === "" || isLowPrecision) {
        const foundInLabel = sanitizeTemporalDate(node.label);
        const foundInDesc = sanitizeTemporalDate(node.description);
        
        // Only override if we found something, and prioritize description (often contains more detail)
        // or if we were at low precision and found high precision
        const bestFound = foundInDesc.length > foundInLabel.length ? foundInDesc : foundInLabel;
        
        if (bestFound && bestFound.length >= nextDate.length) {
          nextDate = bestFound;
        }
      }

      // Final pass: ensure existing dates are standardized
      if (nextDate) {
        nextDate = sanitizeTemporalDate(nextDate);
      }

      // Only update if changed
      if (nextDate !== node.date) {
        return { ...node, date: nextDate };
      }
      return node;
    });

    return Guardian.protect({ ...project, nodes: updatedNodes });
  },

  /**
   * RESOLVE COHESION CONFLICT
   * Unified interface for resolving identity overlaps via different investigative strategies.
   */
  resolveCohesionConflict(
    project: ProjectData, 
    action: 'merge' | 'alias' | 'link' | 'distinct',
    sourceId: string,
    targetId: string,
    options?: { label?: string, type?: NodeType }
  ): ProjectData {
    const sourceNode = project.nodes.find(n => n.id === sourceId);
    if (!sourceNode) return project;

    switch (action) {
      case 'merge':
        // Full structural merge
        return this.mergeNodes(project, targetId, sourceId, { type: options?.type });
      
      case 'alias':
        // Soft merge: convert specific node to an alias of target
        const targetNode = project.nodes.find(n => n.id === targetId);
        if (!targetNode) return project;
        
        const updatedTarget = {
          ...targetNode,
          aliases: Array.from(new Set([...(targetNode.aliases || []), sourceNode.label, ...(sourceNode.aliases || [])]))
        };
        
        // Repoint edges before removing
        let nextP = { ...project };
        nextP.edges = nextP.edges.map(e => ({
          ...e,
          from: e.from === sourceId ? targetId : e.from,
          to: e.to === sourceId ? targetId : e.to
        })).filter(e => e.from !== e.to);
        
        nextP.nodes = nextP.nodes.map(n => n.id === targetId ? updatedTarget : n);
        nextP.nodes = nextP.nodes.filter(n => n.id !== sourceId);
        return Guardian.protect(nextP);

      case 'link':
        // Individual nodes linked via identity-claim edge
        const edge: EdgeData = {
          from: sourceId,
          to: targetId,
          type: 'SAME_AS',
          label: options?.label || 'Identity Cohesion',
          weight: 1,
          cohesionType: 'identity'
        };
        return this.addEdge(project, edge);

      case 'distinct':
        // Explicitly white-list as distinct entities
        const pairTag = `distinct_${sourceId}_${targetId}`;
        const updatedNodes = project.nodes.map(n => 
          (n.id === sourceId || n.id === targetId) 
            ? { ...n, tags: Array.from(new Set([...n.tags, 'explicitly_distinct', pairTag])) } 
            : n
        );
        return Guardian.protect({ ...project, nodes: updatedNodes });

      default:
        return project;
    }
  }
};
