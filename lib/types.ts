export type BusinessPhase = 'homies' | 'referrals' | 'ftp' | 'paid';

export type Business = {
  name: string;
  target_customer: string;
  offer: string;
  current_phase: BusinessPhase;
  customer_count: number;
};

export type CheckInNumbers = {
  warm_outreach_count: number;
  cold_outreach_count: number;
  content_minutes: number;
  content_pieces_posted: number;
  comments_made: number;
  lukewarm_reaches: number;
  ad_spend_dollars: number;
  leads_generated: number;
  conversations_booked: number;
};

export type CoachResponse = {
  yesterday_review: string;
  score: number;
  verdict: string;
  tomorrow_commitments: string[];
};

export type CheckIn = {
  id: string;
  date: string;
  numbers: CheckInNumbers;
  user_notes: string;
  blockers: string;
  coach_response: CoachResponse;
  commitments_completed: { text: string; completed: boolean }[];
};

export type Commitment = {
  id: string;
  text: string;
  due_date: string;
};

export type LeadRepsState = {
  business: Business | null;
  history: CheckIn[];
  pending_commitments: Commitment[];
};
