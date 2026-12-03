import React, { useState } from 'react';
import { ShieldCheck, Lock, X, ExternalLink, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useMemberGate } from '../../context/MemberGateContext';
import { BARNES_VENTURES_URLS } from '../../config/barnesVenturesSync';

export const MemberGateModal: React.FC = () => {
  const {
    isModalOpen,
    closeGateModal,
    verifyToken,
    isVerifying,
    error,
    configured,
    gateReason,
    verified,
    minimumAge,
  } = useMemberGate();
  const [tokenInput, setTokenInput] = useState('');

  if (!isModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyToken(tokenInput);
    if (ok) {
      setTokenInput('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-gate-modal-title"
      className="fixed inset-0 z-[420] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg bg-[#0B1528] text-[#F8FAFC] border border-[#38BDF8]/30 rounded-xl shadow-2xl overflow-hidden font-sans">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#060E1E]">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-[#38BDF8]" />
            <h2 id="member-gate-modal-title" className="text-base font-semibold tracking-tight">
              BarnesVentures 16+ Member Verification
            </h2>
          </div>
          <button
            type="button"
            onClick={closeGateModal}
            aria-label="Close verification dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#38BDF8] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-sm text-[#CBD5E1] leading-relaxed">{gateReason}</p>

          {configured === false && (
            <div className="p-4 rounded-lg bg-amber-950/50 border border-amber-400/40 text-amber-100 text-xs leading-relaxed flex gap-3">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-300" />
              <div>
                Server secret <code className="font-mono text-amber-200">VENTURE_API_KEY</code> is not
                configured yet. Add it in AI Studio Secrets before testing live GoldenSource verification.
              </div>
            </div>
          )}

          {verified && (
            <div className="p-4 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-[#ECFDF5] text-xs flex items-center gap-2.5">
              <CheckCircle2 size={16} className="text-[#10B981] shrink-0" />
              <span>
                Session verified ({minimumAge}+ confirmed). No birthdates or government IDs are stored.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-400/40 text-rose-100 text-xs leading-relaxed"
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="portable-member-token"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Member Portable 16+ Token
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#38BDF8]"
              />
              <input
                id="portable-member-token"
                type="password"
                autoComplete="off"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste your portable 16+ verification token"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg bg-[#060E1E] border border-white/20 text-sm text-white font-mono placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              />
            </div>
            <p className="text-xs text-[#CBD5E1]">
              Verified server-side via BarnesVentures GoldenSource. Raw ID.me birthdates and government
              IDs are never retained.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <a
              href={BARNES_VENTURES_URLS.hub}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:underline focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
            >
              <span>Obtain token at BarnesVentures</span>
              <ExternalLink size={13} />
            </a>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeGateModal}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-white/20 text-xs font-medium text-[#CBD5E1] hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#38BDF8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isVerifying}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[#38BDF8] text-[#060E1E] text-xs font-semibold hover:bg-[#7DD3FC] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                {isVerifying ? 'Verifying...' : 'Verify 16+ Access'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MemberGateModal;
