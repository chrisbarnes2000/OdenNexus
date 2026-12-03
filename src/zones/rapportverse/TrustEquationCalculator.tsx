import React from 'react';
import { Shield, CheckCircle2, HeartHandshake, Zap, Sliders } from 'lucide-react';
import { NodeData, ProjectData } from '../../shared/types';
import { cn } from '../../shared/lib/projectUtils';

interface TrustEquationCalculatorProps {
  selectedNode: NodeData | undefined;
  credibility: number;
  setCredibility: (v: number) => void;
  reliability: number;
  setReliability: (v: number) => void;
  intimacy: number;
  setIntimacy: (v: number) => void;
  selfOrientation: number;
  setSelfOrientation: (v: number) => void;
  trustScore: string;
  trustTier: { name: string; color: string; ring: string };
  onSaveMetrics: () => void;
}

export const TrustEquationCalculator: React.FC<TrustEquationCalculatorProps> = ({
  selectedNode,
  credibility,
  setCredibility,
  reliability,
  setReliability,
  intimacy,
  setIntimacy,
  selfOrientation,
  setSelfOrientation,
  trustScore,
  trustTier,
  onSaveMetrics,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 bg-panel border border-border rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-4">
          <div>
            <h2 className="text-lg font-bold text-text">
              David Maister's Universal Trust Equation ({selectedNode?.label || 'Selected Entity'})
            </h2>
            <p className="text-xs text-muted font-sans">
              T = (Credibility + Reliability + Intimacy) / Self-Orientation (Persisted in project state)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-3xl font-black text-accent">{trustScore}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted">Trust Quotient</div>
            </div>
            <button
              type="button"
              onClick={onSaveMetrics}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 transition-all cursor-pointer"
            >
              Save to Entity
            </button>
          </div>
        </div>

        <div className="space-y-6 pt-2">
          {/* Credibility */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-text flex items-center gap-2">
                <Shield size={14} className="text-sky-400" />
                Credibility (Words &amp; Evidence Accuracy)
              </span>
              <span className="font-mono text-sky-400 font-bold">{credibility} / 10</span>
            </div>
            <input
              type="range" min="1" max="10" value={credibility}
              onChange={(e) => setCredibility(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>Unverified claims</span>
              <span>Rigorous truth</span>
            </div>
          </div>

          {/* Reliability */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-text flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-400" />
                Reliability (Actions &amp; Consistency)
              </span>
              <span className="font-mono text-emerald-400 font-bold">{reliability} / 10</span>
            </div>
            <input
              type="range" min="1" max="10" value={reliability}
              onChange={(e) => setReliability(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>Erratic</span>
              <span>Flawless execution</span>
            </div>
          </div>

          {/* Intimacy */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-text flex items-center gap-2">
                <HeartHandshake size={14} className="text-amber-400" />
                Intimacy (Emotional Safety &amp; Candor)
              </span>
              <span className="font-mono text-amber-400 font-bold">{intimacy} / 10</span>
            </div>
            <input
              type="range" min="1" max="10" value={intimacy}
              onChange={(e) => setIntimacy(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>Guarded</span>
              <span>High safety</span>
            </div>
          </div>

          {/* Self-Orientation */}
          <div className="space-y-2 p-4 rounded-2xl bg-rose-950/20 border border-rose-900/40">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-rose-300 flex items-center gap-2">
                <Zap size={14} className="text-rose-400" />
                Self-Orientation (Ego &amp; Extractive Motives - Denominator)
              </span>
              <span className="font-mono text-rose-400 font-bold">{selfOrientation} / 10</span>
            </div>
            <input
              type="range" min="1" max="10" value={selfOrientation}
              onChange={(e) => setSelfOrientation(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-rose-300/70">
              <span>1 = Mission-focused</span>
              <span>10 = Purely extractive</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
            Qualitative Assessment
          </h3>
          <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
            <div className="text-xs text-muted">Overall Alignment:</div>
            <div className={cn("text-lg font-black", trustTier.color)}>{trustTier.name}</div>
            <p className="text-xs text-muted font-sans leading-relaxed">
              {parseFloat(trustScore) > 5.0
                ? "High trust quotient. Low self-orientation amplifies credibility and creates durable alliance resilience."
                : "Caution indicated. High self-orientation severely degrades trust, even when individual credibility is elevated."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
