import { ProjectData } from '../types';
import { INITIAL_PROJECT } from '../constants';

/**
 * Ensures a project object conforms to the structural requirements of the current schema.
 * Performs deep structural merging with default values for missing keys.
 */
export function sanitizeProject(data: any): ProjectData {
  if (!data || typeof data !== 'object') return INITIAL_PROJECT;

  // Deep recursive merge helper
  const deepMerge = (target: any, source: any): any => {
    if (source === undefined) return target;
    if (target === null || typeof target !== 'object' || Array.isArray(target)) {
        return source; // Replace primitives or arrays
    }

    const result = { ...target };
    Object.keys(source).forEach(key => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    });
    return result;
  };

  // 1. Start with initial structure
  let sanitized = deepMerge(INITIAL_PROJECT, data);

  // 2. Specialized fixes for known legacy issues
  
  // Ensure nodes and edges are always arrays
  if (!Array.isArray(sanitized.nodes)) sanitized.nodes = [];
  if (!Array.isArray(sanitized.edges)) sanitized.edges = [];
  if (!Array.isArray(sanitized.sections)) sanitized.sections = [];
  if (!Array.isArray(sanitized.documents)) sanitized.documents = [];
  if (!Array.isArray(sanitized.sources)) sanitized.sources = [];
  if (!Array.isArray(sanitized.proposals)) sanitized.proposals = [];

  // Ensure settings exists
  if (!sanitized.settings) sanitized.settings = { ...INITIAL_PROJECT.settings };
  
  // Ensure budget exists and has required fields
  if (!sanitized.settings.budget) {
      sanitized.settings.budget = { ...INITIAL_PROJECT.settings.budget };
  } else {
      // Force defaults for critical budget fields if missing
      sanitized.settings.budget = {
          ...INITIAL_PROJECT.settings.budget,
          ...sanitized.settings.budget
      };
      
      // Ensure lastResetDate is a valid date string
      try {
          new Date(sanitized.settings.budget.lastResetDate).toISOString();
      } catch (e) {
          sanitized.settings.budget.lastResetDate = INITIAL_PROJECT.settings.budget.lastResetDate;
      }
  }

  // Ensure theme is valid
  const validThemes = ['light', 'dark', 'system'];
  if (!validThemes.includes(sanitized.settings.theme)) {
      sanitized.settings.theme = 'system';
  }

  return sanitized as ProjectData;
}
