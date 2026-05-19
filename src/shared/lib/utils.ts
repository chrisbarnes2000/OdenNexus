import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { NodeType } from '../types';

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

/**
 * Extracts the most likely year (4-digit marker) from a string.
 */
export function extractYear(text: string | null | undefined): string | null {
  if (!text) return null;
  const match = text.match(/\b(18|19|20)\d{2}\b/);
  return match ? match[0] : null;
}

/**
 * Attempts to parse and normalize a temporal date string.
 * High-precision: Tries to extract a full date (YYYY-MM-DD).
 * Low-precision: Falls back to extraction of a 4-digit year.
 */
export function sanitizeTemporalDate(text: string | null | undefined): string {
  if (!text) return "";
  const cleaned = text.trim();
  
  // Rule 0: Already ISO-like YYYY-MM-DD
  const isoMatch = cleaned.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) return isoMatch[0];

  // Pattern: Underscore ISO (e.g. 2024_05_17)
  const underscoreMatch = cleaned.match(/\b(\d{4})_(\d{2})_(\d{2})\b/);
  if (underscoreMatch) return `${underscoreMatch[1]}-${underscoreMatch[2]}-${underscoreMatch[3]}`;

  // Rule 1: Textual Date Parsing (e.g. "October 14, 2022" or "14 Oct 2022")
  const months = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"
  };

  const monthNames = "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";

  // Pattern: Month Day Year (October 14, 2022)
  const textualMatch = cleaned.match(new RegExp(`\\b(${monthNames})\\s+(\\d{1,2})[th|st|nd|rd]*[\\s,]+(\\d{4})\\b`, "i"));
  if (textualMatch) {
    const mStr = textualMatch[1].toLowerCase().slice(0, 3) as keyof typeof months;
    const d = textualMatch[2].padStart(2, '0');
    const y = textualMatch[3];
    return `${y}-${months[mStr]}-${d}`;
  }

  // Pattern: Day Month Year (14 October 2022)
  const dmyMatch = cleaned.match(new RegExp(`\\b(\\d{1,2})[th|st|nd|rd]*\\s+(${monthNames})\\s+(\\d{4})\\b`, "i"));
  if (dmyMatch) {
    const d = dmyMatch[1].padStart(2, '0');
    const mStr = dmyMatch[2].toLowerCase().slice(0, 3) as keyof typeof months;
    const y = dmyMatch[3];
    return `${y}-${months[mStr]}-${d}`;
  }

  // Rule 2: Fallback to year extraction
  const year = extractYear(cleaned);
  return year || "";
}

/**
 * Detects authority or legal titles within a label or description.
 */
export function extractAuthorityTitle(text: string | null | undefined): string | null {
  if (!text) return null;
  const titles = [
    'Judge', 'Justice', 'Honorable', 'Hon.', 'Atty', 'Attorney', 'Counsel',
    'Detective', 'Det.', 'Agent', 'Sergeant', 'Sgt.', 'Officer', 'Off.', 'Deputy', 'Sheriff',
    'Prosecutor', 'Solicitor', 'DA', 'ADA', 'District Attorney', 'Defense', 'Barrister',
    'Magistrate', 'Special Agent', 'SA', 'Investigator'
  ];
  
  const regex = new RegExp(`\\b(${titles.join('|')})\\b`, 'i');
  const match = text.match(regex);
  return match ? match[0] : null;
}

/**
 * Infers a NodeType based on keywords in text.
 */
export function inferLegalType(text: string | null | undefined): NodeType | null {
  const t = normalizeText(text);
  if (!t) return null;

  if (t.includes('prosecutor') || t.includes('district attorney') || t.includes('da') || t.includes('ada')) return 'prosecution';
  if (t.includes('defense') || t.includes('attorney') || t.includes('counsel') || t.includes('defense team')) return 'defense';
  if (t.includes('judge') || t.includes('justice') || t.includes('magistrate') || t.includes('honorable')) return 'judge';
  if (t.includes('police') || t.includes('officer') || t.includes('detective') || t.includes('agent') || t.includes('investigator') || t.includes('sheriff')) return 'authority';
  
  return null;
}
