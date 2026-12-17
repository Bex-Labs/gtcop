import Link from "next/link";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata = { title: "Set a new password | GTCOP" };

// Email links that are expired or already used arrive here as /reset-password?error=expired
export default async function ResetPasswordPage({ searchParams }) {
  const { error } = await searchParams;
  const expired = error === "expired";

  return (
    <main className="container auth-page">
      <div className="card auth-card">
        <p className="eyebrow">Account help</p>
        <h1>{expired ? "This link has expired" : "Set a new password"}</h1>

        {expired ? (
          <>
            <div className="alert alert-error" role="alert">
              This link has expired or was already used. Links in GTCOP emails work once, for a limited time.
            </div>
            <p>
              Request a new link and open it straight away. If you asked for several, use the most recent email
              only.
            </p>
            <p style={{ marginTop: 20 }}>
              <Link href="/forgot-password" className="btn btn-primary btn-block">
                Request a new link
              </Link>
            </p>
            <p className="muted" style={{ marginTop: 12 }}>
              Were you invited as a contributor? Ask the GTCOP team to send a new invitation.
            </p>
          </>
        ) : (
          <ResetPasswordForm />
        )}
      </div>
    </main>
  );
}