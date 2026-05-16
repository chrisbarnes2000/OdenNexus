import { ProjectData, NodeData, EdgeData } from '../types';

export interface AuditResult {
  id: string;
  pass: boolean;
  title: string;
  detail: string;
  impact: string;
  failingNodeIds?: string[];
  hasFix?: boolean;
}

export interface AuditRule {
  id: string;
  title: string;
  impact: string;
  check: (project: ProjectData, context: { 
    nodes: NodeData[], 
    edges: EdgeData[], 
    edgeCountById: Record<string, number> 
  }) => { pass: boolean, detail: string, failingNodeIds?: string[] };
  quickFix?: (project: ProjectData) => ProjectData;
}

export const METHODOLOGY_RULES: AuditRule[] = [
  {
    id: 'nodes-mapped',
    title: 'Entities Mapped',
    impact: 'Baseline',
    check: (project, { nodes }) => {
      const pass = nodes.length > 0;
      return {
        pass,
        detail: pass 
          ? `${nodes.length} entities currently active on the map.`
          : 'Your investigation needs entities — people, institutions, evidence gaps, locations.'
      };
    }
  },
  {
    id: 'gaps-documented',
    title: 'Methodology Gaps',
    impact: 'Structural Silence',
    check: (project, { nodes }) => {
      const gaps = nodes.filter(n => n.type === 'gap');
      const pass = gaps.length > 0;
      return {
        pass,
        detail: pass
          ? `${gaps.length} systemic absences correctly identified.`
          : 'The methodology is built around documented absences. You need at least one gap node.'
      };
    }
  },
  {
    id: 'source-verification',
    title: 'Source Anchors',
    impact: 'Traceability',
    check: (project, { nodes }) => {
      const noSource = nodes.filter(n => !n.sources.length || n.sources.every(s => !s.label.trim()));
      const pass = noSource.length === 0;
      return {
        pass,
        detail: pass
          ? 'Every entity on the map has at least one source attached.'
          : `Sources missing for: ${noSource.map(n => n.label).slice(0, 3).join(', ')}${noSource.length > 3 ? '...' : ''}`,
        failingNodeIds: noSource.map(n => n.id)
      };
    }
  },
  {
    id: 'network-cohesion',
    title: 'Relational Cohesion',
    impact: 'Relational Integrity',
    check: (project, { nodes, edgeCountById }) => {
      const isolated = nodes.filter(n => !edgeCountById[n.id]);
      const pass = isolated.length === 0 || nodes.length <= 1;
      return {
        pass,
        detail: pass
          ? 'No isolated entities detected.'
          : `${isolated.length} nodes have no connections, suggesting incomplete mapping.`,
        failingNodeIds: isolated.map(n => n.id)
      };
    }
  },
  {
    id: 'structural-convergence',
    title: 'Structural Convergence',
    impact: 'Case Resolution',
    check: (project, { nodes, edges }) => {
      const convergenceNodes = nodes.filter(n => {
        const myEdges = edges.filter(e => e.from === n.id || e.to === n.id);
        const types = new Set(myEdges.map(e => e.type));
        return myEdges.length >= 3 && types.size >= 2;
      });
      const pass = convergenceNodes.length > 0 || nodes.length < 4;
      return {
        pass,
        detail: pass
          ? 'Structural convergence points identified.'
          : 'Missing convergence points — multiple independent threads leading to the same entity.',
        failingNodeIds: pass ? [] : nodes.filter(n => edges.filter(e => e.from === n.id || e.to === n.id).length < 2).map(n => n.id)
      };
    }
  },
  {
    id: 'baseline-locked',
    title: 'Baseline Parameters',
    impact: 'Logical Foundation',
    check: (project) => {
      const bp = project.blueprint || {};
      const pass = !!(bp['bp-event'] && bp['bp-period'] && bp['bp-claim']);
      return {
        pass,
        detail: pass
          ? 'Phase 01 baseline fields are correctly parameterized.'
          : 'Define "Event", "Period", and "Claim" in Phase 01 to lock the logical foundation.'
      };
    }
  },
  {
    id: 'entity-resolution',
    title: 'Entity Resolution',
    impact: 'Identity Integrity',
    check: (project, { nodes }) => {
      const failingIds: string[] = [];
      const labels = new Set<string>();
      for (const node of nodes) {
        const label = node.label.toLowerCase().trim();
        if (labels.has(label)) {
          // Find all nodes with this label
          nodes.filter(n => n.label.toLowerCase().trim() === label).forEach(n => failingIds.push(n.id));
        }
        labels.add(label);
      }
      const uniqueIds = Array.from(new Set(failingIds));
      const pass = uniqueIds.length === 0;
      return {
        pass,
        detail: pass
          ? 'No overlapping entity identities detected.'
          : `Potential duplicate identities detected for ${uniqueIds.length} nodes.`,
        failingNodeIds: uniqueIds
      };
    },
    quickFix: (project) => {
      // Find the first pair of duplicates and merge them
      const nodes = project.nodes;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (nodes[i].label.toLowerCase().trim() === nodes[j].label.toLowerCase().trim()) {
            // Lazy import ProjectOperators if needed or just use it since it's in the same lib folder (mostly)
            // But we already have it imported in projectActions
            // Actually, we can just return the merged project
            const nodeA = nodes[i];
            const nodeB = nodes[j];
            const mergedNode = { ...nodeA, sources: [...nodeA.sources, ...nodeB.sources] };
            return {
              ...project,
              nodes: project.nodes.filter(n => n.id !== nodeA.id && n.id !== nodeB.id).concat(mergedNode as any),
              edges: project.edges.map(e => {
                let from = e.from;
                let to = e.to;
                if (from === nodeB.id) from = nodeA.id;
                if (to === nodeB.id) to = nodeA.id;
                return { ...e, from, to };
              })
            };
          }
        }
      }
      return project;
    }
  },
  {
    id: 'reference-integrity',
    title: 'Reference Integrity',
    impact: 'Database Integrity',
    check: (project, { edges }) => {
      const nodeIds = new Set(project.nodes.map(n => n.id));
      const orphanedEdges = edges.filter(e => !nodeIds.has(e.from) || !nodeIds.has(e.to));
      const pass = orphanedEdges.length === 0;
      return {
        pass,
        detail: pass
          ? 'All relational references point to valid entities.'
          : `${orphanedEdges.length} connections point to non-existent entities.`
      };
    },
    quickFix: (project) => {
      const nodeIds = new Set(project.nodes.map(n => n.id));
      const orphanedEdges = project.edges.filter(e => !nodeIds.has(e.from) || !nodeIds.has(e.to));
      
      const newNodes = [...project.nodes];
      const missingIds = new Set<string>();
      
      orphanedEdges.forEach(e => {
        if (!nodeIds.has(e.from)) missingIds.add(e.from);
        if (!nodeIds.has(e.to)) missingIds.add(e.to);
      });

      missingIds.forEach(id => {
        newNodes.push({
          id,
          label: `Recovered Entity: ${id.slice(0, 24)}`,
          type: 'gap',
          description: 'Automatically recovered entity from orphaned relational edge. Needs source verification.',
          tags: ['recovered', 'orphaned'],
          sources: [],
          placeholder: true,
          x: Math.random() * 800,
          y: Math.random() * 600
        });
      });

      return {
        ...project,
        nodes: newNodes
      };
    }
  },
  {
    id: 'chronological-depth',
    title: 'Chronological Depth',
    impact: 'Temporal Grounding',
    check: (project, { nodes }) => {
      const noDate = nodes.filter(n => n.type === 'event' && !(n.description || '').match(/\d{4}/));
      const pass = noDate.length === 0 || nodes.filter(n => n.type === 'event').length === 0;
      return {
        pass,
        detail: pass 
          ? 'Event nodes have temporal markers.' 
          : `${noDate.length} events lack year markers in their description.`,
        failingNodeIds: noDate.map(n => n.id)
      };
    }
  }
];
