import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, User, X, Sparkles, MessageCircle, Info, Zap, Maximize2 } from 'lucide-react';
import { ProjectData } from '../../types';
import { chatInvestigation } from '../../services/geminiService';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { updateSidebarWidth } from '../../utils/layoutUtils';
import ResizeHandle from '../layout/ResizeHandle';
import { useMemberGate } from '../../context/MemberGateContext';
import { MemberGateBanner } from '../governance/MemberGateBanner';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CaseDialogueProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
}

export default function CaseDialogue({ isOpen, onClose, project, setProject }: CaseDialogueProps) {
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const memberGate = useMemberGate();

  const panelWidth = project.settings.layout?.widths?.chat || project.settings?.sidebarWidth || 400;

  const handleResize = (width: number) => {
    updateSidebarWidth(project, setProject, 'chat', width);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, chatLoading]);

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || chatLoading) return;
    if (!memberGate.verified) {
      memberGate.openGateModal('Investigative AI Dialogue requires 16+ Member Verification.');
      return;
    }

    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatLoading(true);

    try {
      const historyForApi = chatHistory.map(h => ({
        role: h.role as 'user' | 'model',
        parts: [{ text: h.content }]
      }));
      const res = await chatInvestigation(project, userMsg, historyForApi);
      setChatHistory(prev => [...prev, { role: 'model', content: res }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'model', content: "I'm sorry, I encountered an error processing your request." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-bg/40 backdrop-blur-sm z-[180]"
          />
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ width: isFullScreen ? '100vw' : `${panelWidth}px`, maxWidth: '100vw' }}
            className="fixed inset-y-0 left-0 bg-bg border-r border-border z-[190] shadow-2xl flex flex-col"
          >
            {!isFullScreen && (
              <ResizeHandle 
                onResize={handleResize} 
                initialWidth={panelWidth} 
                side="left"
                minWidth={300}
                maxWidth={600}
              />
            )}
            <div className="p-4 border-b border-border bg-panel flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                  <MessageCircle size={16} />
                </div>
                <div>
                  <h3 className="text-[12px] font-bold uppercase tracking-widest text-text">Investigative Dialogue</h3>
                  <div className="text-[8px] text-accent font-bold uppercase tracking-tighter flex items-center gap-1">
                    <Zap size={8} /> Active Neural Link
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setShowInfo(!showInfo)}
                  className={cn(
                    "p-2 rounded-lg transition-all",
                    showInfo ? "bg-accent/10 text-accent" : "text-muted hover:text-accent"
                  )}
                  title="Panel Info"
                >
                  <Info size={18} />
                </button>
                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="p-2 text-muted hover:text-accent transition-colors hidden md:block"
                  title={isFullScreen ? "Minimize" : "Full Screen"}
                >
                  <Maximize2 size={18} className={isFullScreen ? "rotate-180" : ""} />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 text-muted hover:text-[#a04040] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showInfo && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-accent/5 border-b border-accent/20"
                >
                  <div className="p-6 text-[10px] text-accent font-bold uppercase tracking-widest leading-relaxed text-center">
                    <div className="flex items-center gap-2 mb-2 justify-center">
                      <Sparkles size={12} className="animate-pulse" />
                      <span>Investigative Dialogue Protocol</span>
                    </div>
                    AI-powered agent interface. Query specific entities, suggest research leads, or request summaries of structural gaps in your current case.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6"
            >
              {!memberGate.verified && (
                <MemberGateBanner featureName="Investigative AI Dialogue" />
              )}
              {chatHistory.length === 0 && (
                <div className="py-12 space-y-6">
                  <div className="p-6 bg-accent/[0.03] border border-accent/10 rounded-2xl">
                    <p className="text-[14px] text-text font-serif italic italic leading-relaxed text-center">
                      "Ask me about specific entities, suggest leads, or request a summary of the structural silence in your case."
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      "Summarize core claim integrity.",
                      "What institutions are missing documentation?",
                      "Find potential conflicts in witness data.",
                      "Suggest next logical verification steps."
                    ].map((hint, i) => (
                      <button 
                        key={i}
                        onClick={() => setChatMessage(hint)}
                        className="p-3 bg-panel border border-border rounded-lg text-[11px] text-left hover:border-accent hover:text-accent transition-all uppercase tracking-tighter"
                      >
                        {hint}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatHistory.map((msg, i) => (
                <div key={i} className={cn("flex gap-3", msg.role === 'user' ? 'flex-row-reverse' : '')}>
                  <div className={cn(
                    "w-8 h-8 rounded shrink-0 flex items-center justify-center border",
                    msg.role === 'user' ? 'bg-accent text-bg border-accent' : 'bg-surface border-border text-muted'
                  )}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-xl",
                    msg.role === 'user' 
                      ? 'bg-accent/10 text-text border border-accent/20 text-[13px] leading-relaxed' 
                      : 'bg-surface border border-border markdown-body'
                  )}>
                    {msg.role === 'user' ? msg.content : <Markdown>{msg.content}</Markdown>}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded bg-surface border border-border text-muted flex items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="p-4 rounded-xl bg-surface border border-border flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-border bg-panel">
              <div className="relative">
                <input 
                  className="w-full bg-bg border border-border rounded-xl pl-4 pr-12 py-3 text-[14px] outline-none focus:border-accent transition-all shadow-inner"
                  placeholder="Ask the analyst..."
                  value={chatMessage}
                  onChange={e => setChatMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim() || chatLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-accent disabled:opacity-30"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
