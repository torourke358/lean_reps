import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { COACH_SYSTEM_PROMPT } from '@/lib/coach-prompt';

export const runtime = 'nodejs';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(3, '24 h'),
  prefix: 'leadreps',
});

const NumbersSchema = z.object({
  warm_outreach_count: z.number(),
  cold_outreach_count: z.number(),
  content_minutes: z.number(),
  content_pieces_posted: z.number(),
  comments_made: z.number(),
  lukewarm_reaches: z.number(),
  ad_spend_dollars: z.number(),
  leads_generated: z.number(),
  conversations_booked: z.number(),
});

const CommitmentCompletedSchema = z.object({
  text: z.string(),
  completed: z.boolean(),
});

const HistoryItemSchema = z.object({
  id: z.string(),
  date: z.string(),
  numbers: NumbersSchema,
  user_notes: z.string(),
  blockers: z.string(),
  coach_response: z.object({
    yesterday_review: z.string(),
    score: z.number(),
    verdict: z.string(),
    tomorrow_commitments: z.array(z.string()),
  }),
  commitments_completed: z.array(CommitmentCompletedSchema),
});

const RequestSchema = z.object({
  business: z.object({
    name: z.string(),
    target_customer: z.string(),
    offer: z.string(),
    current_phase: z.enum(['homies', 'referrals', 'ftp', 'paid']),
    customer_count: z.number(),
  }),
  history: z.array(HistoryItemSchema),
  pending_commitments_completed: z.array(CommitmentCompletedSchema),
  todays_numbers: NumbersSchema,
  user_notes: z.string(),
  blockers: z.string(),
});

const client = new Anthropic();

async function callClaude(userMessage: string): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    system: COACH_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });
  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}

function buildUserMessage(data: z.infer<typeof RequestSchema>): string {
  return `BUSINESS CONTEXT:
Name: ${data.business.name}
Target Customer: ${data.business.target_customer}
Offer: ${data.business.offer}
Current Phase: ${data.business.current_phase}
Customer Count: ${data.business.customer_count}

YESTERDAY'S COMMITMENTS (completed status):
${data.pending_commitments_completed.length === 0 ? 'None (first check-in)' : data.pending_commitments_completed.map((c) => `- [${c.completed ? 'DONE' : 'NOT DONE'}] ${c.text}`).join('\n')}

TODAY'S NUMBERS:
- Warm outreach: ${data.todays_numbers.warm_outreach_count}
- Cold outreach: ${data.todays_numbers.cold_outreach_count}
- Content minutes: ${data.todays_numbers.content_minutes}
- Content pieces posted: ${data.todays_numbers.content_pieces_posted}
- Comments made: ${data.todays_numbers.comments_made}
- Lukewarm reaches: ${data.todays_numbers.lukewarm_reaches}
- Ad spend ($): ${data.todays_numbers.ad_spend_dollars}
- Leads generated: ${data.todays_numbers.leads_generated}
- Conversations booked: ${data.todays_numbers.conversations_booked}

BLOCKERS: ${data.blockers || 'None'}

OTHER NOTES: ${data.user_notes || 'None'}

LAST 7 CHECK-INS (context):
${data.history.length === 0 ? 'None — this is their first check-in.' : JSON.stringify(data.history, null, 2)}`;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anonymous';
  const { success, reset } = await ratelimit.limit(ip);
  if (!success) {
    return Response.json({ error: 'rate_limit', retry_after: reset }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'validation_failed', issues: parsed.error.issues }, { status: 400 });
  }

  const userMessage = buildUserMessage(parsed.data);

  let raw = await callClaude(userMessage);

  let coachResponse: unknown;
  try {
    coachResponse = JSON.parse(raw);
  } catch {
    // Retry once with explicit JSON instruction
    const retryMessage = `${userMessage}\n\nYour last response wasn't valid JSON. Return only valid JSON, nothing else.`;
    raw = await callClaude(retryMessage);
    try {
      coachResponse = JSON.parse(raw);
    } catch {
      return Response.json({ error: 'parse_failed', raw }, { status: 200 });
    }
  }

  return Response.json(coachResponse);
}
