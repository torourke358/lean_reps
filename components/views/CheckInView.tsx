'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { LeadRepsState, CheckInNumbers, CoachResponse } from '@/lib/types';

interface Props {
  state: LeadRepsState;
  onVerdict: (numbers: CheckInNumbers, userNotes: string, blockers: string, commitmentsCompleted: { text: string; completed: boolean }[], coachResponse: CoachResponse) => void;
}

const NUMBER_FIELDS: { key: keyof CheckInNumbers; label: string }[] = [
  { key: 'warm_outreach_count', label: 'Warm outreach' },
  { key: 'cold_outreach_count', label: 'Cold outreach' },
  { key: 'content_minutes', label: 'Content minutes' },
  { key: 'content_pieces_posted', label: 'Content pieces posted' },
  { key: 'comments_made', label: 'Comments made' },
  { key: 'lukewarm_reaches', label: 'Lukewarm reaches' },
  { key: 'ad_spend_dollars', label: 'Ad spend ($)' },
  { key: 'leads_generated', label: 'Leads generated' },
  { key: 'conversations_booked', label: 'Conversations booked' },
];

const EMPTY_NUMBERS: CheckInNumbers = {
  warm_outreach_count: 0,
  cold_outreach_count: 0,
  content_minutes: 0,
  content_pieces_posted: 0,
  comments_made: 0,
  lukewarm_reaches: 0,
  ad_spend_dollars: 0,
  leads_generated: 0,
  conversations_booked: 0,
};

export function CheckInView({ state, onVerdict }: Props) {
  const [numbers, setNumbers] = useState<CheckInNumbers>(EMPTY_NUMBERS);
  const [userNotes, setUserNotes] = useState('');
  const [blockers, setBlockers] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commitmentsCompleted, setCommitmentsCompleted] = useState<{ text: string; completed: boolean }[]>(
    state.pending_commitments.map((c) => ({ text: c.text, completed: false }))
  );

  function setNumber(key: keyof CheckInNumbers, value: number) {
    setNumbers((prev) => ({ ...prev, [key]: value }));
  }

  function toggleCommitment(i: number, completed: boolean) {
    setCommitmentsCompleted((prev) => prev.map((c, idx) => idx === i ? { ...c, completed } : c));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/coach-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: state.business,
          history: state.history.slice(-7),
          pending_commitments_completed: commitmentsCompleted,
          todays_numbers: numbers,
          user_notes: userNotes,
          blockers,
        }),
      });

      if (res.status === 429) {
        setError("You've hit today's check-in limit. Come back tomorrow.");
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (data.error === 'parse_failed') {
        setError('The coach had trouble formatting a response. Try again.');
        setLoading(false);
        return;
      }

      if (data.error) {
        setError('Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      onVerdict(numbers, userNotes, blockers, commitmentsCompleted, data as CoachResponse);
    } catch {
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  }

  const hasPending = state.pending_commitments.length > 0;

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4 space-y-6 pb-16">
      <div>
        <h2 className="text-2xl font-bold">Today&apos;s Check-in</h2>
        <p className="text-sm text-muted-foreground">{state.business?.name}</p>
      </div>

      {hasPending && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Yesterday&apos;s commitments — did you follow through?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {commitmentsCompleted.map((c, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex gap-2 mt-0.5">
                  <button
                    type="button"
                    onClick={() => toggleCommitment(i, true)}
                    className={`px-3 py-1 rounded text-xs font-semibold border transition-colors ${c.completed ? 'bg-green-600 text-white border-green-600' : 'border-muted-foreground text-muted-foreground hover:border-green-600 hover:text-green-600'}`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCommitment(i, false)}
                    className={`px-3 py-1 rounded text-xs font-semibold border transition-colors ${!c.completed ? 'bg-red-600 text-white border-red-600' : 'border-muted-foreground text-muted-foreground hover:border-red-600 hover:text-red-600'}`}
                  >
                    No
                  </button>
                </div>
                <span className="text-sm">{c.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s numbers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {NUMBER_FIELDS.map((f) => (
                <div key={f.key} className="space-y-1">
                  <Label htmlFor={f.key} className="text-xs">{f.label}</Label>
                  <Input
                    id={f.key}
                    type="number"
                    min={0}
                    value={numbers[f.key]}
                    onChange={(e) => setNumber(f.key, Number(e.target.value))}
                    className="text-lg h-12 font-semibold"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="blockers">What&apos;s blocking you?</Label>
            <Textarea id="blockers" value={blockers} onChange={(e) => setBlockers(e.target.value)} placeholder="Be honest. The coach needs to know." rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Anything else the coach should know?</Label>
            <Textarea id="notes" value={userNotes} onChange={(e) => setUserNotes(e.target.value)} placeholder="Context, wins, excuses — all of it." rows={3} />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-md p-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <Button type="submit" disabled={loading} className="w-full h-12 text-base font-semibold">
          {loading ? 'Getting your verdict… (~10 sec)' : 'Get my verdict'}
        </Button>
      </form>
    </div>
  );
}
