"use client";

import { useActionState } from "react";
import { sendFeedback } from "@/lib/feedback-actions";

// The two feedback questions, shown on webinar, event and publication pages.
// "noun" is the word in the heading: "Did this webinar help you?"
export default function FeedbackBox({ itemId, noun = "resource" }) {
  const [state, formAction, pending] = useActionState(sendFeedback, null);

  if (state?.ok) {
    return (
      <div className="fb-done" role="status">
        ✓ <strong>Thank you!</strong> Your feedback has been sent.
      </div>
    );
  }

  return (
    <section className="fb-box" aria-labelledby="fb-title">
      <p className="eyebrow">Your feedback</p>
      <h2 id="fb-title">Did this {noun} help you?</h2>
      <p className="fb-intro">Two quick questions. Your answers help GTCOP show the difference this work makes.</p>

      <form action={formAction} noValidate>
        <input type="hidden" name="item_id" value={itemId} />
        {/* Spam trap: hidden from people and screen readers */}
        <div className="gt-trap" aria-hidden="true">
          <label htmlFor="fb-website">Leave this empty</label>
          <input id="fb-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {state?.error && <div className="alert alert-error" role="alert">{state.error}</div>}

        <label htmlFor="fb-learned">What did you learn?</label>
        <textarea id="fb-learned" name="learned" rows={3} maxLength={3000} />

        <label htmlFor="fb-helped">How has this helped you, or how will it?</label>
        <textarea
          id="fb-helped"
          name="helped"
          rows={3}
          maxLength={3000}
          placeholder="e.g. We will use it in our hotline plan"
        />

        <div className="fb-who">
          <label htmlFor="fb-who">
            Your name or organisation <span className="muted">(optional)</span>
          </label>
          <input id="fb-who" name="who" maxLength={200} autoComplete="organization" />
        </div>

        <button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Send feedback"}</button>
        <p className="muted small fb-note">Answers can be anonymous. GTCOP may quote them in reports without your name.</p>
      </form>
    </section>
  );
}