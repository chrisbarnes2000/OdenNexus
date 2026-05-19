import { NodeData, ProjectData } from '../types';
import { normalizeText } from './utils';

const PERSON_TYPES: string[] = ['actor', 'witness', 'suspect', 'victim', 'family', 'defendant', 'prosecution', 'defense', 'judge', 'authority'];

/**
 * IDENTITY MANAGER
 * Centralizes fuzzy matching, canonical resolution, and duplicate detection.
 */
export const IdentityManager = {
  /**
   * Checks if a type is person-centric.
   */
  isPersonType(type: string): boolean {
    return PERSON_TYPES.includes(type);
  },

  /**
   * Checks if two types are compatible (either identical or both person-centric).
   */
  areCompatibleTypes(t1: string, t2: string): boolean {
    if (t1 === t2) return true;
    return this.isPersonType(t1) && this.isPersonType(t2);
  },

  /**
   * Performs a robust fuzzy match between two labels.
   */
  isFuzzyMatch(label1: string, label2: string): boolean {
    const l1 = normalizeText(label1).replace(/[^a-z0-9\s]/g, '');
    const l2 = normalizeText(label2).replace(/[^a-z0-9\s]/g, '');
    
    if (l1 === l2) return true;
    
    // Split into significant words
    const words1 = l1.split(/\s+/).filter(w => w.length > 1);
    const words2 = l2.split(/\s+/).filter(w => w.length > 1);
    
    if (words1.length > 0 && words2.length > 0) {
      // Identity subsets (e.g. "John Doe" vs "John Middle Doe")
      const common = words1.filter(w => words2.includes(w));
      
      // If one is a complete word-subset of the other
      if (words1.length >= 2 && words2.length >= 2) {
        if (words1.length <= words2.length && common.length === words1.length) return true;
        if (words2.length < words1.length && common.length === words2.length) return true;
      }
      
      // Handle "First Last" vs "FLast" or similar if needed? 
      // For now, let's keep it to word subsets which is safer.
    }
    
    return false;
  },

  /**
   * Finds a canonical node match based on label, variants, or aliases.
   */
  resolveCanonical(project: ProjectData, label: string): NodeData | null {
    const normalized = normalizeText(label);
    
    // 1. Direct label match
    let match = project.nodes.find(n => normalizeText(n.label) === normalized);
    if (match) return match;

    // 2. Node-level Aliases match
    match = project.nodes.find(n => (n.aliases || []).some(a => normalizeText(a) === normalized));
    if (match) return match;

    // 3. Global Name Variant (Legacy map) match
    const variants = project.nameVariants || {};
    const canonicalLabel = variants[normalized] || 
                          Object.entries(variants).find(([v]) => normalizeText(v) === normalized)?.[1];
    
    if (canonicalLabel) {
      match = project.nodes.find(n => normalizeText(n.label) === normalizeText(canonicalLabel));
      if (match) return match;
    }

    // 3. Robust Fuzzy
    match = project.nodes.find(n => this.isFuzzyMatch(n.label || "", label || ""));
    if (match) return match;

    return null;
  },

  /**
   * Generates a similarity score between two strings (0-1).
   */
  getSimilarity(a: string, b: string): number {
    const s1 = normalizeText(a);
    const s2 = normalizeText(b);
    if (s1 === s2) return 1;
    if (s1 && s2 && (s1.includes(s2) || s2.includes(s1))) return 0.8;
    return 0; // Placeholder for more advanced Levenshtein if needed
  },

  /**
   * Identifies pairs of nodes that are high-probability matches but distinct in the graph.
   * This powers the Relational Cohesion Support System.
   * If incomingNodes is provided, it performs a cross-audit between the import/subset and the existing nodes.
   */
  findCohesionConflicts(project: ProjectData, targetNodes?: NodeData[]) {
    const conflicts: any[] = [];
    const existingNodes = project.nodes;

    if (targetNodes && targetNodes.length > 0) {
      // Cross-Audit Mode: Compare a subset of entities with the full registry
      targetNodes.forEach((nt, idx) => {
        existingNodes.forEach(ne => {
          // Skip if comparing same node
          if (nt.id === ne.id) return;

          const similarity = this.getSimilarity(nt.label || "", ne.label || "");
          const fuzzy = this.isFuzzyMatch(nt.label || "", ne.label || "");

          if (similarity >= 0.8 || fuzzy) {
            // Check if already linked via specific identity edges
            const isIdLinked = project.edges.some(e => 
              (e.from === nt.id && e.to === ne.id && e.type === 'SAME_AS') ||
              (e.from === ne.id && e.to === nt.id && e.type === 'SAME_AS')
            );
            if (isIdLinked) return;

            // Skip if explicitly marked as distinct
            const isExplicitlyDistinct = nt.tags?.includes(`distinct_${nt.id}_${ne.id}`) || 
                                         nt.tags?.includes(`distinct_${ne.id}_${nt.id}`) ||
                                         ne.tags?.includes(`distinct_${nt.id}_${ne.id}`) || 
                                         ne.tags?.includes(`distinct_${ne.id}_${nt.id}`);
            if (isExplicitlyDistinct) return;

            conflicts.push({
              id: `cohesion-audit-${idx}-${ne.id}`,
              nodes: [nt, ne],
              similarity,
              isSubsetAudit: true,
              type: this.areCompatibleTypes(nt.type, ne.type) ? 'potential_duplicate' : 'role_clash',
              description: `Audit entity "${nt.label}" overlaps with record "${ne.label}".`
            });
          }
        });
      });
      return conflicts;
    }

    // Standard Internal Audit Mode
    const nodes = existingNodes;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const n1 = nodes[i];
        const n2 = nodes[j];

        // Skip if already linked via specific identity edges
        const isLinked = project.edges.some(e => 
          (e.from === n1.id && e.to === n2.id && e.type === 'SAME_AS') ||
          (e.from === n2.id && e.to === n1.id && e.type === 'SAME_AS')
        );
        if (isLinked) continue;

        // Skip if explicitly marked as distinct
        const isExplicitlyDistinct = n1.tags?.includes(`distinct_${n1.id}_${n2.id}`) || 
                                     n1.tags?.includes(`distinct_${n2.id}_${n1.id}`) ||
                                     n2.tags?.includes(`distinct_${n1.id}_${n2.id}`) || 
                                     n2.tags?.includes(`distinct_${n2.id}_${n1.id}`);
        if (isExplicitlyDistinct) continue;

        const similarity = this.getSimilarity(n1.label, n2.label);
        const fuzzy = this.isFuzzyMatch(n1.label, n2.label);

        if (similarity >= 0.8 || fuzzy) {
          conflicts.push({
            id: `cohesion-${n1.id}-${n2.id}`,
            nodes: [n1, n2],
            similarity,
            type: this.areCompatibleTypes(n1.type, n2.type) ? 'potential_duplicate' : 'role_clash',
            description: this.areCompatibleTypes(n1.type, n2.type)
              ? `High structural similarity between ${n1.label} and ${n2.label}.`
              : `Identity overlap detected between ${n1.type} and ${n2.type} classifications.`
          });
        }
      }
    }
    return conflicts;
  }
};
