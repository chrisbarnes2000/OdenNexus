import { NodeData, ProjectData } from '../types';

/**
 * IDENTITY MANAGER
 * Centralizes fuzzy matching, canonical resolution, and duplicate detection.
 */
export const IdentityManager = {
  /**
   * Finds a canonical node match based on label, variants, or aliases.
   */
  resolveCanonical(project: ProjectData, label: string): NodeData | null {
    const normalized = label.trim().toLowerCase();
    
    // 1. Direct label match
    let match = project.nodes.find(n => n.label.toLowerCase() === normalized);
    if (match) return match;

    // 2. Name Variant (Alias) match
    const variants = project.nameVariants || {};
    const canonicalLabel = variants[label] || 
                          Object.entries(variants).find(([v]) => v.toLowerCase() === normalized)?.[1];
    
    if (canonicalLabel) {
      match = project.nodes.find(n => n.label.toLowerCase() === canonicalLabel.toLowerCase());
      if (match) return match;
    }

    // 3. Simple Fuzzy (Prefix/Suffix) - Only if length > 4 to avoid false positives
    if (normalized.length > 4) {
      match = project.nodes.find(n => {
        const nodeLabel = n.label.toLowerCase();
        return nodeLabel.startsWith(normalized) || normalized.startsWith(nodeLabel);
      });
      if (match) return match;
    }

    return null;
  },

  /**
   * Generates a similarity score between two strings (0-1).
   */
  getSimilarity(a: string, b: string): number {
    const s1 = a.toLowerCase().trim();
    const s2 = b.toLowerCase().trim();
    if (s1 === s2) return 1;
    if (s1.includes(s2) || s2.includes(s1)) return 0.8;
    return 0; // Placeholder for more advanced Levenshtein if needed
  }
};
