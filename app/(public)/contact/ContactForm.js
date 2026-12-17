"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage } from "./actions";
import { AFRICAN_COUNTRIES } from "@/lib/africa";

// The choices in "I would like to join as"
export const JOIN_OPTIONS = [
  "Country or national institution",
  "Telehealth network or community",
  "Funder or partner",
  "Country contributor",
  "Individual practitioner",
];

// The tick boxes in "What are you interested in?"
const INTERESTS = [
  "Regulation and policy",
  "Country communities",
  "Hotlines and kiosks",
  "AI-enabled tools",
  "Gender and equity",
  "Working groups",
];

// One form component for both forms: kind = "contact" (Contact page) or "join" (Get involved page)
export default function ContactForm({ kind, defaultCountry = "", defaultJoinAs = "" }) {
  const [state, formAction, pending] = useActionState(sendMessage, null);
  const isJoin = kind === "join";
  const id = (name) => `${kind}-${name}`; // unique ids for each form

  // Speed check (spam filter): remember when the form appeared...
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // ...and send how many milliseconds it took to fill in. Bots send in under 3 seconds.
  const submit = (formData) => {
    formData.set("elapsed", String(Date.now() - startedAt.current));
    formAction(formData);
  };

  if (state?.ok) {
    return (
      <div className="card gt-form gt-form-done" role="status">
        <h3>{isJoin ? "Thank you for joining GTCOP" : "Thank you, your message has been sent"}</h3>
        <p>The secretariat will get back to you by email.</p>
      </div>
    );
  }

  return (
    <form action={submit} className="card gt-form" noValidate>
      <input type="hidden" name="kind" value={kind} />

      {/* Spam trap: hidden from people and screen readers */}
      <div className="gt-trap" aria-hidden="true">
        <label htmlFor={id("website")}>Leave this empty</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state?.error && <div className="alert alert-error" role="alert">{state.error}</div>}

      <div className="gt-form-row">
        <div>
          <label htmlFor={id("name")}>Full name *</label>
          <input id={id("name")} name="name" autoComplete="name" required />
        </div>
        <div>
          <label htmlFor={id("email")}>Email address *</label>
          <input id={id("email")} name="email" type="email" autoComplete="email" required />
        </div>
      </div>

      <div className="gt-form-row">
        <div>
          <label htmlFor={id("organisation")}>Organisation {isJoin ? "*" : "(optional)"}</label>
          <input id={id("organisation")} name="organisation" autoComplete="organization" />
        </div>
        <div>
          <label htmlFor={id("country")}>Country (optional)</label>
          <select id={id("country")} name="country" defaultValue={defaultCountry}>
            <option value="">Choose a country</option>
            {/* A country from a country page that isn't in the list (e.g. Zanzibar) */}
            {defaultCountry && !AFRICAN_COUNTRIES.some((c) => c.name === defaultCountry) && (
              <option value={defaultCountry}>{defaultCountry}</option>
            )}
            {AFRICAN_COUNTRIES.map((c) => <option key={c.iso} value={c.name}>{c.name}</option>)}
            <option value="Outside Africa">Outside Africa</option>
          </select>
        </div>
      </div>

      {isJoin ? (
        <>
          <div className="gt-form-row">
            <div>
              <label htmlFor={id("join_as")}>I would like to join as *</label>
              <select id={id("join_as")} name="join_as" defaultValue={defaultJoinAs}>
                <option value="">Choose one</option>
                {JOIN_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={id("role")}>Your role (optional)</label>
              <input id={id("role")} name="role" placeholder="e.g. Digital health lead, Ministry of Health" />
            </div>
          </div>

          <fieldset className="gi-checks">
            <legend>What are you interested in?</legend>
            {INTERESTS.map((t) => (
              <label key={t} className="gi-check">
                <input type="checkbox" name="interests" value={t} />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>

          <label htmlFor={id("message")}>Anything you&apos;d like us to know (optional)</label>
          <textarea id={id("message")} name="message" rows={3} />

          <label className="gi-check gi-updates">
            <input type="checkbox" name="updates" value="yes" />
            <span>Send me GTCOP updates: new resources, regulatory updates and community events</span>
          </label>
        </>
      ) : (
        <>
          <label htmlFor={id("subject")}>Subject (optional)</label>
          <input id={id("subject")} name="subject" placeholder="e.g. Sharing documents for our country" />

          <label htmlFor={id("message")}>Message *</label>
          <textarea id={id("message")} name="message" rows={6} required />
        </>
      )}

      <p className="muted small gt-form-note">
        We only use your details to reply to you{isJoin ? " and to follow up on your membership" : ""}.
      </p>
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Sending…" : isJoin ? "Join the community" : "Send message"}
      </button>
    </form>
  );
}