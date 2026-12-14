"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import SignOutButton from "@/components/SignOutButton";

// First time only: link an authenticator app (Google Authenticator, Microsoft Authenticator…)
export default function MfaSetupForm() {
  const router = useRouter();
  const started = useRef(false); // stops it running twice in development
  const [factor, setFactor] = useState(null); // { id, qr, secret }
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const supabase = createClient();
      // Remove any half-finished set-up from before, then start a fresh one
      const { data: list } = await supabase.auth.mfa.listFactors();
      for (const f of (list?.all ?? []).filter((f) => f.factor_type === "totp" && f.status !== "verified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        issuer: "GTCOP",
        friendlyName: `GTCOP admin ${new Date().toISOString().slice(0, 16)}`,
      });
      if (error) return setError("Two-factor set-up could not start. Please refresh the page.");
      setFactor({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    })();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const clean = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(clean)) return setError("Enter the 6-digit code from your app.");
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: clean });
    if (error) {
      setBusy(false);
      return setError("That code didn't work. Check the time on your phone is correct, then try the newest code.");
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="container auth-page">
      <div className="card auth-card mfa-card">
        <p className="eyebrow">Admin security</p>
        <h1>Set up two-factor authentication</h1>
        <p>
          To protect the GTCOP website, admins confirm each sign-in with a 6-digit code from an app on their phone.
          You only need to set this up once.
        </p>

        <ol className="mfa-steps">
          <li>
            Install a free authenticator app on your phone, such as <strong>Google Authenticator</strong> or{" "}
            <strong>Microsoft Authenticator</strong>.
          </li>
          <li>In the app, tap <strong>+</strong> (add account) and <strong>scan this QR code</strong>:</li>
        </ol>

        {!factor && !error && <p className="muted">Preparing your QR code…</p>}
        {factor && (
          <>
            <div className="mfa-qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={factor.qr} alt="QR code to add GTCOP to your authenticator app" width="200" height="200" />
            </div>
            <button type="button" className="link-button mfa-keylink" onClick={() => setShowKey(!showKey)}>
              {showKey ? "Hide the key" : "Can't scan it? Type a key instead"}
            </button>
            {showKey && (
              <p className="mfa-key">
                Choose <strong>Enter a setup key</strong> in the app and type: <code>{factor.secret}</code>
              </p>
            )}
          </>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label htmlFor="code">3. Type the 6-digit code the app shows for GTCOP</label>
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
            disabled={!factor}
          />
          <button className="btn btn-primary mfa-submit" disabled={!factor || busy}>
            {busy ? "Checking…" : "Confirm and continue"}
          </button>
        </form>

        <div className="mfa-foot">
          <p className="muted small">Keep your phone safe: you'll need it every time you sign in to Admin.</p>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}