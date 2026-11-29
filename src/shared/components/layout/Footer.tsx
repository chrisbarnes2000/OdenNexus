import React from 'react';
import { Shield, ExternalLink, Activity } from 'lucide-react';
import { cn } from '../../lib/projectUtils';
import pkg from '../../../../package.json';

interface FooterProps {
  version?: string;
  onOpenRapportVerse?: () => void;
  onOpenOrigins?: () => void;
  activeTab?: string;
}

export const Footer: React.FC<FooterProps> = ({ 
  version = pkg.version,
  onOpenRapportVerse,
  onOpenOrigins,
  activeTab 
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer 
      id="oden-app-footer" 
      className="flex-shrink-0 border-t border-border bg-panel px-4 sm:px-6 py-2 text-[10px] text-muted flex flex-col sm:flex-row items-center justify-between gap-2 z-40 select-none"
    >
      {/* Left: System Identification, Attribution & Scoped Copyright */}
      <div className="flex items-center gap-2 text-center sm:text-left flex-wrap justify-center sm:justify-start">
        <span className="font-semibold text-text tracking-[1px]">ODEN NEXUS</span>
        <span className="opacity-40">•</span>
        <span>
          Original ODEN &amp; methodology by{' '}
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
        </span>
        <span className="opacity-40">•</span>
        <span>
          Nexus enhancements © {currentYear}{' '}
          <a
            id="footer-rapportverse-link"
            href="https://rapprt.space"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-1 font-medium transition-colors"
          >
            Barnes Ventures / RapportVerse
            <ExternalLink size={10} className="inline opacity-70" />
          </a>
        </span>
        {onOpenOrigins && (
          <button
            id="footer-origins-trigger"
            type="button"
            onClick={onOpenOrigins}
            title="Open Origins, History & Attribution Monograph (#origins)"
            className={cn(
              "ml-1.5 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono transition-all cursor-pointer",
              activeTab === 'origins'
                ? "bg-accent/20 text-accent border border-accent/40 font-bold"
                : "bg-surface/50 text-muted/80 hover:text-accent hover:bg-surface border border-border/40"
            )}
          >
            Origins &amp; Credit
          </button>
        )}
        {onOpenRapportVerse && (
          <button
            id="footer-rapportverse-secret-trigger"
            type="button"
            onClick={onOpenRapportVerse}
            title="Open RapportVerse Alignment Bridge (#rapportverse)"
            className={cn(
              "ml-1 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono transition-all cursor-pointer",
              activeTab === 'rapportverse'
                ? "bg-accent/20 text-accent border border-accent/40 font-bold"
                : "bg-surface/50 text-muted/60 hover:text-accent hover:bg-surface border border-border/40"
            )}
          >
            Bridge
          </button>
        )}
      </div>

      {/* Right: Operational Status & Engine Architecture */}
      <div className="flex items-center gap-3 sm:gap-4 text-[9px] uppercase tracking-[1.5px] font-mono opacity-80">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-muted hidden md:inline">SYSTEM ONLINE</span>
        </div>
        <span className="opacity-30">•</span>
        <span className="text-muted">v{version}</span>
        <span className="opacity-30 hidden sm:inline">•</span>
        <div className="hidden sm:flex items-center gap-1 text-muted">
          <Shield size={11} className="text-accent/70" />
          <span>ZERO-LEAK EVIDENCE ARCHITECTURE</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
