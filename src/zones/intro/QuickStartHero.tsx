import React from 'react';
import { ShieldCheck, Fingerprint, Database, BrainCircuit } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectData } from '../../shared/types';

interface QuickStartHeroProps {
  project?: ProjectData;
  version: string;
  onOpenChangelog: () => void;
  onOpenOrigins?: () => void;
}

export const QuickStartHero: React.FC<QuickStartHeroProps> = ({ version, onOpenChangelog, onOpenOrigins }) => {
  return (
    <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 font-sans">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-accent flex items-center justify-center rounded-2xl shadow-2xl shadow-accent/20">
          <ShieldCheck size={28} className="text-bg" />
        </div>
        <div>
          <h1 className="text-[32px] font-serif tracking-tight leading-none mb-1.5 text-text">Investigative Methodology</h1>
          <div className="text-[11px] font-bold tracking-[2.5px] font-mono">
            <span className="text-accent">ODEN Nexus</span>
            <span className="mx-2 text-muted/50">|</span>
            <span aria-label="ODEN: Observational Diagnostic Entry Network">
              <span className="text-[#5a8fc4]">O</span>
              <span className="text-[#7a9e7e]">D</span>
              <span className="text-[#d47a55]">E</span>
              <span className="text-[#a87cc4]">N</span>
              <span className="text-muted mr-1.5">:</span>
              <span className="text-[#5a8fc4]">Observational</span>{' '}
              <span className="text-[#7a9e7e]">Diagnostic</span>{' '}
              <span className="text-[#d47a55]">Entry</span>{' '}
              <span className="text-[#a87cc4]">Network</span>
            </span>
          </div>
        </div>
      </div>
      <p className="text-[15px] text-muted font-serif leading-relaxed w-full">
        ODEN Nexus (derivative &ldquo;Nexus&rdquo; designation) is an engineering enhancement built upon{' '}
        <strong className="text-text font-semibold">&ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;</strong> and the{' '}
        <strong className="text-text font-semibold">&ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;</strong> created by{' '}
        <a href="https://odensystem.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-medium">
          Kayla Glass (RedLotus)
        </a>
        —guided by <strong className="text-text font-semibold">&ldquo;Present, Don&apos;t Conclude!&rdquo;</strong> for tracing{' '}
        <strong className="text-text font-semibold">complex histories, structural silences, and overlooked investigations</strong>.
      </p>

      {/* Perspective Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent">
            <Fingerprint size={20} />
          </div>
          <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2 font-mono">Evidence-First</h4>
          <p className="text-[11px] text-muted leading-relaxed font-medium">Claims are secondary to anchors. Every node must be traceable to a primary source or document.</p>
        </div>
        <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent">
            <Database size={20} />
          </div>
          <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2 font-mono">Structural Integrity</h4>
          <p className="text-[11px] text-muted leading-relaxed font-medium">Identify silence. Mapping what is missing is as critical as mapping what is present.</p>
        </div>
        <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent">
            <BrainCircuit size={20} />
          </div>
          <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2 font-mono">Synthesis Partner</h4>
          <p className="text-[11px] text-muted leading-relaxed font-medium">AI acts as a proposal engine, suggesting patterns for human-led auditing and verification.</p>
        </div>
      </div>
    </motion.header>
  );
};
