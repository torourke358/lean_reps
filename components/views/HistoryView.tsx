'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CheckIn } from '@/lib/types';

interface Props {
  history: CheckIn[];
  businessName: string;
}

function scoreColor(score: number): string {
  if (score >= 70) return 'text-green-500';
  if (score >= 40) return 'text-yellow-500';
  return 'text-red-500';
}

export function HistoryView({ history, businessName }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const sorted = [...history].reverse();

  if (sorted.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-12 px-4 text-center text-muted-foreground">
        No check-ins yet. Complete your first check-in to see history here.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4 pb-16">
      <h2 className="text-2xl font-bold mb-6">Check-in History</h2>
      <div className="space-y-2">
        {sorted.map((c) => (
          <div key={c.id}>
            <button
              className="w-full text-left"
              onClick={() => setExpanded(expanded === c.id ? null : c.id)}
            >
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="py-3 px-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className={`text-2xl font-black ${scoreColor(c.coach_response.score)}`}>{c.coach_response.score}</span>
                    <div>
                      <p className="text-sm font-medium">{c.date}</p>
                      <p className="text-xs text-muted-foreground">{businessName}</p>
                    </div>
                  </div>
                  <span className="text-muted-foreground text-xs">{expanded === c.id ? '▲' : '▼'}</span>
                </CardContent>
              </Card>
            </button>

            {expanded === c.id && (
              <Card className="mt-1 border-t-0 rounded-t-none">
                <CardContent className="p-4 space-y-4 text-sm">
                  <div>
                    <p className="font-semibold mb-1">Numbers</p>
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <span>Warm: {c.numbers.warm_outreach_count}</span>
                      <span>Cold: {c.numbers.cold_outreach_count}</span>
                      <span>Content min: {c.numbers.content_minutes}</span>
                      <span>Pieces: {c.numbers.content_pieces_posted}</span>
                      <span>Comments: {c.numbers.comments_made}</span>
                      <span>Lukewarm: {c.numbers.lukewarm_reaches}</span>
                      <span>Ad $: {c.numbers.ad_spend_dollars}</span>
                      <span>Leads: {c.numbers.leads_generated}</span>
                      <span>Booked: {c.numbers.conversations_booked}</span>
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Verdict</p>
                    <p className="text-muted-foreground whitespace-pre-line">{c.coach_response.verdict}</p>
                  </div>
                  {c.coach_response.tomorrow_commitments.length > 0 && (
                    <div>
                      <p className="font-semibold mb-1">Commitments made</p>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        {c.coach_response.tomorrow_commitments.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
