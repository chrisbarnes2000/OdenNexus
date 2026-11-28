import React, { useState } from 'react';
import { Crown, Check, Key, ShieldCheck, Sparkles, Sliders, Zap, Eye, HelpCircle, Cloud, Users, Layers, Activity, Clock, Share2 } from 'lucide-react';
import { ProjectData } from '../../../shared/types';
import { cn } from '../../../shared/lib/projectUtils';

interface PremiumSettingsProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  setToast: (toast: { message: string; type: 'success' | 'error' | 'info' }) => void;
}

const LICENSE_PATTERNS = [
  { key: 'ODEN-PRO-2026', tier: 'pro', rank: 'Professional Elite Suite' },
  { key: 'NEXUS-ENTERPRISE-GOLD', tier: 'enterprise', rank: 'Institutional Enterprise Gold' },
  { key: 'BETA-UNLIMITED-ACCESS', tier: 'enterprise', rank: 'Beta Grand Horizon Suite' }
];

const PRESETS = [
  { name: 'Quantum Red', color: '#ff3333' },
  { name: 'Hyper Blue', color: '#00ccff' },
  { name: 'Stealth Gold', color: '#c8923f' },
  { name: 'Matrix Green', color: '#44ef55' },
  { name: 'Sleek Sage', color: '#7a9e7e' },
  { name: 'Neon Purple', color: '#cc33ff' }
];

