import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Standardized safe string normalization to lowercase.
 * Prevents runtime crashes on undefined/null values from AI or imports.
 */
export function normalizeText(val: string | null | undefined): string {
  return (val || "").toLowerCase().trim();
}
