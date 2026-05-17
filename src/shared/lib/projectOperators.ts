import { ProjectData, NodeData, EdgeData, NodeType, Proposal, DocumentData, SourceData, ContextSection } from '../types';
import { Guardian } from './Guardian';
import { normalizeText } from './utils';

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
  }
};
