import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Info, 
  Database, 
  Layers, 
  BrainCircuit, 
  ShieldAlert,
  Sparkles,
  Zap,
  Fingerprint,
  Activity,
  Target
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Step {
  title: string;
  description: string;
  targetId?: string;
  icon: React.ReactNode;
  color: string;
}

const BASIC_STEPS_COUNT = 5;

const STEPS: Step[] = [
  {
    title: "Welcome to ODEN",
    description: "ODEN is more than a database; it is a structural workspace for mapping high-complexity investigations. We focus on evidence, context, and the silence of the record.",
    icon: <ShieldAlert size={48} />,
    color: "var(--color-accent)"
  },
  {
    title: "The Evidence Workbench",
    description: "The 'Evidence' tab [☰] is your primary landing zone. Import PDF records, unstructured text, or archival documents. Use Smart Import to extract entities automatically.",
    targetId: "nav-evidence",
    icon: <Database size={48} />,
    color: "#5a8fc4"
  },
  {
    title: "The Integrity Workbench",
    description: "The 'Integrity' tab [☷] is where you define your methodology. Use the Blueprint to set regulatory frameworks and the Nexus Registry to audit your entities and verify identities.",
    targetId: "nav-blueprint",
    icon: <Layers size={48} />,
    color: "#7a9e7e"
  },
  {
    title: "The Intelligence Lab",
    description: "The 'Intelligence Lab' [✧] provides analytical synthesis. Perform contradiction scans, generate case briefings, and review AI proposals for structural gaps.",
    targetId: "nav-analysis",
    icon: <BrainCircuit size={48} />,
    color: "var(--color-accent)"
  },
  {
    title: "Nexus Map View",
    description: "Visualize your network in the 'Map' tab [◈]. Use Heatmap Mode to dim verified facts and highlight 'Hunches' (Gap nodes) that require further investigation.",
    targetId: "nav-map",
    icon: <Zap size={48} />,
    color: "#a04040"
  },
  // Advanced Steps
  {
    title: "Structural Health & Integrity",
    description: "Measures the compliance of your investigation against our methodology rules and 'Groundedness', which tracks entities anchored to physical receipts.",
    targetId: "metric-structural-integrity",
    icon: <ShieldAlert size={48} />,
    color: "var(--color-accent)"
  },
  {
    title: "Network Density",
    description: "Calculates the relational saturation of your network. Low density often means there's more to uncover; high density indicates a tightly-coupled system.",
    targetId: "metric-network-density",
    icon: <Activity size={48} />,
    color: "var(--color-accent)"
  },
  {
    title: "Network Gravity",
    description: "Measures 'centralization mass'—identifying if investigation control is concentrated in a few key actors or distributed across many.",
    targetId: "metric-network-gravity",
    icon: <Target size={48} />,
    color: "#a04040"
  },
  {
    title: "Relational Auto-Healing",
    description: "The platform identifies methodology gaps automatically. Instead of erasing broken leads, we 'Loop them In' as Gaps to preserve the relational context of your research.",
    targetId: "nav-blueprint",
    icon: <Sparkles size={48} />,
    color: "#7a9e7e"
  }
];

interface TutorialManagerProps {
  onComplete: () => void;
}

export default function TutorialManager({ onComplete }: TutorialManagerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const step = STEPS[currentStep];
    if (step.targetId) {
      const el = window.document.getElementById(step.targetId);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      }
    } else {
      setTargetRect(null);
    }
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = STEPS[currentStep];
  const isEndOfBasic = currentStep === BASIC_STEPS_COUNT - 1;

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none overflow-hidden">
      {/* Dimmer Overlay with Spotlight */}
      <div 
        className="absolute inset-0 bg-bg/80 backdrop-blur-[2px] transition-all duration-700 pointer-events-auto"
        style={{
          clipPath: targetRect ? `polygon(
            0% 0%, 0% 100%, 
            ${targetRect.left}px 100%, 
            ${targetRect.left}px ${targetRect.top}px, 
            ${targetRect.right}px ${targetRect.top}px, 
            ${targetRect.right}px ${targetRect.bottom}px, 
            ${targetRect.left}px ${targetRect.bottom}px, 
            ${targetRect.left}px 100%, 
            100% 100%, 100% 0%
          )` : 'none'
        }}
      />

      {/* Spotlight Border */}
      <AnimatePresence>
        {targetRect && (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute border-2 border-accent rounded-lg shadow-[0_0_50px_rgba(var(--color-accent),0.3)] pointer-events-none z-[201]"
            style={{
              top: targetRect.top - 4,
              left: targetRect.left - 4,
              width: targetRect.width + 8,
              height: targetRect.height + 8
            }}
          />
        )}
      </AnimatePresence>

      <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
        <motion.div 
          key={currentStep}
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.95 }}
          className="w-full max-w-md bg-panel border border-border rounded-[32px] shadow-2xl p-8 pointer-events-auto relative overflow-hidden"
        >
          {/* Decorative Corner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <div 
              className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl mb-2"
              style={{ backgroundColor: `${step.color}15`, color: step.color }}
            >
              {step.icon}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                {currentStep >= BASIC_STEPS_COUNT && (
                  <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-[9px] font-bold uppercase tracking-widest border border-accent/30 flex items-center gap-1.5">
                    <Sparkles size={10} /> Advanced Module
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-serif tracking-tight text-text leading-none">{step.title}</h3>
              <p className="text-[14px] text-muted leading-relaxed font-serif italic">
                {step.description}
              </p>
            </div>

            <div className="w-full h-1 bg-border rounded-full overflow-hidden mb-2">
              <motion.div 
                className="h-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between w-full pt-4 border-t border-border">
              <button 
                onClick={handleBack}
                disabled={currentStep === 0}
                className="p-2 text-muted hover:text-text disabled:opacity-20 transition-colors flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              
              <div className="text-[10px] font-bold text-muted uppercase tracking-[0.3em]">
                {currentStep + 1} / {STEPS.length}
              </div>

              {isEndOfBasic ? (
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={handleNext}
                    className="bg-accent text-bg px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2"
                  >
                    Advanced Metrics <Sparkles size={14} />
                  </button>
                  <button 
                    onClick={onComplete}
                    className="text-muted hover:text-text px-6 py-1 font-bold text-[9px] uppercase tracking-[0.2em] transition-all"
                  >
                    Exit Tour
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleNext}
                  className="bg-accent text-bg px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2"
                >
                  {currentStep === STEPS.length - 1 ? "Finish Journey" : "Continue"} <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>

          <button 
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className="absolute top-6 right-6 p-2 text-muted hover:text-accent transition-all z-[30] pointer-events-auto"
            aria-label="Close tutorial"
          >
            <X size={20} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
