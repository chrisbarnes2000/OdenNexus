import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isValidMemberConfirmation } from '../lib/memberGateUtils';

export interface MemberGateState {
  verified: boolean;
  minimumAge: number | null;
  checkedAt: string | null;
  configured: boolean | null;
  isVerifying: boolean;
  error: string | null;
  isModalOpen: boolean;
  gateReason: string;
  openGateModal: (reason?: string) => void;
  closeGateModal: () => void;
  verifyToken: (token: string) => Promise<boolean>;
  resetVerification: () => void;
}

const DEFAULT_REASON =
  'AI intelligence workflows and BarnesVentures community features require a verified 16+ Member Portable Token.';

const MemberGateContext = createContext<MemberGateState | null>(null);

export const MemberGateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Verification state stays strictly in session memory; never persisted to browser storage.
  const [verified, setVerified] = useState(false);
  const [minimumAge, setMinimumAge] = useState<number | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gateReason, setGateReason] = useState(DEFAULT_REASON);

  useEffect(() => {
    let active = true;
    fetch('/api/ventures/gate-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === 'boolean') {
          setConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openGateModal = useCallback((reason?: string) => {
    setGateReason(reason || DEFAULT_REASON);
    setError(null);
    setIsModalOpen(true);
  }, []);

  const closeGateModal = useCallback(() => {
    setIsModalOpen(false);
    setError(null);
  }, []);

  const verifyToken = useCallback(async (token: string): Promise<boolean> => {
    const trimmed = token.trim();
    if (!trimmed) {
      setError('Enter your Member Portable 16+ Token to verify access.');
      return false;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const response = await fetch('/api/ventures/confirm-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: trimmed }),
      });

      const payload = await response.json().catch(() => null);
      if (typeof payload?.configured === 'boolean') {
        setConfigured(payload.configured);
      }

      if (isValidMemberConfirmation(response.status, payload)) {
        setVerified(true);
        setMinimumAge(payload.minimumAge);
        setCheckedAt(new Date().toISOString());
        setIsModalOpen(false);
        return true;
      }

      setVerified(false);
      setMinimumAge(null);
      setError(
        payload?.error ||
          'Verification failed. Access requires HTTP 200 with confirmed membership and age 16+.'
      );
      return false;
    } catch {
      setError('Network error reaching the verification proxy.');
      return false;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  const resetVerification = useCallback(() => {
    setVerified(false);
    setMinimumAge(null);
    setCheckedAt(null);
    setError(null);
  }, []);

  return (
    <MemberGateContext.Provider
      value={{
        verified,
        minimumAge,
        checkedAt,
        configured,
        isVerifying,
        error,
        isModalOpen,
        gateReason,
        openGateModal,
        closeGateModal,
        verifyToken,
        resetVerification,
      }}
    >
      {children}
    </MemberGateContext.Provider>
  );
};

export function useMemberGate(): MemberGateState {
  const ctx = useContext(MemberGateContext);
  if (!ctx) {
    throw new Error('useMemberGate must be used within a MemberGateProvider');
  }
  return ctx;
}
