import React, { useState } from 'react';
import { 
  BrainCircuit, 
  ShieldCheck, 
  Target, 
  Sparkles, 
  Loader2, 
  CheckCircle, 
  AlertTriangle, 
  ChevronRight,
  ChevronDown,
  Info,
  Activity,
  Layers,
  Globe,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NodeData, ProjectData } from '../../../shared/types';
import { getNodeColor } from '../../../shared/constants';
import { AuditResult, runQuickFix } from '../../../shared/lib/integrityUtils';
import { cn } from '../../../shared/lib/utils';
import { executeTransaction } from '../../../shared/lib/transactionUtils';
import { getProjectMetrics } from '../../../shared/services/metrics';

interface SystemSchemaProps {
  project: ProjectData;
  results?: AuditResult[];
  hasRunIntegrity?: boolean;
  onRunAudit?: () => void;
  onResetAudit?: () => void;
  onSelectNode?: (id: string) => void;
  isGeneratingInsight?: boolean;
  localInsight?: string | null;
  onGenerateInsight?: () => void;
  compact?: boolean;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function SystemSchema({ 
  project, 
  results = [],
  hasRunIntegrity = false,
  onRunAudit = () => {},
  onResetAudit = () => {},
  onSelectNode = () => {},
  isGeneratingInsight = false,
  localInsight = null,
  onGenerateInsight = () => {},
  compact = false,
  setProject
}: SystemSchemaProps) {
  const nodes = project?.nodes || [];
  const metrics = project ? getProjectMetrics(project) : null;
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);

  const handleQuickFix = (e: React.MouseEvent, ruleId: string) => {
    e.stopPropagation();
    if (!setProject) return;
    setProject(prev => executeTransaction(
      prev,
      p => runQuickFix(p, ruleId),
      'manual',
      `Auto-fix applied for methodology check: ${ruleId}`
    ));
  };

