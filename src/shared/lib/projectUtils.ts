import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ProjectData } from '../types';

/**
 * Standard Tailwind class merger
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculates the completion percentage of the project blueprint
 * Assumes a fixed set of 13 primary intelligence categories
 */
export function calculateBlueprintProgress(project: ProjectData): number {
  const values = Object.values(project.blueprint || {});
  const filledCount = values.filter(v => typeof v === 'string' && v.trim().length > 0).length;
  return Math.round((filledCount / 13) * 100);
}

/**
 * Formats token counts for display
 */
export function formatTokenCount(tokens: number): string {
  if (tokens > 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens > 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return tokens.toString();
}
