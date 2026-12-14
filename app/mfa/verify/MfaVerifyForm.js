"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import SignOutButton from "@/components/SignOutButton";

// Every sign-in: enter the 6-digit code from the authenticator app
export default function MfaVerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const clean = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(clean)) return setError("Enter the 6-digit code from your app.");
    setBusy(true);

    const supabase = createClient();
    const { data: list } = await supabase.auth.mfa.listFactors();
    const factor = list?.totp?.[0]; // the app linked at set-up
    if (!factor) {
      router.replace("/mfa/setup");
      return;
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: clean });
    if (error) {
      setBusy(false);
      setCode("");
      return setError("That code didn't work. Codes change every 30 seconds, so try the newest one.");
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="container auth-page">
      <div className="card auth-card mfa-card">
        <p className="eyebrow">Admin security</p>
        <h1>Enter your code</h1>
        <p>Open your authenticator app and type the 6-digit code shown for <strong>GTCOP</strong>.</p>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label htmlFor="code">6-digit code</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mfa-code"
            placeholder="123456"
            autoFocus
          />
          <button className="btn btn-primary mfa-submit" disabled={busy}>
            {busy ? "Checking…" : "Continue"}
          </button>
        </form>

        <div className="mfa-foot">
          <p className="muted small">
            Lost your phone or changed apps? Ask another GTCOP admin or the Bex Labs team to reset your two-factor
            authentication.
          </p>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}