  const typeDistribution = nodes.reduce((acc, n) => {
    acc[n.type] = (acc[n.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const passedCount = results.filter(r => r.pass).length;
  const integrityPct = results.length > 0 ? Math.round((passedCount / results.length) * 100) : 0;

  const sortedTypes = Object.entries(typeDistribution).sort((a, b) => b[1] - a[1]);
  const totalNodes = nodes.length || 1;

  if (compact) {
    return (
      <div className="mbox p-4 bg-panel border-border/40">
        <div className="text-[9px] uppercase tracking-widest text-muted font-bold mb-3 flex items-center gap-1.5">
          <BrainCircuit size={10} className="text-accent" />
          Cognitive Composition
        </div>
        <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-4 bg-surface border border-border/30">
          {sortedTypes.map(([type, count]) => {
            const percentage = (count / totalNodes) * 100;
            return (
              <div 
                key={type} 
                className="h-full transition-all duration-700 hover:brightness-110 cursor-help"
                style={{ 
                  width: `${percentage}%`, 
                  backgroundColor: getNodeColor(type as any),
                }}
                title={`${type.toUpperCase()}: ${count} (${Math.round(percentage)}%)`}
              />
            );
          })}
        </div>
        <div className="space-y-1.5">
          {sortedTypes.slice(0, 5).map(([type, count]) => (
            <div key={type} className="flex items-center gap-1.5">
              <div className="w-1 h-2 rounded-sm shrink-0" style={{ backgroundColor: getNodeColor(type as any) }} />
              <span className="text-[8px] font-bold text-muted uppercase tracking-tighter truncate">{type}</span>
              <span className="text-[8px] font-mono text-muted/50 ml-auto">{count}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* Methodology Diagnostic Header */}
      <div className="mbox p-12 bg-panel border-border relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,var(--color-accent)_0%,transparent_100%)] opacity-[0.03] pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
          <div className="relative w-56 h-56 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90 drop-shadow-2xl">
              <circle 
                cx="112" cy="112" r="100" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                className="text-border/40" 
              />
              <circle 
                cx="112" cy="112" r="100" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="10" 
                strokeDasharray={2 * Math.PI * 100}
                strokeDashoffset={2 * Math.PI * 100 * (1 - (hasRunIntegrity ? integrityPct / 100 : 0))}
                className="text-accent transition-all duration-1000 ease-out" 
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[56px] font-mono font-bold tracking-tighter leading-none text-text">
                {hasRunIntegrity ? integrityPct : (metrics?.overallHealth || '--')}%
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-muted mt-2">Integrity</span>
            </div>
          </div>

          <div className="flex-1 text-center lg:text-left transition-all duration-500">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
              <ShieldCheck size={32} className="text-accent" />
              <div className="flex flex-col">
                <h3 className="text-3xl font-bold uppercase tracking-tight text-text">Methodology Diagnostic</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Activity size={12} className="text-accent animate-pulse" />
                  <span className="text-[9px] text-accent/60 font-bold uppercase tracking-[2px]">Strategic Intelligence | Live Audit</span>
                </div>
              </div>
            </div>
            <p className="text-[15px] text-muted font-serif italic mb-10 max-w-2xl leading-relaxed opacity-80">
              The System Audit measures the structural rigidity of your investigation. It identifies logic gaps where the case narrative lacks institutional gatekeepers or archival receipts.
            </p>
            
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6">
              {!hasRunIntegrity ? (
                <button 
                  onClick={onRunAudit}
                  className="px-12 py-5 bg-accent text-bg font-bold text-[13px] uppercase tracking-[4px] rounded-2xl shadow-2xl shadow-accent/20 hover:scale-[1.03] active:scale-95 transition-all flex items-center gap-4 group"
                >
                  <Target size={20} className="group-hover:rotate-45 transition-transform" />
                  Execute System Audit
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-8">
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase font-bold text-muted tracking-widest leading-none mb-1.5 opacity-60">Pass Index</span>
                    <span className="text-[24px] font-mono font-bold text-accent">{passedCount} / {results.length}</span>
                  </div>
                  <div className="w-[1.5px] h-12 bg-border hidden lg:block opacity-40" />
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase font-bold text-muted tracking-widest leading-none mb-1.5 opacity-60">Logic Divergence</span>
                    <span className="text-[24px] font-mono font-bold text-[#a04040]">{results.length - passedCount}</span>
                  </div>
                  <button 
                    onClick={onResetAudit}
                    className="px-8 py-2.5 border border-border text-[9px] font-bold uppercase tracking-widest text-muted hover:border-accent hover:text-accent transition-all rounded-xl"
                  >
                    Reset Audit
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div id="metric-structural-health" className="mbox p-6 bg-panel/40 border-border/40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
              <TrendingUp size={48} />
            </div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
              <Layers size={12} /> Structural Health
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-mono font-bold text-text">{metrics.overallHealth}%</div>
            </div>
            <div className="mt-4 h-1 bg-surface rounded-full overflow-hidden">
              <div className="h-full bg-accent" style={{ width: `${metrics.overallHealth}%` }} />
            </div>
            <p className="text-[9px] text-muted italic mt-2">Pass rate of methodology audit checks.</p>
          </div>

          <div id="metric-structural-integrity" className="mbox p-6 bg-panel/40 border-border/40 relative overflow-hidden group">
            <div className="text-[9px] font-bold uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
              <ShieldCheck size={12} className="text-accent" /> Structural Integrity
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-mono font-bold text-text">{metrics.structuralIntegrity}%</div>
            </div>
            <div className="mt-4 h-1 bg-surface rounded-full overflow-hidden">
              <div className="h-full bg-accent" style={{ width: `${metrics.structuralIntegrity}%` }} />
            </div>
            <p className="text-[9px] text-muted italic mt-2">Groundedness: nodes with receipts/sources.</p>
          </div>

          <div id="metric-network-density" className="mbox p-6 bg-panel/40 border-border/40 relative overflow-hidden group">
            <div className="text-[9px] font-bold uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
              <Activity size={12} /> Network Density
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-mono font-bold text-accent">{metrics.networkDensity}%</div>
            </div>
            <p className="text-[9px] text-muted italic mt-2">Relational saturation index (links vs possible links).</p>
          </div>

          <div id="metric-network-gravity" className="mbox p-6 bg-panel/40 border-border/40 relative overflow-hidden group">
            <div className="text-[9px] font-bold uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
               <Target size={12} className="text-accent" /> Network Gravity
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-mono font-bold text-text">{metrics.networkGravity}%</div>
            </div>
            <p className="text-[9px] text-muted italic mt-2">Centralization: mass attraction of top connectors.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Cognitive Composition */}
        <div className="mbox p-12 bg-panel border-border overflow-hidden relative group h-full">
          {/* Decorative Background Element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/[0.02] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <header className="mb-12">
            <div className="flex items-center gap-3 mb-2">
              <BrainCircuit size={20} className="text-accent" />
              <h3 className="text-[16px] font-bold uppercase tracking-[4px] text-text">Cognitive Composition</h3>
            </div>
            <p className="text-[12px] text-muted font-serif italic">Structural distribution across entity vectors.</p>
          </header>
          
          <div className="flex flex-col items-center justify-center mb-12">
            <div className="relative w-56 h-56 flex items-center justify-center">
              {/* Background Rings */}
              {[0.2, 0.4, 0.6, 0.8, 1].map((r, i) => (
                <div 
                  key={i}
                  className="absolute border border-border/20 rounded-full"
                  style={{ width: `${r * 100}%`, height: `${r * 100}%` }}
                />
              ))}
              
              {/* Distribution Map (Visualizer) */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full -rotate-90 overflow-visible">
                {sortedTypes.map(([type, count], idx) => {
                  const angle = (idx / (sortedTypes.length || 1)) * Math.PI * 2;
                  const value = (count / (Math.max(...Object.values(typeDistribution)) || 1)) * 40 + 5;
                  const x = 50 + Math.cos(angle) * value;
                  const y = 50 + Math.sin(angle) * value;
                  
                  return (
                    <g key={type} className="group/node">
                      <line 
                        x1="50" y1="50" x2={x} y2={y} 
                        stroke={getNodeColor(type as any)} 
                        strokeWidth="1" 
                        strokeDasharray="2 2"
                        className="opacity-20 group-hover/node:opacity-60 transition-opacity"
                      />
                      <circle 
                        cx={x} cy={y} r="4" 
                        fill={getNodeColor(type as any)}
                        className="shadow-xl cursor-help animate-pulse transition-transform hover:scale-125"
                      >
                        <title>{`${type}: ${count}`}</title>
                      </circle>
                    </g>
                  );
                })}
              </svg>
              
              <div className="relative z-10 flex flex-col items-center bg-panel/80 backdrop-blur-sm p-4 rounded-full border border-border/50">
                <BrainCircuit size={24} className="text-accent mb-1 animate-pulse" />
                <div className="text-[14px] font-mono font-bold">{totalNodes}</div>
                <div className="text-[8px] uppercase tracking-widest text-muted font-bold">Scope</div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-surface border border-border/30">
              {sortedTypes.map(([type, count]) => {
                const percentage = (count / totalNodes) * 100;
                return (
                  <div 
                    key={type} 
                    className="h-full transition-all duration-700 hover:brightness-110 cursor-help"
                    style={{ 
                      width: `${percentage}%`, 
                      backgroundColor: getNodeColor(type as any),
                    }}
                    title={`${type.toUpperCase()}: ${count} (${Math.round(percentage)}%)`}
                  />
                );
              })}
            </div>
            
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 pt-4">
              {sortedTypes.slice(0, 8).map(([type, count]) => {
                const percentage = Math.round((count / totalNodes) * 100);
                return (
                  <div key={type} className="flex flex-col gap-1.5 group/item cursor-default">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-1.5 h-3.5 rounded-full shrink-0 group-hover/item:h-4.5 transition-all" style={{ backgroundColor: getNodeColor(type as any) }} />
                        <span className="text-[11px] font-bold text-muted uppercase tracking-wider truncate group-hover/item:text-text transition-colors">{type}</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-muted/60">{percentage}%</span>
                    </div>
                    <div className="text-[10px] font-mono text-muted/30 ml-3.5">{count} Registered Entities</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: AI Insights & Quick Stats */}
        <div className="space-y-10 h-full flex flex-col">
          <div className="mbox p-12 bg-panel border-border flex flex-col justify-between flex-1 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/[0.01] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <div>
              <div className="text-[11px] uppercase font-bold text-accent tracking-[4px] mb-8 flex items-center gap-3">
                <Sparkles size={18} />
                Neural Case Briefing
              </div>
              
              <AnimatePresence mode="wait">
                {localInsight ? (
                  <motion.div 
                    key="insight"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="text-[15px] text-text font-serif italic leading-relaxed opacity-90 relative"
                  >
                    <div className="absolute -left-6 top-0 text-[40px] text-accent/20 font-serif leading-none">"</div>
                    {localInsight}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-10 text-center"
                  >
                    <Info size={32} className="text-muted/30 mb-4" />
                    <p className="text-[13px] text-muted font-serif italic max-w-sm leading-relaxed">
                      Run the AI synthesis to generate a structural narrative overview based on your current map and blueprint status.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={onGenerateInsight}
              disabled={isGeneratingInsight}
              className="mt-12 flex items-center justify-center gap-4 px-8 py-4 border border-accent/20 text-accent text-[11px] font-bold uppercase tracking-[4px] hover:bg-accent hover:text-bg transition-all rounded-2xl disabled:opacity-50 relative z-10 group"
            >
              {isGeneratingInsight ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />}
              {localInsight ? 'REFRESH SYNTHESIS' : 'GENERATE AI NARRATIVE'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="mbox p-8 bg-panel/30 border-border/40 flex flex-col items-center text-center group hover:border-accent/40 transition-colors">
              <span className="text-[32px] font-mono font-bold text-text mb-1 group-hover:scale-110 transition-transform">
                {nodes.filter(n => !n.placeholder).length}
              </span>
              <span className="text-[10px] uppercase tracking-[3px] text-muted font-bold opacity-60">Verified</span>
            </div>
            <div className="mbox p-8 bg-panel/30 border-border/40 flex flex-col items-center text-center group hover:border-accent/40 transition-colors">
              <span className="text-[32px] font-mono font-bold text-accent mb-1 group-hover:scale-110 transition-transform">
                {nodes.filter(n => n.type === 'gap').length}
              </span>
              <span className="text-[10px] uppercase tracking-[3px] text-muted font-bold opacity-60">Gaps</span>
            </div>
            <div className="mbox p-8 bg-panel/30 border-border/40 flex flex-col items-center text-center group hover:border-accent/40 transition-colors">
              <span className="text-[32px] font-mono font-bold text-text mb-1 group-hover:scale-110 transition-transform">
                {nodes.reduce((acc, n) => acc + n.sources.length, 0)}
              </span>
              <span className="text-[10px] uppercase tracking-[3px] text-muted font-bold opacity-60">Receipts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Parameters Section */}
      <AnimatePresence>
        {hasRunIntegrity && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-10 border-t border-border/30"
          >
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <Target size={24} className="text-accent" />
                <h3 className="text-[18px] font-bold uppercase tracking-[4px] text-text">Verification Parameters</h3>
              </div>
              {selectedAuditId && (
                <button 
                  onClick={() => setSelectedAuditId(null)}
                  className="text-[11px] font-bold uppercase tracking-widest text-accent underline underline-offset-4 hover:text-accent/80 transition-colors"
                >
                  Show All Parameters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.filter(r => !selectedAuditId || r.id === selectedAuditId).map((r) => (
                <motion.div 
                  key={r.id} 
                  layoutId={r.id}
                  onClick={() => !r.pass && r.failingNodeIds?.length ? setSelectedAuditId(r.id) : null}
                  className={cn(
                    "p-8 border rounded-3xl transition-all flex gap-8 relative overflow-hidden group/param",
                    !r.pass && r.failingNodeIds?.length ? "cursor-pointer hover:border-[#a04040] hover:bg-[#a04040]/[0.02]" : "bg-panel/40 border-border",
                    r.pass ? "border-border" : "border-[#a04040]/30"
                  )}
                >
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border transition-transform group-hover/param:scale-110",
                    r.pass ? "bg-accent/10 border-accent/20 text-accent shadow-lg shadow-accent/5" : "bg-[#a04040]/10 border-[#a04040]/20 text-[#a04040] shadow-lg shadow-[#a04040]/5"
                  )}>
                    {r.pass ? <CheckCircle size={28} /> : <AlertTriangle size={28} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[18px] font-bold tracking-tight text-text">{r.title}</h4>
                      <span className={cn(
                        "text-[9px] font-bold px-2 py-1 rounded-lg leading-none uppercase tracking-widest transition-all", 
                        r.pass ? "bg-accent/20 text-accent" : "bg-[#a04040]/20 text-[#a04040]"
                      )}>
                        {r.pass ? 'AUTHENTICATED' : 'LOGIC ERROR'}
                      </span>
                    </div>
                    <p className="text-[14px] text-muted font-serif italic mb-6 leading-relaxed opacity-80">{r.detail}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/20">
                      <div className="text-[10px] font-bold text-muted opacity-40 uppercase tracking-[2px]">{r.impact} CRITICALITY</div>
                      {!r.pass && r.failingNodeIds && r.failingNodeIds.length > 0 && (
                        <div className="flex items-center gap-3">
                          {r.hasFix && (
                            <button 
                              onClick={(e) => handleQuickFix(e, r.id)}
                              className="px-3 py-1 bg-accent/20 text-accent rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-accent hover:text-bg transition-all"
                            >
                              Auto-Fix
                            </button>
                          )}
                          <div className="text-[10px] text-[#a04040] font-bold uppercase tracking-widest flex items-center gap-2 group/btn">
                            {r.failingNodeIds.length} REMEDIATIONS REQUIRED
                            <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Diagnostic Ledger */}
            <AnimatePresence>
              {selectedAuditId && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-12 space-y-4 overflow-hidden"
                >
                  <div className="mbox p-0 overflow-hidden border-[#a04040]/40 bg-panel/20 shadow-2xl">
                    <div className="bg-[#a04040]/10 border-b border-[#a04040]/20 px-8 py-5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <AlertTriangle size={20} className="text-[#a04040]" />
                        <span className="text-[13px] font-bold uppercase tracking-[4px] text-[#a04040]">Case Remediation Ledger</span>
                      </div>
                      <div className="flex items-center gap-4">
                         <span className="text-[10px] font-mono text-[#a04040]/60 uppercase hidden sm:block">Targeted Diagnostic: {results.find(r => r.id === selectedAuditId)?.title}</span>
                         <button 
                           onClick={() => setSelectedAuditId(null)}
                           className="p-1.5 hover:bg-[#a04040]/10 rounded-lg transition-colors text-[#a04040]"
                         >
                           <ChevronDown size={18} />
                         </button>
                      </div>
                    </div>
                    <div className="divide-y divide-border/20 max-h-[600px] overflow-y-auto custom-scrollbar">
                      {results.find(r => r.id === selectedAuditId)?.failingNodeIds?.map((nodeId, idx) => {
                        const node = project?.nodes?.find(n => n.id === nodeId);
                        if (!node) return null;
                        return (
                          <div key={`${nodeId}-${idx}`} className="flex items-center justify-between px-8 py-6 hover:bg-accent/[0.02] transition-all group/ledger">
                            <div className="flex items-center gap-8">
                              <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-bg border border-border group-hover/ledger:border-accent/40 transition-all shadow-sm">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getNodeColor(node.type as any) }} />
                              </div>
                              <div>
                                <div className="text-[15px] font-bold text-text mb-1 group-hover/ledger:text-accent transition-colors">{node.label}</div>
                                <div className="flex items-center gap-4">
                                  <span className="px-2 py-0.5 bg-surface border border-border rounded text-[9px] font-bold uppercase tracking-widest text-muted">{node.type}</span>
                                  <span className="text-[10px] font-mono text-muted/40">{node.id}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-10">
                              <div className="text-right hidden md:block">
                                <div className="text-[11px] font-bold text-[#a04040] uppercase tracking-widest mb-1 shadow-sm px-2 py-0.5 border border-[#a04040]/20 rounded-md inline-block">Suggested Correction</div>
                                <div className="text-[12px] text-muted font-serif italic mt-1.5 max-w-[250px] leading-snug">
                                  {selectedAuditId === 'missing-sources' && "Anchor to document or testimony record."}
                                  {selectedAuditId === 'isolated-nodes' && "Establish relational dependency to parent nodes."}
                                  {selectedAuditId === 'low-convergence' && "Verify via independent multi-threading."}
                                  {selectedAuditId === 'low-anchoring' && "Map to blueprint sequential investigation phase."}
                                  {selectedAuditId === 'entity-resolution' && "Merge duplicates or refine semantic labels."}
                                </div>
                              </div>
                              <button 
                                onClick={() => {
                                  onSelectNode?.(node.id);
                                  setSelectedAuditId(null);
                                }}
                                className="p-4 bg-panel border border-border rounded-2xl hover:border-accent hover:text-accent transition-all text-muted shadow-lg hover:shadow-accent/5 group/btn"
                              >
                                <Target size={20} className="group-hover/btn:rotate-45 transition-transform" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
