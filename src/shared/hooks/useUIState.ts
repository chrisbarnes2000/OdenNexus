import React, { useState } from 'react';
import { Proposal, ProjectData } from '../types';
import type { GovernanceSection } from '../../zones/governance/GovernanceHub';

function resolveGovernanceFromLocation(): { tab: string; section: GovernanceSection } | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const zone = params.get('zone')?.toLowerCase();

  if (hash === '#privacy' || zone === 'privacy') return { tab: 'governance', section: 'privacy' };
  if (hash === '#terms' || hash === '#tos' || zone === 'terms' || zone === 'tos') {
    return { tab: 'governance', section: 'terms' };
  }
  if (hash === '#careers' || zone === 'careers') return { tab: 'governance', section: 'careers' };
  if (hash === '#support' || hash === '#feedback' || zone === 'support') {
    return { tab: 'governance', section: 'support' };
  }
  if (
    hash === '#governance' ||
    hash === '#legal' ||
    hash === '#barnesventures' ||
    hash === '#partner' ||
    zone === 'governance' ||
    zone === 'legal' ||
    zone === 'barnesventures'
  ) {
    return { tab: 'governance', section: 'partner' };
  }
  return null;
}

export function useUIState() {
  const initialGov = resolveGovernanceFromLocation();

  const getInitialTab = () => {
    if (initialGov) return initialGov.tab;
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
  const [governanceSection, setGovernanceSection] = useState<GovernanceSection>(
    initialGov?.section || 'partner'
  );

  React.useEffect(() => {
    const handleHash = () => {
      const gov = resolveGovernanceFromLocation();
      if (gov) {
        setActiveTab(gov.tab);
        setGovernanceSection(gov.section);
        return;
      }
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
    governanceSection, setGovernanceSection,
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
    governanceSection,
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
