import React, { useState } from 'react';
import { ExternalLink, ShieldCheck, CheckCircle2, Lock, Building2 } from 'lucide-react';
import {
  BARNES_VENTURES_ASSETS,
  BARNES_VENTURES_CANONICAL_COPY,
  BARNES_VENTURES_PORTFOLIO,
  BARNES_VENTURES_SYNC_VERSION,
  BARNES_VENTURES_RELEASE,
  BARNES_VENTURES_URLS,
} from '../../config/barnesVenturesSync';
import { useMemberGate } from '../../context/MemberGateContext';

export const BarnesVenturesPartnerCard: React.FC = () => {
  const { verified, minimumAge, openGateModal, resetVerification } = useMemberGate();
  const [crestError, setCrestError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);

  return (
    <section
      aria-label="BarnesVentures Partner Hub"
      className="bg-[#060E1E] text-[#F8FAFC] border border-[#38BDF8]/25 rounded-2xl overflow-hidden font-sans"
    >
      {/* Header Banner */}
      <div className="relative h-44 sm:h-52 w-full bg-[#0B1528] border-b border-white/10 overflow-hidden">
        {!bannerError ? (
          <img
            src={BARNES_VENTURES_ASSETS.headerBanner}
            alt="BarnesVentures GoldenSource Header Banner"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#060E1E] via-[#0B1528] to-[#0F2744] flex items-center justify-center">
            <Building2 size={44} className="text-[#38BDF8]/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060E1E] via-[#060E1E]/60 to-transparent" />

        <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#0B1528] border border-[#38BDF8]/40 overflow-hidden flex items-center justify-center shrink-0">
              {!crestError ? (
                <img
                  src={BARNES_VENTURES_ASSETS.crestLogo}
                  alt="BarnesVentures Official Crest"
                  referrerPolicy="no-referrer"
                  onError={() => setCrestError(true)}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <ShieldCheck size={28} className="text-[#38BDF8]" />
              )}
            </div>
            <div>
              <div className="text-xs font-mono text-[#38BDF8]">
                BarnesVentures GoldenSource · {BARNES_VENTURES_RELEASE} · {BARNES_VENTURES_SYNC_VERSION}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight [text-wrap:balance]">
                BarnesVentures Ecosystem Hub
              </h2>
            </div>
          </div>

          <a
            href={BARNES_VENTURES_URLS.hub}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#38BDF8] text-[#060E1E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#7DD3FC] transition-colors focus-visible:outline-2 focus-visible:outline-white shrink-0"
          >
            <span>barnesventures.site</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Founder & Canonical Copy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-[#0B1528] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="w-20 h-20 rounded-xl bg-[#060E1E] border border-[#38BDF8]/30 overflow-hidden flex items-center justify-center shrink-0">
                {!portraitError ? (
                  <img
                    src={BARNES_VENTURES_ASSETS.founderPortrait}
                    alt="Christopher (Chris) Barnes Founder Portrait"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-mono font-semibold text-[#38BDF8]">CB</span>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#10B981]">
                  {BARNES_VENTURES_CANONICAL_COPY.founderHandle} · Founder &amp; Lead Architect
                </div>
                <h3 className="text-lg font-semibold text-white">
                  {BARNES_VENTURES_CANONICAL_COPY.founderName}
                </h3>
                <p className="text-xs text-[#CBD5E1]">
                  {BARNES_VENTURES_CANONICAL_COPY.founderTitle}
                </p>
                <p className="text-sm text-[#F8FAFC] italic">
                  &ldquo;{BARNES_VENTURES_CANONICAL_COPY.taglines[0]}&rdquo; · &ldquo;
                  {BARNES_VENTURES_CANONICAL_COPY.taglines[1]}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-[#CBD5E1] leading-relaxed">
              <p className="font-mono text-[#38BDF8] tabular-nums">
                {BARNES_VENTURES_CANONICAL_COPY.verifiedMetrics}
              </p>
              <p>{BARNES_VENTURES_CANONICAL_COPY.odenRedLotusGuardrail}</p>
              <p>{BARNES_VENTURES_CANONICAL_COPY.northWestShedsGuardrail}</p>
            </div>
          </div>

          {/* 16+ Member Gate Status Panel */}
          <div className="lg:col-span-4 bg-[#0B1528] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-[#38BDF8]">
                Mandatory 16+ Member Gate
              </div>
              <h3 className="text-base font-semibold text-white">
                {verified ? 'Verified 16+ Session Active' : 'Verify 16+ Member Access'}
              </h3>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                {verified
                  ? `Confirmed member access (${minimumAge}+). AI intelligence tools and community sync features are unlocked for this session.`
                  : 'Required for AI synthesis workflows and BarnesVentures community bridge exports. Local manual evidence mapping remains open.'}
              </p>
            </div>

            {verified ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#10B981]">
                  <CheckCircle2 size={16} />
                  <span>Confirmed ({minimumAge}+ · Session Memory Only)</span>
                </div>
                <button
                  type="button"
                  onClick={resetVerification}
                  className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-white/20 text-xs font-medium text-[#CBD5E1] hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#38BDF8] cursor-pointer"
                >
                  Lock Session Verification
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openGateModal()}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#10B981] text-[#060E1E] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#34D399] transition-colors focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                <Lock size={14} />
                <span>Verify 16+ Token</span>
              </button>
            )}
          </div>
        </div>

        {/* 6-Platform Portfolio Directory */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-white">
              BarnesVentures Portfolio Directory
            </h3>
            <span className="text-xs text-[#CBD5E1] font-mono tabular-nums">
              6 Platforms · NeuroDiverse Support · Family Ventures · Legal / Educational
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BARNES_VENTURES_PORTFOLIO.map((venture) => (
              <a
                key={venture.id}
                href={venture.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-[#0B1528] border border-white/10 hover:border-[#38BDF8]/60 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <div className="space-y-2">
                  <div className="text-xs text-[#38BDF8] font-mono">
                    {venture.category} · {venture.id}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-white group-hover:text-[#38BDF8] transition-colors">
                      {venture.name}
                    </h4>
                    <ExternalLink size={14} className="text-[#CBD5E1] shrink-0" />
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">{venture.description}</p>
                </div>
                <div className="text-[11px] font-mono text-[#10B981] pt-3 border-t border-white/10 truncate">
                  {venture.url}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BarnesVenturesPartnerCard;
