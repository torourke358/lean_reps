'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { PRODUCT_NAME } from '@/lib/branding';

interface Props {
  onReset: () => void;
}

export function Footer({ onReset }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  function handleReset() {
    onReset();
    setShowConfirm(false);
  }

  return (
    <>
      <footer className="border-t mt-12 py-4 px-4 text-xs text-muted-foreground">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <p>
            {PRODUCT_NAME} stores your check-ins in your browser only. Nothing is saved to a server. Limit 3 check-ins per device per day.{' '}
            {PRODUCT_NAME} is not affiliated with or endorsed by Alex Hormozi — it&apos;s an independent tool that teaches frameworks from his book <em>$100M Leads</em>.
          </p>
          <div className="flex gap-3 shrink-0">
            <button className="underline hover:text-foreground transition-colors" onClick={() => setShowAbout(true)}>About</button>
            <button className="underline text-red-500 hover:text-red-700 transition-colors" onClick={() => setShowConfirm(true)}>Reset everything</button>
          </div>
        </div>
      </footer>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset everything?</DialogTitle>
            <DialogDescription>
              This will permanently delete all your check-in history, business info, and commitments from this browser. There is no undo.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-2 justify-end">
            <Button variant="outline" onClick={() => setShowConfirm(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReset}>Yes, delete everything</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showAbout} onOpenChange={setShowAbout}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About {PRODUCT_NAME}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              {PRODUCT_NAME} is a free, no-login daily check-in tool for solo operators who want to be held accountable on their lead generation.
            </p>
            <p>
              The AI coach teaches lead-generation frameworks from Alex Hormozi&apos;s book <em>$100M Leads</em> — specifically the Core Four, the Rule of 300, and the First 5 Customers playbook. The coach is not Alex Hormozi and does not claim to be.
            </p>
            <p>
              <strong>Your data:</strong> All check-in history is stored in your browser&apos;s localStorage. Nothing is saved to any server. The only data sent to a server is your check-in form when you click &quot;Get my verdict&quot; — that data is used to generate the coach response and is not logged or stored.
            </p>
            <p>
              Clear your browser data and your history is gone. There is no account recovery.
            </p>
            <p className="text-xs">
              {PRODUCT_NAME} is not affiliated with, endorsed by, or sponsored by Alex Hormozi. $100M Leads is his work — we just built a tool that teaches it.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
