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

  // Ensure premium settings are safely initialized
  if (!sanitized.settings.premium) {
    sanitized.settings.premium = { ...INITIAL_PROJECT.settings.premium };
  } else {
    sanitized.settings.premium = {
      ...INITIAL_PROJECT.settings.premium,
      ...sanitized.settings.premium
    };
  }

  // Migrate legacy data
  sanitized.nodes = sanitized.nodes.map((node: any) => {
    let updatedNode = { ...node };
    // Migrate legacy 'alias' type to 'victim'
    if (updatedNode.type === 'alias') {
      updatedNode.type = 'victim';
    }
    // Ensure aliases array exists for internal name consistency
    if (!updatedNode.aliases) {
      updatedNode.aliases = [];
    }
    // Ensure tags array exists
    if (!updatedNode.tags) {
      updatedNode.tags = [];
    }
    // Ensure trustMetrics exists or defaults safely
    if (!updatedNode.trustMetrics || typeof updatedNode.trustMetrics !== 'object') {
      updatedNode.trustMetrics = {
        credibility: 7,
        reliability: 8,
        intimacy: 6,
        selfOrientation: 3,
        updatedAt: new Date().toISOString()
      };
    }
    return updatedNode;
  });

  // Final Pass: Clean up corrupted binary data from JSON imports
  sanitized.documents = sanitized.documents.map((doc: any) => {
    if (doc.blob && !(doc.blob instanceof Blob)) {
      delete doc.blob;
    }

    // Recovery: If we have imageData (base64) but no blob, try to reconstruct blob
    // This dramatically improves preview performance for large files (PDFs/Images)
    // as it allows the browser to use a URL pointer rather than loading a massive string into memory.
    if (!doc.blob && doc.imageData && typeof doc.imageData === 'string' && doc.imageData.startsWith('data:')) {
      try {
        const parts = doc.imageData.split(',');
        if (parts.length === 2) {
          const mime = parts[0].match(/:(.*?);/)?.[1];
          const b64Data = parts[1];
          
          // Efficient conversion for large binaries
          const binaryString = atob(b64Data);
          const len = binaryString.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          doc.blob = new Blob([bytes], { type: mime || doc.mimeType });
        }
      } catch (err) {
        console.error("Failed to recover blob from imageData:", err);
      }
    }
    return doc;
  });

  return sanitized as ProjectData;
}
