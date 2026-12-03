import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useMemberGate } from '../../context/MemberGateContext';

interface MemberGateBannerProps {
  featureName: string;
  reason?: string;
}

export const MemberGateBanner: React.FC<MemberGateBannerProps> = ({ featureName, reason }) => {
  const { verified, openGateModal } = useMemberGate();

  if (verified) return null;

  return (
    <div className="bg-[#0B1528] text-[#F8FAFC] border border-[#38BDF8]/35 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#060E1E] border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8] shrink-0">
          <Lock size={18} />
        </div>
        <div className="space-y-1">
          <div className="text-xs font-mono text-[#38BDF8]">
            16+ Member Gate · {featureName}
          </div>
          <p className="text-xs text-[#CBD5E1] leading-relaxed max-w-2xl">
            {reason ||
              'Verify your BarnesVentures 16+ Member Portable Token to unlock AI synthesis and community bridge sync. Local manual evidence work remains accessible.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openGateModal(reason)}
        className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#060E1E] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#7DD3FC] transition-colors focus-visible:outline-2 focus-visible:outline-white shrink-0 cursor-pointer"
      >
        <ShieldCheck size={15} />
        <span>Verify 16+ Access</span>
      </button>
    </div>
  );
};

export default MemberGateBanner;
