import React from 'react';
import { Shield, ExternalLink } from 'lucide-react';
import { cn } from '../../lib/projectUtils';
import pkg from '../../../../package.json';
import type { GovernanceSection } from '../../../zones/governance/GovernanceHub';
import { BARNES_VENTURES_URLS } from '../../config/barnesVenturesSync';

interface FooterProps {
  version?: string;
  onOpenRapportVerse?: () => void;
  onOpenOrigins?: () => void;
  onOpenGovernance?: (section: GovernanceSection) => void;
  activeTab?: string;
}

export const Footer: React.FC<FooterProps> = ({ 
  version = pkg.version,
  onOpenRapportVerse,
  onOpenOrigins,
  onOpenGovernance,
  activeTab 
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer 
      id="oden-app-footer" 
      className="flex-shrink-0 border-t border-border bg-panel px-4 sm:px-6 py-2 text-[11px] text-muted flex flex-col lg:flex-row items-center justify-between gap-2 z-40 select-none"
    >
      {/* Left: System Identification, Attribution & Scoped Copyright */}
      <div className="flex items-center gap-2 text-center sm:text-left flex-wrap justify-center sm:justify-start">
        <span className="font-semibold text-text tracking-[1px]">ODEN NEXUS</span>
        <span className="opacity-40" aria-hidden="true">·</span>
        <span>
          Original ODEN &amp; methodology by{' '}
          {onOpenOrigins ? (
            <button
              id="footer-redlotus-link"
              type="button"
              onClick={onOpenOrigins}
              title="Open Origins, Lineage & Official Platform Directory (#origins)"
              className={cn(
                "inline-flex items-center gap-1 font-medium transition-colors cursor-pointer underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent",
                activeTab === 'origins'
                  ? "text-accent underline font-semibold"
                  : "text-text hover:text-accent"
              )}
            >
              Kayla Glass (RedLotus)
            </button>
          ) : (
            <a
              id="footer-redlotus-link"
              href="https://odensystem.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text hover:text-accent hover:underline inline-flex items-center gap-1 font-medium transition-colors"
            >
              Kayla Glass (RedLotus)
              <ExternalLink size={10} className="inline opacity-70" />
            </a>
          )}
        </span>
        <span className="opacity-40" aria-hidden="true">·</span>
        <span>
          Nexus enhancements © {currentYear}{' '}
          <a
            id="footer-barnesventures-link"
            href={BARNES_VENTURES_URLS.hub}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-1 font-medium transition-colors"
          >
            Barnes Ventures
            <ExternalLink size={10} className="inline opacity-70" />
          </a>
        </span>
        {onOpenRapportVerse && (
          <button
            id="footer-rapportverse-secret-trigger"
            type="button"
            onClick={onOpenRapportVerse}
            title="Open RapportVerse Alignment Bridge (#rapportverse)"
            className={cn(
              "ml-1 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-mono transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-accent",
              activeTab === 'rapportverse'
                ? "bg-accent/20 text-accent border border-accent/40 font-bold"
                : "bg-surface/50 text-muted hover:text-accent hover:bg-surface border border-border/40"
            )}
          >
            Bridge
          </button>
        )}
      </div>

      {/* Right: Public Governance Links & Architecture */}
      <div className="flex items-center gap-3 flex-wrap justify-center text-[11px] font-sans">
        {onOpenGovernance ? (
          <>
            <button
              id="footer-partner-hub-btn"
              type="button"
              onClick={() => onOpenGovernance('partner')}
              className="text-muted hover:text-accent hover:underline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              Partner Hub
            </button>
            <span className="opacity-30" aria-hidden="true">·</span>
            <button
              id="footer-privacy-btn"
              type="button"
              onClick={() => onOpenGovernance('privacy')}
              className="text-muted hover:text-accent hover:underline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              Privacy
            </button>
            <span className="opacity-30" aria-hidden="true">·</span>
            <button
              id="footer-terms-btn"
              type="button"
              onClick={() => onOpenGovernance('terms')}
              className="text-muted hover:text-accent hover:underline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              Terms
            </button>
            <span className="opacity-30" aria-hidden="true">·</span>
            <button
              id="footer-careers-btn"
              type="button"
              onClick={() => onOpenGovernance('careers')}
              className="text-muted hover:text-accent hover:underline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              Careers
            </button>
            <span className="opacity-30" aria-hidden="true">·</span>
            <button
              id="footer-support-btn"
              type="button"
              onClick={() => onOpenGovernance('support')}
              className="text-muted hover:text-accent hover:underline transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
            >
              Support
            </button>
          </>
        ) : (
          <>
            <a href={BARNES_VENTURES_URLS.privacyPolicy} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
              Privacy
            </a>
            <a href={BARNES_VENTURES_URLS.termsOfService} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
              Terms
            </a>
            <a href={BARNES_VENTURES_URLS.careers} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
              Careers
            </a>
          </>
        )}
        <span className="opacity-30 hidden sm:inline" aria-hidden="true">·</span>
        <span className="text-muted font-mono text-[10px] tabular-nums">v{version}</span>
        <span className="opacity-30 hidden md:inline" aria-hidden="true">·</span>
        <div className="hidden md:flex items-center gap-1 text-muted font-mono text-[10px]">
          <Shield size={11} className="text-accent/70" />
          <span>ZERO-LEAK LOCAL-FIRST</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