export default function PremiumSettings({ project, setProject, setToast }: PremiumSettingsProps) {
  const settings = {
    tier: 'standard' as 'standard' | 'pro' | 'enterprise',
    licenseKey: '',
    showBorderLimit: true,
    glowEdges: false,
    customBorderColor: '#ff3333',
    customPhysicsSpeed: 1,
    defaultTimelineSpeed: 1500,
    ...(project.settings.premium || {})
  };

  const [inputKey, setInputKey] = useState(settings.licenseKey || '');
  const [isActivating, setIsActivating] = useState(false);

  const updatePremiumSetting = (key: keyof typeof settings, value: any) => {
    setProject({
      ...project,
      settings: {
        ...project.settings,
        premium: {
          ...settings,
          [key]: value
        }
      }
    });
  };

  const handleRegisterKey = (key: string) => {
    if (!key.trim()) {
      setToast({ message: 'License key cannot be empty.', type: 'error' });
      return;
    }
    
    setIsActivating(true);
    
    setTimeout(() => {
      const match = LICENSE_PATTERNS.find(p => p.key.toLowerCase() === key.trim().toLowerCase());
      
      if (match) {
        const boostedUSD = match.tier === 'enterprise' ? 2500 : 500;
        setProject({
          ...project,
          settings: {
            ...project.settings,
            budget: {
              ...project.settings.budget,
              monthlyLimitUSD: boostedUSD
            },
            premium: {
              ...settings,
              tier: match.tier as any,
              licenseKey: key.trim().toUpperCase()
            }
          }
        });
        setToast({ 
          message: `Systems initialized! Node unlocked: ${match.rank}. Thank you for using ODEN Nexus Premium!`, 
          type: 'success' 
        });
      } else {
        // Fallback or easter egg: if they type something custom, say invalid except if they guess
        setToast({ 
          message: 'Error confirming license sequence. Check signature values or try using "ODEN-PRO-2026" or "NEXUS-ENTERPRISE-GOLD" for testing.', 
          type: 'error' 
        });
      }
      setIsActivating(false);
    }, 800);
  };

  const resetToStandard = () => {
    setProject({
      ...project,
      settings: {
        ...project.settings,
        budget: {
          ...project.settings.budget,
          monthlyLimitUSD: 5.0
        },
        premium: {
          tier: 'standard',
          licenseKey: '',
          showBorderLimit: true,
          glowEdges: false,
          customBorderColor: '#ff3333',
          customPhysicsSpeed: 1,
          defaultTimelineSpeed: 1500
        }
      }
    });
    setInputKey('');
    setToast({ message: 'Premium context reset to Standard edition and local budget limit restored.', type: 'info' });
  };

  return (
    <div className="w-full h-full overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-bottom-4 duration-500 p-8 pb-24 space-y-12">
      {/* Visual Identity Hero Card */}
      <section className="relative overflow-hidden bg-gradient-to-br from-panel/90 via-surface/40 to-panel/10 border border-border rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(199,145,63,0.1),transparent_50%)]" />
        
        <div className="w-20 h-20 bg-accent/15 border-2 border-accent/30 rounded-full flex items-center justify-center text-accent relative shadow-[0_0_50px_rgba(199,145,63,0.1)] flex-shrink-0 animate-pulse">
          <Crown size={36} className="text-accent" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent animate-ping opacity-60" />
        </div>
        
        <div className="flex-1 text-center md:text-left space-y-2 relative z-10">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <h2 className="text-xl font-bold tracking-[1px] uppercase">Nexus System Architecture</h2>
            <span className={cn(
              "text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border shadow-sm",
              settings.tier === 'enterprise' && "bg-[#5a5a8f]/10 border-[#5a5a8f]/40 text-[#5a5a8f]",
              settings.tier === 'pro' && "bg-accent/10 border-accent/40 text-accent",
              settings.tier === 'standard' && "bg-muted/10 border-border text-muted"
            )}>
              {settings.tier === 'standard' ? 'Standard Tier Active' : `${settings.tier} License Verified`}
            </span>
          </div>
          <p className="text-xs text-muted max-w-xl leading-relaxed">
            Non-commercial sandbox preview for visualization bounds, simulation coefficients, and local budget limits. Core ODEN Nexus investigative tools are offline-ready and pre-revenue with no live billing active.
          </p>
        </div>

        {settings.tier !== 'standard' && (
          <button 
            onClick={resetToStandard}
            className="px-4 py-2 border border-border hover:border-accent/40 text-muted hover:text-text rounded-xl text-[10px] tracking-widest uppercase font-bold transition-all relative z-10"
          >
            Reset License
          </button>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Configuration Controls (Dynamic based on flag status) */}
        <div className="space-y-8">
          <div className="bg-surface border border-border p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border/60 pb-4">
              <Sliders size={18} className="text-accent" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Viewport Limit & Physics controls</h3>
            </div>

            {/* Viewport Border Display Switcher */}
            <div className="flex items-center justify-between p-4 bg-panel border border-border/60 rounded-2xl group hover:border-accent/20 transition-all">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Eye size={12} className="text-accent" />
                  Boundary limit indicator
                </div>
                <p className="text-[10px] text-muted max-w-xs">Show a dashed crimson line indicating the maximum draggable viewport boundary limits.</p>
              </div>
              <button
                onClick={() => updatePremiumSetting('showBorderLimit', !settings.showBorderLimit)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative flex items-center px-1 shadow-inner",
                  settings.showBorderLimit ? "bg-accent" : "bg-muted/30"
                )}
              >
                <div className={cn("w-4 h-4 rounded-full bg-white transition-transform shadow-md", settings.showBorderLimit ? "translate-x-6" : "translate-x-0")} />
              </button>
            </div>

            {/* Custom Border Color Preset Palette (PRO ONLY LOCK) */}
            <div className="space-y-3 p-4 bg-panel border border-border/60 rounded-2xl">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={12} className="text-accent" />
                  Custom Boundary Color Profile
                </div>
                {settings.tier === 'standard' && (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-accent bg-accent/15 px-1.5 py-0.5 rounded">Pro Locked</span>
                )}
              </div>
              <p className="text-[10px] text-muted">Change the accent color of the dashed maximum coordinate boundary limits.</p>
              
              <div className={cn("flex flex-wrap gap-2.5 pt-2", settings.tier === 'standard' && "opacity-45 pointer-events-none")}>
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => updatePremiumSetting('customBorderColor', p.color)}
                    style={{ backgroundColor: p.color }}
                    className={cn(
                      "w-6 h-6 rounded-lg transition-all border relative flex items-center justify-center shadow-md",
                      settings.customBorderColor === p.color ? "border-white scale-110 shadow-lg ring-1 ring-accent" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                    title={p.name}
                  >
                    {settings.customBorderColor === p.color && <Check size={10} className="text-white drop-shadow-md font-bold" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Simulation Physics Slider (ENTERPRISE ONLY LOCK) */}
            <div className="space-y-4 p-4 bg-panel border border-border/60 rounded-2xl">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Zap size={12} className="text-accent" />
                  Elastic Force Multiplier
                </div>
                {settings.tier !== 'enterprise' ? (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#5a5a8f] bg-[#5a5a8f]/15 px-1.5 py-0.5 rounded">Enterprise Locked</span>
                ) : (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-accent bg-accent/15 px-1.5 py-0.5 rounded">Optimal Active</span>
                )}
              </div>
              <p className="text-[10px] text-muted">Optimize real-time force simulation calculations. Larger scale topologies will converge up to 4x faster.</p>
              
              <div className={cn("space-y-2 pt-2", settings.tier !== 'enterprise' && "opacity-45 pointer-events-none")}>
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span>Standard (1x)</span>
                  <span className="text-[#5a5a8f] font-bold">{settings.customPhysicsSpeed}x Velocity Coefficient</span>
                  <span>Quantum (4x)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={settings.customPhysicsSpeed}
                  onChange={(e) => updatePremiumSetting('customPhysicsSpeed', parseInt(e.target.value))}
                  className="w-full accent-[#5a5a8f] h-1.5 rounded-full bg-border cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Advanced Temporal & AI Operations */}
          <div className="bg-surface border border-border p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border/60 pb-4">
              <Activity size={18} className="text-accent" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Advanced Temporal & AI Operations</h3>
            </div>

            {/* Timeline Autoplay Speed Ratio */}
            <div className="space-y-3 p-4 bg-panel border border-border/60 rounded-2xl">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Clock size={12} className="text-accent" />
                  Default Timeline Playback Speed
                </div>
                {settings.tier === 'standard' && (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-accent bg-accent/15 px-1.5 py-0.5 rounded">Pro Locked</span>
                )}
              </div>
              <p className="text-[10px] text-muted">Set the default autoplay transition delay for node analysis playback across case histories.</p>
              
              <div className={cn("grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2", settings.tier === 'standard' && "opacity-45 pointer-events-none")}>
                {[
                  { label: '0.7x (Slow)', value: 2000 },
                  { label: '1.0x (Normal)', value: 1500 },
                  { label: '1.5x (Fast)', value: 1000 },
                  { label: '3.0x (Rapid)', value: 500 },
                  { label: '5.0x (Hyper)', value: 300 }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => updatePremiumSetting('defaultTimelineSpeed', option.value)}
                    className={cn(
                      "px-1 py-1.5 rounded-xl border text-[9px] font-bold text-center transition-all",
                      settings.defaultTimelineSpeed === option.value
                        ? "bg-accent/10 border-accent text-accent"
                        : "bg-surface border-border/50 text-muted hover:border-border hover:text-text"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Credit Boost Limit */}
            <div className="space-y-3 p-4 bg-panel border border-border/60 rounded-2xl">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Zap size={12} className="text-accent" />
                  AI Credit & Limit Boost
                </div>
                {settings.tier === 'standard' ? (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-accent bg-accent/15 px-1.5 py-0.5 rounded">Boost Pending</span>
                ) : (
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#7a9e7e] bg-[#7a9e7e]/15 px-1.5 py-0.5 rounded">Boost Stacked</span>
                )}
              </div>
              <p className="text-[10px] text-muted">Premium tiers supercharge daily API limits for heavy automated integrity checks and briefings generation.</p>
              
              <div className="pt-2">
                {settings.tier === 'standard' ? (
                  <div className="text-[10px] text-muted flex items-center gap-2 bg-surface/50 border border-dashed border-border p-2.5 rounded-xl">
                    <span className="text-xs">⚠️</span>
                    <span>Standard rate limits apply (capped at $5.00 / mo). Unlock Pro or Enterprise keys for elite credit multipliers.</span>
                  </div>
                ) : (
                  <div className="bg-surface border border-accent/20 p-3 rounded-2xl flex items-center justify-between w-full">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="text-[10.5px] font-bold text-accent uppercase tracking-wide">
                        {settings.tier === 'enterprise' ? 'Enterprise Level (500x Active)' : 'Professional Level (100x Active)'}
                      </div>
                      <p className="text-[9px] text-muted truncate">Boosted monthly limit: ${(project.settings?.budget?.monthlyLimitUSD || 100).toFixed(2)} USD.</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[12px] font-mono font-bold text-[#7a9e7e] bg-[#7a9e7e]/10 border border-[#7a9e7e]/30 px-2 py-1 rounded-lg">ACTIVE BOOST</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Cloud & Collaboration (Coming Soon via Firebase) */}
          <div className="bg-surface border border-border p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border/60 pb-4">
              <Cloud size={18} className="text-[#5a5a8f]" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Cloud & Collaborative Synergy</h3>
            </div>

            <p className="text-[10px] text-muted leading-relaxed">
              These systems are designated for robust multi-user cloud environments. Once configured via Firebase Firestore and Auth, these features will synchronize automatically.
            </p>

            <div className="grid grid-cols-1 gap-3 pt-2">
              <div className="bg-panel border border-border/40 p-3 rounded-2xl flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 flex items-center justify-center text-[#5a5a8f] shrink-0 text-sm">
                  📁
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wide">Storage Backup & Project Swapping</span>
                    <span className="text-[8px] font-semibold text-[#5a5a8f] bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 px-1.5 py-0.5 rounded uppercase">Coming Soon</span>
                  </div>
                  <p className="text-[9.5px] text-muted leading-relaxed">Hot-swap and synchronize custom analysis graphics directly across multiple cloud-backed workspace instances.</p>
                </div>
              </div>

              <div className="bg-panel border border-border/40 p-3 rounded-2xl flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 flex items-center justify-center text-[#5a5a8f] shrink-0 text-sm">
                  👥
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wide">Real-Time Team Collaboration</span>
                    <span className="text-[8px] font-semibold text-[#5a5a8f] bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 px-1.5 py-0.5 rounded uppercase">Coming Soon</span>
                  </div>
                  <p className="text-[9.5px] text-muted leading-relaxed">Enable active stream pipes using secure security rules. Multiple analysts can trace connections and modify nodes seamlessly in parallel.</p>
                </div>
              </div>

              <div className="bg-panel border border-border/40 p-3 rounded-2xl flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 flex items-center justify-center text-[#5a5a8f] shrink-0 text-sm">
                  🔗
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wide">Third-Party Access & Ephemeral Keys</span>
                    <span className="text-[8px] font-semibold text-[#5a5a8f] bg-[#5a5a8f]/10 border border-[#5a5a8f]/20 px-1.5 py-0.5 rounded uppercase">Coming Soon</span>
                  </div>
                  <p className="text-[9.5px] text-muted leading-relaxed">Provision temporary secure JSON read keys to ingest intelligence stream vectors into external GIS dashboards or Maltego environments.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Activation Keys & Signature Systems */}
        <div className="space-y-8">
          <div className="bg-surface border border-border p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border/60 pb-4">
              <Key size={18} className="text-accent" />
              <h3 className="text-sm font-bold tracking-wide uppercase">Quantum Key Registration</h3>
            </div>

            <p className="text-[10px] text-muted leading-relaxed">
              If your organization has issued an offline license key string, register the sequence identifier below to align local client state systems.
            </p>

            <div className="space-y-3">
              <label className="text-[9px] uppercase tracking-wider text-muted font-bold block">License signature sequence</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. ODEN-PRO-2026 or NEXUS-ENTERPRISE-GOLD"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  className="flex-1 bg-panel border border-border text-text rounded-xl p-3 text-xs font-mono tracking-widest uppercase focus:outline-none focus:border-accent transition-colors"
                />
                <button
                  onClick={() => handleRegisterKey(inputKey)}
                  disabled={isActivating}
                  className="bg-accent/15 hover:bg-accent/30 text-accent border border-accent/30 rounded-xl px-5 py-3 font-bold text-[10px] tracking-widest uppercase transition-all disabled:opacity-50"
                >
                  {isActivating ? 'Verifying...' : 'Validate'}
                </button>
              </div>
            </div>

            {/* Offline Sandbox Guide / Demo Helper */}
            <div className="bg-panel border border-border border-dashed p-4 rounded-xl space-y-3">
              <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider font-bold text-accent">
                <HelpCircle size={12} />
                Sandbox Quick Activation Codes
              </div>
              <p className="text-[9.5px] text-muted">
                These offline sandbox test keys unlock prototype UI controls locally for evaluation (non-commercial, pre-revenue; no billing enabled):
              </p>
              <div className="space-y-1.5 pt-1">
                {LICENSE_PATTERNS.map((p) => (
                  <div key={p.key} className="flex justify-between items-center bg-surface border border-border/40 px-2.5 py-1.5 rounded-lg">
                    <code className="text-[9px] text-text font-bold select-all">{p.key}</code>
                    <button
                      onClick={() => {
                        setInputKey(p.key);
                        handleRegisterKey(p.key);
                      }}
                      className="text-[8px] font-bold text-accent hover:text-accent-hover uppercase"
                    >
                      Quick-Apply
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification Status Audit */}
            <div className="space-y-3 pt-2">
              <div className="text-[9px] uppercase tracking-wider text-muted font-bold">Verified License Audited Features</div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] bg-panel p-2.5 rounded-xl border border-border/40">
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={12} className="text-[#7a9e7e]" /> Core Graph Topology Engine
                  </span>
                  <span className="text-[8px] tracking-widest uppercase font-bold text-[#7a9e7e] bg-[#7a9e7e]/15 px-1.5 py-0.5 rounded">Always Active</span>
                </div>

                <div className="flex justify-between items-center text-[10px] bg-panel p-2.5 rounded-xl border border-border/40">
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={12} className={settings.tier !== 'standard' ? "text-[#7a9e7e]" : "text-muted"} />
                    Custom Color Limits Bounding Box
                  </span>
                  <span className={cn(
                    "text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded",
                    settings.tier !== 'standard' ? "text-[#7a9e7e] bg-[#7a9e7e]/15" : "text-muted bg-surface"
                  )}>
                    {settings.tier !== 'standard' ? 'Unlocked' : 'Locked'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px] bg-panel p-2.5 rounded-xl border border-border/40">
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={12} className={settings.tier === 'enterprise' ? "text-[#7a9e7e]" : "text-muted"} />
                    High-Velocity Force Multiplier (Quantum Speed)
                  </span>
                  <span className={cn(
                    "text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded",
                    settings.tier === 'enterprise' ? "text-[#7a9e7e] bg-[#7a9e7e]/15" : "text-muted bg-surface"
                  )}>
                    {settings.tier === 'enterprise' ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
