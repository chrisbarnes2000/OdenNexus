import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Info, ShieldAlert, Sparkles, Database, Fingerprint, Zap, Target } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ZoneInsight {
  title: string;
  description: string;
}

interface ZoneInfoOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  zoneTitle: string;
  description: string;
  insights: ZoneInsight[];
  icon: React.ReactNode;
  color: string;
}

export default function ZoneInfoOverlay({ 
  isOpen, 
  onClose, 
  zoneTitle, 
  description, 
  insights, 
  icon, 
  color 
}: ZoneInfoOverlayProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 md:p-12">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-bg/80 backdrop-blur-xl"
          />

          {/* Content Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl bg-panel border border-border rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
          >
            {/* Left Column: Visual & Branding */}
            <div 
              className="w-full md:w-[35%] p-10 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden"
              style={{ backgroundColor: `${color}08` }}
            >
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-bg/20" />
              
              <div 
                className="w-24 h-24 rounded-[32px] flex items-center justify-center shadow-2xl relative z-10"
                style={{ backgroundColor: `${color}20`, color: color }}
              >
                {icon}
              </div>

              <div className="relative z-10">
                 <h2 className="text-2xl font-serif tracking-tight text-text mb-2">{zoneTitle}</h2>
                 <div className="text-[10px] font-bold uppercase tracking-[4px] text-muted opacity-60">Nexus Zone Insight</div>
              </div>

              <p className="text-[14px] text-muted font-serif italic leading-relaxed relative z-10">
                "{description}"
              </p>
            </div>

            {/* Right Column: Detailed Insights */}
            <div className="flex-1 p-10 md:p-14 overflow-y-auto custom-scrollbar space-y-10">
               <div className="flex justify-between items-start">
                  <div>
                     <h3 className="text-[16px] font-bold uppercase tracking-widest text-text mb-1">Operational Methodology</h3>
                     <p className="text-[11px] text-muted font-medium">How this zone functions within the investigative framework.</p>
                  </div>
                  <button 
                    onClick={onClose}
                    className="p-3 -mr-4 -mt-4 text-muted hover:text-accent transition-colors"
                  >
                    <X size={24} />
                  </button>
               </div>

               <div className="grid grid-cols-1 gap-8">
                  {insights.map((insight, index) => (
                    <div key={index} className="flex gap-6 group">
                       <div className="flex-shrink-0 w-10 h-10 rounded-full border border-border flex items-center justify-center text-[12px] font-bold text-muted group-hover:border-accent group-hover:text-accent transition-all">
                          {index + 1}
                       </div>
                       <div className="space-y-2">
                          <h4 className="text-[14px] font-bold uppercase tracking-tight text-text">
                             {insight.title}
                          </h4>
                          <p className="text-[12px] text-muted leading-relaxed font-serif">
                             {insight.description}
                          </p>
                       </div>
                    </div>
                  ))}
               </div>

               {/* Footer Advice */}
               <div className="p-6 bg-surface/30 border border-border rounded-3xl mt-12">
                  <div className="flex items-center gap-3 mb-3">
                     <ShieldAlert size={18} className="text-accent" />
                     <h4 className="text-[11px] font-bold uppercase tracking-widest text-text">Analyst Protocol</h4>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed italic">
                    Remember: Zone data is strictly local. AI proposals are suggestions and require auditor verification before being committed to the permanent Nexus record.
                  </p>
               </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
