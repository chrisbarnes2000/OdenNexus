import React, { useEffect, useState } from 'react';
import { ExternalLink, Scale, Shield, Briefcase, Building2, LifeBuoy, BookOpen } from 'lucide-react';
import {
  BARNES_VENTURES_CANONICAL_COPY,
  BARNES_VENTURES_SYNC_VERSION,
  BARNES_VENTURES_URLS,
} from '../../shared/config/barnesVenturesSync';
import { BarnesVenturesPartnerCard } from '../../shared/components/governance/BarnesVenturesPartnerCard';
import { AidBaseTicketWidget } from '../../shared/components/governance/AidBaseTicketWidget';
import { cn } from '../../shared/lib/projectUtils';

export type GovernanceSection = 'partner' | 'terms' | 'privacy' | 'careers' | 'support';

interface GovernanceHubProps {
  initialSection?: GovernanceSection;
  onOpenOrigins?: () => void;
  onBackToGuide?: () => void;
}

const GOVERNANCE_BACKLINKS = [
  { label: 'Privacy Policy', href: BARNES_VENTURES_URLS.privacyPolicy },
  { label: 'Terms of Service', href: BARNES_VENTURES_URLS.termsOfService },
  { label: 'Careers & Affiliates', href: BARNES_VENTURES_URLS.careers },
  { label: 'BarnesVentures Hub', href: BARNES_VENTURES_URLS.hub },
] as const;

