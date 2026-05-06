'use client';

import { useState } from 'react';
import { useLeadRepsState } from '@/hooks/useLeadRepsState';
import { OnboardingView } from '@/components/views/OnboardingView';
import { CheckInView } from '@/components/views/CheckInView';
import { VerdictView } from '@/components/views/VerdictView';
import { HistoryView } from '@/components/views/HistoryView';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import type { Business, CheckInNumbers, CoachResponse, Commitment, CheckIn } from '@/lib/types';
import { PRODUCT_NAME } from '@/lib/branding';

type AppView = 'checkin' | 'verdict' | 'history';

type PendingVerdict = {
  numbers: CheckInNumbers;
  userNotes: string;
  blockers: string;
  commitmentsCompleted: { text: string; completed: boolean }[];
  coachResponse: CoachResponse;
};

export default function Home() {
  const { state, setBusiness, addCheckIn, clearState } = useLeadRepsState();
  const [appView, setAppView] = useState<AppView>('checkin');
  const [pendingVerdict, setPendingVerdict] = useState<PendingVerdict | null>(null);

  if (state === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-muted-foreground text-sm">Loading…</span>
      </div>
    );
  }

  if (!state.business) {
    return (
      <div className="min-h-screen flex flex-col">
        <OnboardingView onSubmit={(business: Business) => setBusiness(business)} />
        <Footer onReset={clearState} />
      </div>
    );
  }

  function handleVerdict(
    numbers: CheckInNumbers,
    userNotes: string,
    blockers: string,
    commitmentsCompleted: { text: string; completed: boolean }[],
    coachResponse: CoachResponse
  ) {
    setPendingVerdict({ numbers, userNotes, blockers, commitmentsCompleted, coachResponse });
    setAppView('verdict');
  }

  function handleLockIn(commitments: Commitment[]) {
    if (!pendingVerdict) return;
    const today = new Date().toISOString().split('T')[0];
    const checkIn: CheckIn = {
      id: crypto.randomUUID(),
      date: today,
      numbers: pendingVerdict.numbers,
      user_notes: pendingVerdict.userNotes,
      blockers: pendingVerdict.blockers,
      coach_response: pendingVerdict.coachResponse,
      commitments_completed: pendingVerdict.commitmentsCompleted,
    };
    addCheckIn(checkIn, commitments);
    setPendingVerdict(null);
    setAppView('checkin');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b py-3 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => setAppView('checkin')} className="font-bold text-lg tracking-tight hover:opacity-80 transition-opacity">
            {PRODUCT_NAME}
          </button>
          <nav className="flex gap-3">
            <Button
              variant={appView === 'checkin' || appView === 'verdict' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setAppView('checkin')}
            >
              Check-in
            </Button>
            <Button
              variant={appView === 'history' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setAppView('history')}
            >
              History
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {appView === 'checkin' && (
          <CheckInView state={state} onVerdict={handleVerdict} />
        )}
        {appView === 'verdict' && pendingVerdict && (
          <VerdictView
            coachResponse={pendingVerdict.coachResponse}
            numbers={pendingVerdict.numbers}
            userNotes={pendingVerdict.userNotes}
            blockers={pendingVerdict.blockers}
            commitmentsCompleted={pendingVerdict.commitmentsCompleted}
            onLockIn={handleLockIn}
          />
        )}
        {appView === 'history' && (
          <HistoryView history={state.history} businessName={state.business?.name ?? ''} />
        )}
      </main>

      <Footer onReset={clearState} />
    </div>
  );
}
