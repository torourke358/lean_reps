'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Business, BusinessPhase } from '@/lib/types';
import { PRODUCT_NAME } from '@/lib/branding';

interface Props {
  onSubmit: (business: Business) => void;
}

const PHASES: { value: BusinessPhase; label: string }[] = [
  { value: 'homies', label: 'Homies — friends & family' },
  { value: 'referrals', label: 'Referrals — asking for intros' },
  { value: 'ftp', label: 'FTP — free training project' },
  { value: 'paid', label: 'Paid — scaling a paid offer' },
];

export function OnboardingView({ onSubmit }: Props) {
  const [name, setName] = useState('');
  const [target_customer, setTargetCustomer] = useState('');
  const [offer, setOffer] = useState('');
  const [current_phase, setPhase] = useState<BusinessPhase>('homies');
  const [customer_count, setCustomerCount] = useState(0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !target_customer.trim() || !offer.trim()) return;
    onSubmit({ name: name.trim(), target_customer: target_customer.trim(), offer: offer.trim(), current_phase, customer_count });
  }

  return (
    <div className="max-w-xl mx-auto mt-10 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-2">{PRODUCT_NAME}</h1>
        <p className="text-lg font-semibold">You don&apos;t have a lead problem. You have a rep problem.</p>
        <p className="text-sm text-muted-foreground mt-2">
          A 5-minute daily check-in with an AI coach trained on Alex Hormozi&apos;s lead-gen methods from <em>$100M Leads</em>. Built to help solo operators land their first 5 customers.
        </p>
        <p className="text-xs text-muted-foreground mt-1">No sign-up. Free. Your data stays in your browser.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tell the coach about your business</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name">Business name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Apex Coaching" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="target">Target customer (one sentence)</Label>
              <Input id="target" value={target_customer} onChange={(e) => setTargetCustomer(e.target.value)} placeholder="e.g. Gym owners doing under $30k/month" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer">Your offer (one sentence)</Label>
              <Textarea id="offer" value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. I help gym owners add 10 members per month using a proven referral system" required rows={2} />
            </div>

            <div className="space-y-2">
              <Label>Current acquisition phase</Label>
              <RadioGroup value={current_phase} onValueChange={(v) => setPhase(v as BusinessPhase)} className="space-y-2">
                {PHASES.map((p) => (
                  <div key={p.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={p.value} id={`phase-${p.value}`} />
                    <Label htmlFor={`phase-${p.value}`} className="font-normal cursor-pointer">{p.label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="count">Current customer count</Label>
              <Input
                id="count"
                type="number"
                min={0}
                value={customer_count}
                onChange={(e) => setCustomerCount(Number(e.target.value))}
              />
              {customer_count < 5 && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400">Under 5 customers — the First 5 Customers playbook will be active.</p>
              )}
            </div>

            <Button type="submit" className="w-full">Start my reps</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
