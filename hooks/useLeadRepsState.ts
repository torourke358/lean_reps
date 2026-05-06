'use client';

import { useState, useEffect, useCallback } from 'react';
import type { LeadRepsState, Business, CheckIn, Commitment } from '@/lib/types';

const STORAGE_KEY = 'lead-reps-state-v1';

const DEFAULT_STATE: LeadRepsState = {
  business: null,
  history: [],
  pending_commitments: [],
};

function loadState(): LeadRepsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw) as LeadRepsState;
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: LeadRepsState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useLeadRepsState() {
  const [state, setState] = useState<LeadRepsState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const update = useCallback((updater: (prev: LeadRepsState) => LeadRepsState) => {
    setState((prev) => {
      const next = updater(prev ?? DEFAULT_STATE);
      saveState(next);
      return next;
    });
  }, []);

  const setBusiness = useCallback((business: Business) => {
    update((prev) => ({ ...prev, business }));
  }, [update]);

  const addCheckIn = useCallback((checkIn: CheckIn, commitments: Commitment[]) => {
    update((prev) => {
      const history = [...prev.history, checkIn].slice(-30);
      return { ...prev, history, pending_commitments: commitments };
    });
  }, [update]);

  const clearState = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return { state, setBusiness, addCheckIn, clearState };
}
