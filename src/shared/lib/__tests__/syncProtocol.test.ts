import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  AIDBASE_CONFIG,
  BARNES_VENTURES_ASSETS,
  BARNES_VENTURES_CANONICAL_COPY,
  BARNES_VENTURES_PORTFOLIO,
  BARNES_VENTURES_SYNC_VERSION,
  BARNES_VENTURES_URLS,
} from '../../config/barnesVenturesSync';
import {
  isValidMemberConfirmation,
  resolveAllowedGoldenSourceBaseUrl,
  sanitizePortableToken,
} from '../memberGateUtils';

describe('BarnesVentures GoldenSource SYNC Protocol (2026.12.sync-v1)', () => {
  it('enforces strict 16+ Member Gate API check rules', () => {
    expect(isValidMemberConfirmation(200, { confirmed: true, minimumAge: 16 })).toBe(true);
    expect(isValidMemberConfirmation(200, { confirmed: true, minimumAge: 21 })).toBe(true);
    expect(isValidMemberConfirmation(200, { confirmed: true, minimumAge: 15 })).toBe(false);
    expect(isValidMemberConfirmation(200, { confirmed: false, minimumAge: 18 })).toBe(false);
    expect(isValidMemberConfirmation(401, { confirmed: true, minimumAge: 18 })).toBe(false);
    expect(isValidMemberConfirmation(500, null)).toBe(false);
  });

  it('sanitizes portable tokens and restricts GoldenSource upstream origins', () => {
    expect(sanitizePortableToken('  valid-token-1234  ')).toBe('valid-token-1234');
    expect(sanitizePortableToken('abc')).toBeNull();
    expect(sanitizePortableToken('bad\ntoken')).toBeNull();
    expect(sanitizePortableToken(null)).toBeNull();

    expect(resolveAllowedGoldenSourceBaseUrl('https://barnesventures.site')).toBe(
      'https://barnesventures.site'
    );
    expect(
      resolveAllowedGoldenSourceBaseUrl(
        'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api'
      )
    ).toBe('https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app');
    expect(resolveAllowedGoldenSourceBaseUrl('https://evil.example.com', 'production')).toBe(
      'https://barnesventures.site'
    );
    expect(resolveAllowedGoldenSourceBaseUrl('http://127.0.0.1:3000', 'development')).toBe(
      'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app'
    );
  });

  it('includes all 6 target portfolio platforms and canonical attributions', () => {
    expect(BARNES_VENTURES_SYNC_VERSION).toBe('2026.12.sync-v1');
    expect(BARNES_VENTURES_PORTFOLIO.map((p) => p.id)).toEqual([
      'rapportverse',
      'ascend-ats',
      'mentra-collective',
      'minibarnmaster',
      'lifecreatesart',
      'oden-nexus',
    ]);
    expect(BARNES_VENTURES_CANONICAL_COPY.founderName).toContain('Christopher (Chris) Barnes');
    expect(BARNES_VENTURES_CANONICAL_COPY.odenRedLotusGuardrail).toContain('Kayla Glass (RedLotus)');
    expect(BARNES_VENTURES_CANONICAL_COPY.northWestShedsGuardrail).toContain('NorthWestSheds');
    expect(BARNES_VENTURES_ASSETS.crestLogo).toContain('BarnesVenturesLogo1_crest_512.png');
  });

  it('defines AidBase ticket form and public legal/careers backlinks', () => {
    expect(AIDBASE_CONFIG.ticketFormID).toBe('pd6WGk8WX90jidw5ri8k2');
    expect(AIDBASE_CONFIG.referenceID).toBe('bv-oden-nexus');
    expect(AIDBASE_CONFIG.hostedFallbackUrl).toBe(
      'https://hosted.aidbase.ai/tickets/pd6WGk8WX90jidw5ri8k2?referenceID=bv-oden-nexus'
    );
    expect(BARNES_VENTURES_URLS.privacyPolicy).toBe('https://barnesventures.site/Privacy-Policy');
    expect(BARNES_VENTURES_URLS.termsOfService).toBe('https://barnesventures.site/Terms-of-Service');
    expect(BARNES_VENTURES_URLS.careers).toBe('https://barnesventures.site/Careers');
    expect(BARNES_VENTURES_URLS.hub).toBe('https://barnesventures.site');
  });

  it('keeps private keys out of client VITE_ env prefixes and new modules under 500 lines', () => {
    const envExample = fs.readFileSync(path.resolve(process.cwd(), '.env.example'), 'utf-8');
    expect(envExample).not.toMatch(/^VITE_.*(API_KEY|SECRET|VENTURE)/m);
    expect(envExample).toMatch(/^VENTURE_API_KEY=/m);

    const newFiles = [
      'src/shared/config/barnesVenturesSync.ts',
      'src/shared/lib/memberGateUtils.ts',
      'src/shared/context/MemberGateContext.tsx',
      'src/shared/components/governance/MemberGateModal.tsx',
      'src/shared/components/governance/MemberGateBanner.tsx',
      'src/shared/components/governance/AidBaseTicketWidget.tsx',
      'src/shared/components/governance/BarnesVenturesPartnerCard.tsx',
      'src/zones/governance/GovernanceHub.tsx',
    ];

    for (const relPath of newFiles) {
      const lineCount = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf-8').split('\n').length;
      expect(lineCount).toBeLessThan(500);
    }
  });
});
