"use client";

import { useState, type FormEvent } from "react";

const inbox = "dara@apolloinsight.io";

const fieldClass =
  "mt-2 block w-full rounded-md border border-black/25 bg-white px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-offset-2";

export default function GuestSuggestion() {
  const [submissionType, setSubmissionType] = useState<"self" | "nomination">("self");
  const isSelf = submissionType === "self";
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const body = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") body.append(name, value);
    }

    setSending(true);
    setError("");
    setSent(false);
    const fallbackError = "Your suggestion couldn’t be sent. Please try again.";

    try {
      const response = await fetch(form.action, { method: "POST", body });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        form.reset();
        setSubmissionType("self");
        setSent(true);
      } else {
        setError(typeof result.error === "string" ? result.error : fallbackError);
      }
    } catch {
      setError(fallbackError);
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="suggest-a-founder" aria-labelledby="guest-suggestion-heading" className="scroll-mt-24 border-t border-black/10">
      <div className="mx-auto max-w-4xl px-6 py-14 md:px-10 md:py-20">
        <h2 id="guest-suggestion-heading" className="font-serif text-4xl leading-none tracking-[-0.04em] md:text-5xl">
          Tell us what you’re building.
        </h2>
        <p className="mt-5 max-w-xl text-base leading-7 text-black/65">
          Put yourself forward for an Apollo Insight interview, or recommend a founder you’d like us to speak to.
        </p>
        <div className="mt-6 max-w-xl">
          <form action="/api/guest-suggestions" method="post" onSubmit={submit} onChange={() => setSent(false)} className="mt-6 space-y-5">
            <fieldset disabled={sending} className="space-y-5">
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Who are you putting forward?</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input type="radio" name="submission_type" value="self" checked={isSelf} onChange={() => setSubmissionType("self")} />
                    Myself
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="radio" name="submission_type" value="nomination" checked={!isSelf} onChange={() => setSubmissionType("nomination")} />
                    Another founder
                  </label>
                </div>
              </fieldset>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  {isSelf ? "Your name" : "Founder name"}
                  <input name="founder" className={fieldClass} required maxLength={120} />
                </label>
                <label className="block text-sm font-medium">
                  Company name
                  <input name="company" className={fieldClass} required maxLength={120} />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Company website or founder profile
                <input name="website" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} className={fieldClass} required maxLength={500} />
              </label>
              <label className="block text-sm font-medium">
                {isSelf ? "What’s one decision, customer win or setback you’d talk us through?" : "What’s one decision, customer win or setback you’d like to hear about?"}
                <span className="mt-1 block font-normal text-black/60">A few lines is plenty. No deck needed.</span>
                <textarea name="topic" className={fieldClass} rows={4} required maxLength={2000} />
              </label>
              <label className="block text-sm font-medium">
                Your email {!isSelf && <span className="font-normal text-black/60">(optional)</span>}
                <input name="email" type="email" autoComplete="email" className={fieldClass} required={isSelf} maxLength={254} />
              </label>
              <div className="hidden" aria-hidden="true">
                <label>Company fax <input name="company_fax" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <button type="submit" className="rounded-full bg-[#151515] px-5 py-3 text-sm font-medium text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black disabled:opacity-60">
                {sending ? "Sending…" : isSelf ? "Put myself forward" : "Send nomination"}
              </button>
            </fieldset>
            {sent && <p role="status" className="text-sm">Thanks. If there’s a fit for Apollo, we’ll be in touch.</p>}
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          </form>
          <noscript><p className="mt-5">Email your suggestion to <a href={`mailto:${inbox}`}>{inbox}</a>.</p></noscript>
        </div>
      </div>
    </section>
  );
}
