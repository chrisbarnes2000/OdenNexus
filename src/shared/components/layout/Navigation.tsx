import React from 'react';
import { 
  Info, 
  Map as MapIcon, 
  Database, 
  Layers, 
  BrainCircuit, 
  ShieldAlert, 
  Plus, 
  X,
  Menu,
  Sparkles,
  Search,
  AlertTriangle,
  Bell,
  Save,
  HeartHandshake,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectData, Proposal } from '../../types';
import { SearchResults } from '../workbench/SearchResults';
import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  proposals: Proposal[];
  setIsProposalTrayOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  project: ProjectData;
  onSearchSelect: (type: string, id: string) => void;
  unsavedChanges: number;
}

export const Navigation = ({
  activeTab,
  setActiveTab,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  proposals,
  setIsProposalTrayOpen,
  searchQuery,
  setSearchQuery,
  isSearchOpen,
  setIsSearchOpen,
  project,
  onSearchSelect,
  unsavedChanges
}: NavigationProps) => {
  const pendingProposals = proposals.filter(p => p.status === 'pending');
  const { visibleTabs, isAIEnabled, saveReminderIcon } = project.settings || { 
    visibleTabs: ['guide', 'map', 'evidence', 'blueprint', 'analysis', 'project'], 
    isAIEnabled: true,
    saveReminderIcon: 'alert'
  };

  const ReminderIcon = (() => {
    switch(saveReminderIcon) {
      case 'bell': return Bell;
      case 'save': return Save;
      case 'database': return Database;
      default: return AlertTriangle;
    }
  })();

  const allTabs = [
    { id: 'guide', label: 'QUICK START', icon: Info, ai: false },
    { id: 'map', label: 'MAP', icon: MapIcon, ai: false },
    { id: 'evidence', label: 'EVIDENCE', icon: Database, ai: false },
    { id: 'blueprint', label: 'INTEGRITY', icon: Layers, ai: false },
    { id: 'analysis', label: 'INTELLIGENCE', icon: BrainCircuit, ai: false },
    { id: 'project', label: 'CONTROL', icon: ShieldAlert, ai: false },
    ...(activeTab === 'rapportverse' ? [{ id: 'rapportverse', label: 'RAPPORTVERSE', icon: HeartHandshake, ai: false }] : []),
    ...(activeTab === 'origins' ? [{ id: 'origins', label: 'ORIGINS', icon: BookOpen, ai: false }] : []),
    ...(activeTab === 'governance' ? [{ id: 'governance', label: 'GOVERNANCE', icon: ShieldAlert, ai: false }] : [])
  ];

  const filteredTabs = allTabs.filter(tab => {
    if (tab.id === 'rapportverse' || tab.id === 'origins' || tab.id === 'governance') return true;
    if (!visibleTabs.includes(tab.id)) return false;
    if (tab.ai && !isAIEnabled) return false;
    return true;
  });

  return (
    <nav id="main-navigation" className="flex border-b border-border bg-panel flex-shrink-0 relative">
      {/* Mobile Menu Toggle */}
      <div className="flex md:hidden items-center px-4 border-r border-border bg-surface z-50">
        <button 
          id="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-accent hover:bg-white/5 transition-colors"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            id="mobile-navigation-dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-[130px] sm:top-[70px] left-0 w-full bg-panel border-b border-border z-[60] md:hidden shadow-2xl overflow-y-auto max-h-[70vh]"
          >
            <div className="flex flex-col p-2">
              {filteredTabs.map((tab: any) => (
                <button
                  key={tab.id}
                  id={`mobile-nav-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 p-4 text-[12px] tracking-[1px] uppercase font-bold transition-all border-b border-border/50 last:border-none",
                    activeTab === tab.id ? "text-accent bg-accent/5" : "text-muted hover:text-text",
                    tab.ai && "text-accent/70"
                  )}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Navigation */}
      <div id="desktop-navigation-container" className="hidden md:flex items-center justify-between w-full h-full">
        {/* Left Side (Quick Start) */}
        <div className="flex-1 flex items-center h-full min-w-0">
          {filteredTabs.filter(t => t.id === 'guide').map((tab: any) => (
            <button
              key={tab.id}
              id={`nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "tab-btn flex flex-col items-center justify-center gap-1 shrink-0 h-full px-4 sm:px-6 py-2 border-r border-border/50 transition-all hover:bg-white/5",
                activeTab === tab.id ? "bg-accent/5 text-accent border-b-2 border-b-accent" : "text-muted",
              )}
            >
              <tab.icon size={18} />
              <span className="text-[9px] font-bold tracking-[1px] uppercase hidden lg:block opacity-60 group-hover:opacity-100">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Centered Main Tabs */}
        <div className="flex items-center h-full border-x border-border/30 mx-auto">
          {filteredTabs.filter(t => !['guide', 'project'].includes(t.id)).map((tab: any) => (
            <button
              key={tab.id}
              id={`nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "tab-btn flex flex-col items-center justify-center gap-1 shrink-0 h-full px-4 sm:px-6 py-2 border-r border-border/50 transition-all hover:bg-white/5",
                activeTab === tab.id ? "bg-accent/5 text-accent border-b-2 border-b-accent" : "text-muted",
                tab.ai && "text-accent/70 hover:text-accent"
              )}
            >
              <tab.icon size={18} />
              <span className="text-[9px] font-bold tracking-[1px] uppercase hidden lg:block opacity-60 group-hover:opacity-100">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Right Side Tools */}
        <div className="flex-1 flex items-center justify-end pr-4 h-full min-w-0 gap-4">
          {/* Global Search */}
          <div className="relative hidden lg:flex items-center gap-2 px-3 py-1 bg-surface border border-border group focus-within:border-accent transition-colors max-w-[300px]">
            <Search size={14} className="text-muted group-focus-within:text-accent" />
            <input 
              className="bg-transparent text-text font-mono text-[12px] w-full outline-none placeholder:text-muted/50"
              placeholder="SEARCH..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                if (e.target.value) setIsSearchOpen(true);
              }}
              onFocus={() => { if (searchQuery) setIsSearchOpen(true); }}
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }} className="text-muted hover:text-accent">
                <X size={14} />
              </button>
            )}

            {/* Search Results Overlay */}
            <AnimatePresence>
              {isSearchOpen && searchQuery && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full right-0 mt-2 w-[400px] lg:w-[550px] bg-panel border border-border shadow-2xl z-[100] max-h-[70vh] overflow-y-auto"
                >
                  <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
                    <span className="text-[11px] font-bold text-accent uppercase tracking-widest">Search Results</span>
                    <button onClick={() => setIsSearchOpen(false)} className="text-muted hover:text-accent">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="p-2">
                    <SearchResults 
                      query={searchQuery} 
                      project={project} 
                      onSelect={(type, id) => {
                        setIsSearchOpen(false);
                        onSearchSelect(type, id);
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* AI Proposals Badge */}
          {pendingProposals.length > 0 && isAIEnabled && (
            <button 
              id="ai-proposals-trigger"
              onClick={() => setIsProposalTrayOpen(true)}
              className="flex items-center gap-2 bg-accent/10 border border-accent/30 px-4 py-1.5 rounded-full text-accent hover:bg-accent/20 transition-all shadow-[0_0_15px_rgba(var(--color-accent),0.1)] shrink-0"
            >
              <Sparkles size={14} className="animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{pendingProposals.length} AI Proposals</span>
            </button>
          )}

          {/* Pinned Project Tab */}
          {filteredTabs.filter(t => t.id === 'project').map((tab: any) => (
            <button
              key={tab.id}
              id={`nav-project`}
              onClick={() => setActiveTab('project')}
              className={cn(
                "tab-btn flex items-center gap-2 shrink-0 h-full px-5 py-3 border-l border-border/50 text-[11px] font-bold tracking-widest transition-all hover:bg-white/5 relative",
                activeTab === 'project' ? "bg-accent/5 text-accent border-b-2 border-b-accent" : "text-muted",
              )}
            >
              <div className="relative">
                <tab.icon size={14} />
                {unsavedChanges > 0 && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-1.5"
                  >
                    <ReminderIcon size={10} className="text-[#a04040] fill-[#a04040]/10 animate-bounce" />
                  </motion.div>
                )}
              </div>
              <span className="hidden sm:inline">PROJECT</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};
