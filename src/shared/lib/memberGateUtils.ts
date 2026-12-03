export interface MemberConfirmationPayload {
  confirmed?: boolean;
  minimumAge?: number;
  error?: string;
}

export const ALLOWED_GOLDENSOURCE_ORIGINS = [
  'https://barnesventures.site',
  'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app',
] as const;

export function resolveAllowedGoldenSourceBaseUrl(
  candidate?: string,
  nodeEnv: string = typeof process !== 'undefined' ? process.env.NODE_ENV || 'development' : 'development'
): string {
  const defaultOrigin =
    nodeEnv === 'production' ? ALLOWED_GOLDENSOURCE_ORIGINS[0] : ALLOWED_GOLDENSOURCE_ORIGINS[1];
  if (!candidate || !candidate.trim()) {
    return defaultOrigin;
  }
  try {
    const parsed = new URL(candidate.trim());
    if (parsed.protocol !== 'https:') {
      return defaultOrigin;
    }
    if ((ALLOWED_GOLDENSOURCE_ORIGINS as readonly string[]).includes(parsed.origin)) {
      return parsed.origin;
    }
    return defaultOrigin;
  } catch {
    return defaultOrigin;
  }
}

export function sanitizePortableToken(rawToken: unknown): string | null {
  if (typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (trimmed.length < 4 || trimmed.length > 512) return null;
  if (/[\r\n\0]/.test(trimmed)) return null;
  return trimmed;
}

export function isValidMemberConfirmation(
  httpStatus: number,
  payload: MemberConfirmationPayload | null | undefined
): boolean {
  if (httpStatus !== 200 || !payload) return false;
  return (
    payload.confirmed === true &&
    typeof payload.minimumAge === 'number' &&
    Number.isFinite(payload.minimumAge) &&
    payload.minimumAge >= 16
  );
}
