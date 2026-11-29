import React, { useState } from 'react';
import { Proposal, ProjectData } from '../types';

export function useUIState() {
  const getInitialTab = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const zone = params.get('zone')?.toLowerCase();
      if (hash === '#rapportverse' || zone === 'rapportverse') {
        return 'rapportverse';
      }
      if (
        hash === '#origins' ||
        hash === '#history' ||
        hash === '#about' ||
        zone === 'origins' ||
        zone === 'history' ||
        zone === 'about'
      ) {
        return 'origins';
      }
    }
    return 'guide';
  };

  const [activeTab, setActiveTab] = useState<string>(getInitialTab);

  React.useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#rapportverse') {
        setActiveTab('rapportverse');
      } else if (hash === '#origins' || hash === '#history' || hash === '#about') {
        setActiveTab('origins');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);
  const [evidenceSubTab, setEvidenceSubTab] = useState<'context' | 'docs' | 'ledger' | 'capture' | null>(null);
  const [integritySubTab, setIntegritySubTab] = useState<'schema' | 'remedy' | 'verification' | null>(null);
  const [intelligenceSubTab, setIntelligenceSubTab] = useState<'leads' | 'foia' | 'briefing' | 'nexus' | null>(null);
  const [strategyPhaseId, setStrategyPhaseId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string>>(new Set());
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [editingNodeIdFromPanelRaw, setEditingNodeIdFromPanelRaw] = useState<string | null>(null);
  const [editingDocIdFromPanelRaw, setEditingDocIdFromPanelRaw] = useState<string | null>(null);
  const [hiddenNodeTypes, setHiddenNodeTypes] = useState<Set<string>>(new Set());
  const [isProposalTrayOpen, setIsProposalTrayOpen] = useState(false);
  const [isOmniSearchOpen, setIsOmniSearchOpen] = useState(false);
  const [isNavSearchOpen, setIsNavSearchOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isEdgeManagerOpenRaw, setIsEdgeManagerOpenRaw] = useState(false);

  const setEditingNodeIdFromPanel = React.useCallback((val: string | null) => {
    if (val !== null) {
      setSelectedNodeIds(new Set());
    }
    setEditingNodeIdFromPanelRaw(val);
  }, []);

  const setEditingDocIdFromPanel = React.useCallback((val: string | null) => {
    if (val !== null) {
      setSelectedNodeIds(new Set());
    }
    setEditingDocIdFromPanelRaw(val);
  }, []);

  const setIsEdgeManagerOpen = React.useCallback((val: boolean) => {
    if (val) {
      setSelectedNodeIds(new Set());
    }
    setIsEdgeManagerOpenRaw(val);
  }, []);

  const editingNodeIdFromPanel = editingNodeIdFromPanelRaw;
  const editingDocIdFromPanel = editingDocIdFromPanelRaw;
  const isEdgeManagerOpen = isEdgeManagerOpenRaw;
  const [isRedactedMode, setIsRedactedMode] = useState(false);
  const [simulationTrigger, setSimulationTrigger] = useState(0);
  const [editingProposal, setEditingProposal] = useState<Proposal | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<ProjectData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [foiaDraft, setFoiaDraft] = useState<string | null>(null);
  const [viewingItemId, setViewingItemId] = useState<string | null>(null);

  const applyTheme = (theme: 'light' | 'dark' | 'system') => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const applySystemTheme = (e: MediaQueryListEvent | MediaQueryList) => {
        root.classList.remove('light', 'dark');
        root.classList.add(e.matches ? 'dark' : 'light');
      };
      applySystemTheme(mediaQuery);
      
      // We should ideally clean this up, but useUIState is a singleton-ish hook in this app
      mediaQuery.onchange = applySystemTheme;
    } else {
      root.classList.add(theme);
    }
  };

  const handleReLayout = () => {
    setSimulationTrigger(prev => prev + 1);
  };

  const closeModals = () => {
    setIsOmniSearchOpen(false);
    setIsNavSearchOpen(false);
    setIsChatOpen(false);
    setIsProposalTrayOpen(false);
    setEditingProposal(null);
    setFoiaDraft(null);
  };

  return React.useMemo(() => ({
    activeTab, setActiveTab,
    evidenceSubTab, setEvidenceSubTab,
    integritySubTab, setIntegritySubTab,
    intelligenceSubTab, setIntelligenceSubTab,
    strategyPhaseId, setStrategyPhaseId,
    toast, setToast,
    selectedNodeIds, setSelectedNodeIds,
    selectedSectionId, setSelectedSectionId,
    editingNodeIdFromPanel, setEditingNodeIdFromPanel,
    editingDocIdFromPanel, setEditingDocIdFromPanel,
    hiddenNodeTypes, setHiddenNodeTypes,
    isProposalTrayOpen, setIsProposalTrayOpen,
    isOmniSearchOpen, setIsOmniSearchOpen,
    isNavSearchOpen, setIsNavSearchOpen,
    isChatOpen, setIsChatOpen,
    isEdgeManagerOpen, setIsEdgeManagerOpen,
    simulationTrigger, setSimulationTrigger,
    editingProposal, setEditingProposal,
    isMobileMenuOpen, setIsMobileMenuOpen,
    showResetConfirm, setShowResetConfirm,
    showImportConfirm, setShowImportConfirm,
    pendingImportData, setPendingImportData,
    searchQuery, setSearchQuery,
    foiaDraft, setFoiaDraft,
    viewingItemId, setViewingItemId,
    isRedactedMode, setIsRedactedMode,
    handleReLayout,
    closeModals,
    applyTheme
  }), [
    activeTab, 
    evidenceSubTab, 
    integritySubTab,
    intelligenceSubTab,
    strategyPhaseId,
    toast, 
    selectedNodeIds, 
    selectedSectionId, 
    editingNodeIdFromPanel, 
    editingDocIdFromPanel, 
    hiddenNodeTypes, 
    isProposalTrayOpen, 
    isOmniSearchOpen, 
    isNavSearchOpen, 
    isChatOpen, 
    isEdgeManagerOpen, 
    simulationTrigger, 
    editingProposal, 
    isMobileMenuOpen, 
    showResetConfirm, 
    showImportConfirm, 
    pendingImportData, 
    searchQuery, 
    foiaDraft, 
    viewingItemId,
    isRedactedMode
  ]);
}