export const GovernanceHub: React.FC<GovernanceHubProps> = ({
  initialSection = 'partner',
  onOpenOrigins,
  onBackToGuide,
}) => {
  const [section, setSection] = useState<GovernanceSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const tabs: { id: GovernanceSection; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'partner', label: 'BarnesVentures Hub', icon: Building2 },
    { id: 'terms', label: 'Terms of Service', icon: Scale },
    { id: 'privacy', label: 'Privacy Policy', icon: Shield },
    { id: 'careers', label: 'Careers & Collaborations', icon: Briefcase },
    { id: 'support', label: 'Feedback & Support', icon: LifeBuoy },
  ];

  return (
    <div
      id="governance-hub-view"
      className="h-full w-full overflow-y-auto bg-bg text-text font-sans selection:bg-accent/25"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 space-y-10 pb-20">
        {/* Masthead */}
        <header className="border-b border-border pb-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono text-muted">
              Governance, Legal &amp; Ecosystem Alignment · {BARNES_VENTURES_SYNC_VERSION}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {onOpenOrigins && (
                <button
                  type="button"
                  onClick={onOpenOrigins}
                  className="min-h-[44px] px-4 py-2 border border-border rounded-lg text-xs font-medium text-text hover:border-accent hover:text-accent inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
                >
                  <BookOpen size={14} />
                  <span>Origins &amp; RedLotus Lineage</span>
                </button>
              )}
              {onBackToGuide && (
                <button
                  type="button"
                  onClick={onBackToGuide}
                  className="min-h-[44px] px-4 py-2 border border-border rounded-lg text-xs font-medium text-muted hover:text-text hover:border-accent transition-colors focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
                >
                  Return to Quick Start
                </button>
              )}
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-text font-normal [text-wrap:balance]">
            BarnesVentures Governance, Legal Policies &amp; Partner Hub
          </h1>
          <p className="font-serif text-base text-muted leading-relaxed max-w-2xl">
            Public Terms of Service, Privacy Policy, Careers &amp; Collaborations, and AidBase
            support routing aligned with parent hub{' '}
            <a
              href={BARNES_VENTURES_URLS.hub}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              barnesventures.site
            </a>
            .
          </p>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = section === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`governance-tab-${tab.id}`}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={cn(
                    'min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-accent cursor-pointer',
                    isActive
                      ? 'bg-accent text-bg border-accent font-semibold'
                      : 'bg-panel border-border text-muted hover:text-text hover:border-accent/50'
                  )}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Active Section */}
        {section === 'partner' && <BarnesVenturesPartnerCard />}

        {section === 'terms' && (
          <article className="max-w-2xl space-y-6 font-serif text-[15px] leading-[1.8] text-text/90">
            <div className="text-xs font-sans font-semibold text-accent">
              Terms of Service · Downstream Alignment
            </div>
            <h2 className="text-2xl font-serif text-text font-normal">
              ODEN Nexus &amp; BarnesVentures Terms of Service
            </h2>
            <p>
              ODEN Nexus operates under BarnesVentures governance standards while honoring its
              pre-commercial, open-source derivative status built atop the original ODEN system and
              &ldquo;Present, Don&apos;t Conclude!&rdquo; methodology created by{' '}
              <strong className="text-text font-semibold">Kayla Glass (RedLotus)</strong>.
            </p>
            <p>
              Investigators retain sole analytical and legal responsibility for evidentiary records,
              merges, and conclusions. AI outputs are strictly advisory proposals requiring explicit
              human review. Access to AI synthesis and community bridge features requires confirmed
              16+ member status via BarnesVentures GoldenSource.
            </p>
            <p>
              Canonical parent terms govern ecosystem-wide accounts, 16+ membership tokens, and
              shared support routing:{' '}
              <a
                href={BARNES_VENTURES_URLS.termsOfService}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-sans text-sm font-medium"
              >
                <span>Read BarnesVentures Terms of Service</span>
                <ExternalLink size={13} />
              </a>
            </p>
          </article>
        )}

        {section === 'privacy' && (
          <article className="max-w-2xl space-y-6 font-serif text-[15px] leading-[1.8] text-text/90">
            <div className="text-xs font-sans font-semibold text-accent">
              Privacy Policy · Zero-Leak Local-First Architecture
            </div>
            <h2 className="text-2xl font-serif text-text font-normal">
              ODEN Nexus &amp; BarnesVentures Privacy Policy
            </h2>
            <p>
              ODEN Nexus is engineered for local-first privacy. Case evidence, entity graphs, and
              encrypted Bring-Your-Own-Key (WebCrypto AES-GCM) credentials stay within your local
              execution perimeter unless you explicitly invoke Gemini AI analysis or export a
              project file.
            </p>
            <p>
              For the mandatory 16+ Member Gate, your Portable Token is relayed strictly over
              server-side HTTPS to BarnesVentures GoldenSource and verified solely for{' '}
              <code className="font-mono text-xs text-accent">confirmed === true</code> and{' '}
              <code className="font-mono text-xs text-accent">minimumAge &gt;= 16</code>. ODEN Nexus
              never stores raw ID.me birthdates, government IDs, or verification tokens on disk.
            </p>
            <p>
              Review the complete parent company privacy policy:{' '}
              <a
                href={BARNES_VENTURES_URLS.privacyPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-sans text-sm font-medium"
              >
                <span>Read BarnesVentures Privacy Policy</span>
                <ExternalLink size={13} />
              </a>
            </p>
          </article>
        )}

        {section === 'careers' && (
          <article className="max-w-2xl space-y-6 font-serif text-[15px] leading-[1.8] text-text/90">
            <div className="text-xs font-sans font-semibold text-accent">
              Careers, Collaborations &amp; Affiliates
            </div>
            <h2 className="text-2xl font-serif text-text font-normal">
              Collaborate with BarnesVentures &amp; ODEN Nexus
            </h2>
            <p>
              Founded by <strong className="text-text font-semibold">{BARNES_VENTURES_CANONICAL_COPY.founderName}</strong>{' '}
              ({BARNES_VENTURES_CANONICAL_COPY.founderHandle}), BarnesVentures builds resilient,
              neurodivergent-affirming, and safety-critical tools across six platforms.
            </p>
            <p>
              We welcome open-source contributors, accessibility auditors, legal researchers, and
              ecosystem affiliates. All derivative ODEN Nexus work strictly preserves Kayla Glass
              (RedLotus) origin attribution and independent ODEN-AI boundaries.
            </p>
            <p>
              Explore open roles, affiliate tracks, and collaboration inquiries on the parent
              portal:{' '}
              <a
                href={BARNES_VENTURES_URLS.careers}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-sans text-sm font-medium"
              >
                <span>Visit BarnesVentures Careers &amp; Affiliates</span>
                <ExternalLink size={13} />
              </a>
            </p>
          </article>
        )}

        {section === 'support' && (
          <div className="space-y-6">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-sans font-semibold text-accent">
                Unified Support Routing
              </div>
              <h2 className="text-2xl font-serif text-text font-normal">
                BarnesVentures AidBase Feedback &amp; Ticket Intake
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Submit support inquiries, governance questions, or bug reports directly to the
                BarnesVentures AidBase workspace, or use the GitHub QA Trace Console in Quick Start.
              </p>
            </div>
            <AidBaseTicketWidget />
          </div>
        )}

        {/* Public Readable GoldenSource Backlinks Bar */}
        <footer className="border-t border-border pt-6 space-y-3">
          <div className="text-xs font-mono text-muted">
            Public BarnesVentures GoldenSource Legal &amp; Careers Backlinks
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {GOVERNANCE_BACKLINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-lg bg-panel border border-border text-xs font-medium text-text hover:border-accent hover:text-accent inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span>{link.label}</span>
                <ExternalLink size={12} />
              </a>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
};

export default GovernanceHub;
