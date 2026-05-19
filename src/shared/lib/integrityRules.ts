import { ProjectData, NodeData, EdgeData } from '../types';
import { IdentityManager } from './IdentityManager';
import { normalizeText, sanitizeTemporalDate, extractYear } from './utils';

export interface AuditResult {
  id: string;
  pass: boolean;
  title: string;
  detail: string;
  impact: string;
  failingNodeIds?: string[];
  hasFix?: boolean;
  targetPhaseId?: string | null;
}

export interface AuditRule {
  id: string;
  title: string;
  impact: string;
  targetPhaseId?: string;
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
    targetPhaseId: 'ph1',
    check: (project, { nodes }) => {
      const verified = nodes.filter(n => !n.placeholder);
      const pass = verified.length > 3;
      return {
        pass,
        detail: pass 
          ? `${verified.length} verified entities currently active on the map.`
          : 'Your investigation needs more confirmed entities beyond basic placeholders. Review Lead Strategy Phase One.'
      };
    }
  },
  {
    id: 'gaps-documented',
    title: 'Methodology Gaps',
    impact: 'Structural Silence',
    targetPhaseId: 'ph5',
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
      const noSource = nodes.filter(n => !n.placeholder && (!n.sources.length || n.sources.every(s => !s.label.trim())));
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
          : `${isolated.length} entities lack relational anchors. A methodology requires interconnected patterns.`,
        failingNodeIds: isolated.map(n => n.id)
      };
    }
  },
  {
    id: 'structural-convergence',
    title: 'Structural Convergence',
    impact: 'Case Resolution',
    targetPhaseId: 'ph6',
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
    targetPhaseId: 'ph1',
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
      const verified = nodes.filter(n => !n.placeholder);
      const failingIds: string[] = [];
      
      const isFuzzyMatch = IdentityManager.isFuzzyMatch.bind(IdentityManager);

      for (let i = 0; i < verified.length; i++) {
        for (let j = i + 1; j < verified.length; j++) {
          if (isFuzzyMatch(verified[i].label, verified[j].label)) {
            failingIds.push(verified[i].id);
            failingIds.push(verified[j].id);
          }
        }
      }
      
      const uniqueIds = Array.from(new Set(failingIds));
      const pass = uniqueIds.length === 0;
      return {
        pass,
        detail: pass
          ? 'No overlapping entity identities detected.'
          : `Potential duplicate or fuzzy identities detected for ${uniqueIds.length} nodes. Review naming conventions.`,
        failingNodeIds: uniqueIds
      };
    },
    quickFix: (project) => {
      // Find the first pair of duplicates and merge them
      const nodes = project.nodes;
      
      const isFuzzyMatch = IdentityManager.isFuzzyMatch.bind(IdentityManager);

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (isFuzzyMatch(nodes[i].label, nodes[j].label)) {
            const nodeA = nodes[i];
            const nodeB = nodes[j];
            
            // Choose target based on label length to preserve most context
            const target = nodeA.label.length >= nodeB.label.length ? nodeA : nodeB;
            const obsolete = target.id === nodeA.id ? nodeB : nodeA;

            const mergedNode = { 
              ...target, 
              sources: Array.from(new Set([...nodeA.sources.map(s => s.label), ...nodeB.sources.map(s => s.label)]))
                .map(label => [...nodeA.sources, ...nodeB.sources].find(s => s.label === label)) as any
            };
            
            return {
              ...project,
              nodes: project.nodes.filter(n => n.id !== nodeA.id && n.id !== nodeB.id).concat(mergedNode as any),
              edges: project.edges.map(e => {
                let from = e.from;
                let to = e.to;
                if (from === obsolete.id) from = target.id;
                if (to === obsolete.id) to = target.id;
                return { ...e, from, to };
              }).filter(e => e.from !== e.to) // Remove self-loops created by merge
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
    targetPhaseId: 'ph3',
    check: (project, { nodes }) => {
      const verifiedEvents = nodes.filter(n => !n.placeholder && n.type === 'event');
      const yearRegex = /\d{4}/;
      const noDate = verifiedEvents.filter(n => {
        const inDesc = yearRegex.test(n.description || '');
        const inLabel = yearRegex.test(n.label || '');
        const inDate = yearRegex.test(n.date || '');
        return !inDesc && !inLabel && !inDate;
      });
      const pass = noDate.length === 0 || verifiedEvents.length === 0;
      return {
        pass,
        detail: pass 
          ? 'Confirmed event nodes possess the required temporal grounding (4-digit year markers).' 
          : `${noDate.length} confirmed events lack year markers in their classification profile (Label, Description, or Temporal Date).`,
        failingNodeIds: noDate.map(n => n.id)
      };
    },
    quickFix: (project) => {
      const updatedNodes = project.nodes.map(node => {
        let nextDate = node.date || "";
        const isLowPrecision = nextDate && nextDate.length === 4;
        
        if (!nextDate || nextDate.trim() === "" || isLowPrecision) {
          const foundInLabel = sanitizeTemporalDate(node.label);
          const foundInDesc = sanitizeTemporalDate(node.description);
          const bestFound = foundInDesc.length > foundInLabel.length ? foundInDesc : foundInLabel;
          
          if (bestFound && bestFound.length >= nextDate.length) {
            nextDate = bestFound;
          }
        }

        const sanitized = sanitizeTemporalDate(nextDate);
        if (sanitized !== node.date) {
          return { ...node, date: sanitized };
        }
        return node;
      });
      return { ...project, nodes: updatedNodes };
    }
  }
];
