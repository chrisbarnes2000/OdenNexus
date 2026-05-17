import { NodeData, ProjectData } from '../types';
import { normalizeText } from './utils';

/**
 * IDENTITY MANAGER
 * Centralizes fuzzy matching, canonical resolution, and duplicate detection.
 */
export const IdentityManager = {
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

    // 2. Name Variant (Alias) match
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
  }
};
