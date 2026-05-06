'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CoachResponse, CheckInNumbers, Commitment } from '@/lib/types';

interface Props {
  coachResponse: CoachResponse;
  numbers: CheckInNumbers;
  userNotes: string;
  blockers: string;
  commitmentsCompleted: { text: string; completed: boolean }[];
  onLockIn: (commitments: Commitment[]) => void;
}

function scoreColor(score: number): string {
  if (score >= 70) return 'text-green-500';
  if (score >= 40) return 'text-yellow-500';
  return 'text-red-500';
}

function scoreBg(score: number): string {
  if (score >= 70) return 'border-green-500';
  if (score >= 40) return 'border-yellow-500';
  return 'border-red-500';
}

export function VerdictView({ coachResponse, onLockIn }: Props) {
  const [commitments, setCommitments] = useState<string[]>(coachResponse.tomorrow_commitments);

  function updateCommitment(i: number, val: string) {
    setCommitments((prev) => prev.map((c, idx) => idx === i ? val : c));
  }

  function handleLockIn() {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const locked: Commitment[] = commitments.map((text) => ({
      id: crypto.randomUUID(),
      text,
      due_date: tomorrow,
    }));
    void today;
    onLockIn(locked);
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4 space-y-6 pb-16">
      <div className="flex items-center gap-4">
        <div className={`text-7xl font-black border-4 rounded-full w-32 h-32 flex items-center justify-center shrink-0 ${scoreColor(coachResponse.score)} ${scoreBg(coachResponse.score)}`}>
          {coachResponse.score}
        </div>
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Your score</p>
          <p className="text-sm font-medium">
            {coachResponse.score >= 70 ? 'Solid reps.' : coachResponse.score >= 40 ? 'Half a workout.' : 'You barely showed up.'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground font-normal">Yesterday&apos;s review</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="italic text-sm leading-relaxed">{coachResponse.yesterday_review}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Verdict</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm leading-relaxed font-medium whitespace-pre-line">
            {coachResponse.verdict}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tomorrow&apos;s commitments</CardTitle>
          <p className="text-xs text-muted-foreground">Edit any commitment before locking in.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {commitments.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-muted-foreground font-bold shrink-0">{i + 1}.</span>
              <Input
                value={c}
                onChange={(e) => updateCommitment(i, e.target.value)}
                className="text-sm"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button onClick={handleLockIn} className="w-full h-12 text-base font-semibold">
        Lock it in
      </Button>
    </div>
  );
}
