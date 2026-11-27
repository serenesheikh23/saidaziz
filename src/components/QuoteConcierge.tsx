"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { saveQuoteAction } from "@/app/custom-order/actions";
import {
  GROUP_SIZES,
  INVESTMENT_LEVELS,
  PROJECT_TYPES,
  QUOTE_STEP_COUNT,
  validateQuoteStep,
  type QuoteActionState,
  type QuoteDraft,
} from "@/lib/quote-schema";

const DRAFT_KEY = "aziz-quote-draft";

const INITIAL_STATE: QuoteActionState = { success: false };

const STEP_QUESTIONS = [
  "What are we capturing?",
  "When is it?",
  "Where will it take place?",
  "Roughly how many people?",
  "What do you want people to feel when they look at these photos?",
  "Which best describes your investment level?",
  "Where should I send your proposal?",
] as const;

const INPUT_CLASS =
  "h-12 w-full rounded-lg border border-[var(--hairline)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]";

const TEXTAREA_CLASS =
  "w-full resize-y rounded-lg border border-[var(--hairline)] bg-[var(--bg)] px-3.5 py-3 text-sm leading-6 text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]";

const LABEL_CLASS =
  "mb-2 block text-[10px] uppercase tracking-[0.24em] text-[var(--text-faint)]";

const OPTIONAL_LABEL = (
  <span className="normal-case tracking-normal text-[var(--text-muted)]">(optional)</span>
);

function createInitialValues(
  photoSlug?: string,
  photoTitle?: string
): QuoteDraft {
  return {
    projectType: "",
    eventDate: "",
    flexible: false,
    location: "",
    groupSize: "",
    feeling: "",
    investment: "",
    name: "",
    email: "",
    phone: "",
    notes: "",
    photoSlug: photoSlug ?? "",
    photoTitle: photoTitle ?? "",
  };
}

function isQuoteDraft(value: unknown): value is QuoteDraft {
  if (typeof value !== "object" || value === null) return false;

  const draft = value as Record<string, unknown>;
  const stringFields = [
    "projectType",
    "eventDate",
    "location",
    "groupSize",
    "feeling",
    "investment",
    "name",
    "email",
    "phone",
    "notes",
    "photoSlug",
    "photoTitle",
  ] as const;

  return (
    typeof draft.flexible === "boolean" &&
    stringFields.every((key) => typeof draft[key] === "string")
  );
}

function getLocalToday(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-2 text-xs leading-5 text-[var(--accent)]">
      {message}
    </p>
  );
}

function OptionCard({
  name,
  value,
  label,
  checked,
  onSelect,
  describedBy,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onSelect: (value: string) => void;
  describedBy?: string;
}) {
  return (
    <label className="relative block min-w-0 cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        aria-describedby={describedBy}
        className="peer sr-only"
      />
      <span
        className={`flex min-h-[52px] w-full items-center rounded-xl border px-4 py-3 text-sm leading-5 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg)] ${
          checked
            ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
            : "border-[var(--hairline)] bg-[var(--bg)] text-[var(--text-faint)] hover:border-[var(--text-faint)]"
        }`}
      >
        {label}
      </span>
    </label>
  );
}

export default function QuoteConcierge({
  initialPhotoSlug,
  initialPhotoTitle,
  responseTimeText,
}: {
  initialPhotoSlug?: string;
  initialPhotoTitle?: string;
  responseTimeText: string;
}) {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<QuoteDraft>(() =>
    createInitialValues(initialPhotoSlug, initialPhotoTitle)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [state, formAction, isPending] = useActionState(
    saveQuoteAction,
    INITIAL_STATE
  );

  const headingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef<HTMLInputElement>(null);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (startedAtRef.current) {
      startedAtRef.current.value = String(Date.now());
    }

    const timer = window.setTimeout(() => {
      try {
        const raw = window.sessionStorage.getItem(DRAFT_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isQuoteDraft(parsed)) {
            setValues((current) => ({
              ...current,
              ...parsed,
              photoSlug: initialPhotoSlug ?? "",
              photoTitle: initialPhotoTitle ?? "",
            }));
            setDraftLoaded(true);
          }
        }
      } catch {
        // Ignore storage failures.
      }
      setReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialPhotoSlug, initialPhotoTitle]);

  useEffect(() => {
    if (!ready) return;

    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage failures.
    }
  }, [ready, values]);

  useEffect(() => {
    if (!state.success) return;

    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage failures.
    }

    successHeadingRef.current?.focus();
  }, [state.success]);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }

    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (dateInputRef.current) {
      dateInputRef.current.min = getLocalToday();
    }
  }, []);

  function updateField<K extends keyof QuoteDraft>(
    key: K,
    value: QuoteDraft[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function setFlexible(checked: boolean) {
    setValues((current) => ({
      ...current,
      flexible: checked,
      eventDate: checked ? "" : current.eventDate,
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.eventDate;
      delete next.flexible;
      return next;
    });
  }

  function clearPhoto() {
    setValues((current) => ({
      ...current,
      photoSlug: "",
      photoTitle: "",
    }));

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("photo");
      window.history.replaceState(null, "", url);
    } catch {
      // Ignore history failures.
    }
  }

  function clearDraft() {
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage failures.
    }

    setValues(createInitialValues(initialPhotoSlug, initialPhotoTitle));
    setErrors({});
    setStep(1);
    setDraftLoaded(false);
  }

  function validateCurrent(): boolean {
    const nextErrors = validateQuoteStep(step, values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);

      const firstField = Object.keys(nextErrors)[0];
      if (firstField) {
        const element = document.querySelector<HTMLElement>(
          `[name="${firstField}"]`
        );
        element?.focus();
      }

      return false;
    }

    setErrors({});
    return true;
  }

  function goNext() {
    if (step >= QUOTE_STEP_COUNT) return;
    if (!validateCurrent()) return;
    setStep((current) => Math.min(current + 1, QUOTE_STEP_COUNT));
  }

  function goBack() {
    setErrors({});
    setStep((current) => Math.max(current - 1, 1));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (step < QUOTE_STEP_COUNT) {
      event.preventDefault();
      goNext();
      return;
    }

    if (!validateCurrent()) {
      event.preventDefault();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter") return;

    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.tagName === "TEXTAREA" || target.tagName === "BUTTON") return;
    if (step >= QUOTE_STEP_COUNT) return;

    event.preventDefault();
    goNext();
  }

  if (state.success) {
    return (
      <div className="quote-step rounded-xl border border-[var(--hairline)] bg-[var(--surface-2)] p-6 sm:p-10">
        <span
          aria-hidden="true"
          className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
            <path
              d="M4.5 10.5l3.5 3.5 7.5-8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[var(--accent)]">
          Request received
        </p>
        <h2
          ref={successHeadingRef}
          tabIndex={-1}
          className="mt-3 font-display text-4xl leading-tight tracking-tight text-[var(--text)] focus:outline-none sm:text-5xl"
        >
          Thank you, {state.firstName ?? "friend"}.
        </h2>
        <p className="mt-5 max-w-lg text-base leading-7 text-[var(--text)]/70">
          Said will personally review your request and reply within{" "}
          {responseTimeText}.
        </p>

        <div className="mt-8 border-t border-[var(--hairline)] pt-6">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
            What happens next
          </p>
          <ol className="mt-4 space-y-3">
            {["Reply", "Call", "Proposal", "Booking"].map((item, index) => (
              <li
                key={item}
                className="flex items-center gap-4 text-sm text-[var(--text)]"
              >
                <span className="text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  const progress = (step / QUOTE_STEP_COUNT) * 100;

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      aria-busy={isPending}
      className="relative rounded-xl border border-[var(--hairline)] bg-[var(--surface-2)] p-5 sm:p-7"
    >
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="quote-website">Website</label>
        <input
          id="quote-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <input
        type="hidden"
        name="flexible"
        value={values.flexible ? "true" : "false"}
      />
      <input type="hidden" name="photoSlug" value={values.photoSlug} />
      <input type="hidden" name="photoTitle" value={values.photoTitle} />
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="projectType"
          value={values.projectType}
        />
      )}
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="eventDate"
          value={values.eventDate}
        />
      )}
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="location"
          value={values.location}
        />
      )}
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="groupSize"
          value={values.groupSize}
        />
      )}
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="feeling"
          value={values.feeling}
        />
      )}
      {step === QUOTE_STEP_COUNT && (
        <input
          type="hidden"
          name="investment"
          value={values.investment}
        />
      )}
      <input
        ref={startedAtRef}
        type="hidden"
        name="startedAt"
        defaultValue=""
      />

      {draftLoaded ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--text-faint)]">
            Draft restored
          </p>
          <button
            type="button"
            onClick={clearDraft}
            className="rounded-sm text-[10px] uppercase tracking-[0.24em] text-[var(--text-muted)] underline-offset-4 transition-colors hover:text-[var(--text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
          >
            Clear draft
          </button>
        </div>
      ) : null}

      {values.photoTitle ? (
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1.5 text-xs text-[var(--text)]">
          <span>For: {values.photoTitle}</span>
          <button
            type="button"
            onClick={clearPhoto}
            className="rounded-sm text-[var(--text)]/60 underline-offset-2 transition-colors hover:text-[var(--text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
          >
            Clear
          </button>
        </div>
      ) : null}

      <div className="mb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
          Step {step} of {QUOTE_STEP_COUNT}
        </p>
        <div className="mt-3 h-px w-full overflow-hidden bg-white/10">
          <div
            className="h-px bg-[var(--accent)] transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Step {step} of {QUOTE_STEP_COUNT}. {STEP_QUESTIONS[step - 1] ?? ""}
      </p>

      <div key={step} className="quote-step">
        <h2
          id="quote-step-heading"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-3xl leading-tight tracking-tight text-[var(--text)] focus:outline-none sm:text-4xl"
        >
          {STEP_QUESTIONS[step - 1] ?? ""}
        </h2>

        <div className="mt-6">
          {step === 1 ? (
            <div>
              <div
                role="radiogroup"
                aria-labelledby="quote-step-heading"
                className="grid gap-3 sm:grid-cols-2"
              >
                {PROJECT_TYPES.map((option) => (
                  <OptionCard
                    key={option}
                    name="projectType"
                    value={option}
                    label={option}
                    checked={values.projectType === option}
                    onSelect={(value) => updateField("projectType", value)}
                    describedBy={
                      errors.projectType ? "quote-projectType-error" : undefined
                    }
                  />
                ))}
              </div>
              <FieldError
                id="quote-projectType-error"
                message={errors.projectType}
              />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="quote-eventDate" className={LABEL_CLASS}>
                  Date
                </label>
                <input
                  ref={dateInputRef}
                  id="quote-eventDate"
                  name="eventDate"
                  type="date"
                  value={values.eventDate}
                  onChange={(event) =>
                    updateField("eventDate", event.target.value)
                  }
                  disabled={values.flexible}
                  aria-invalid={Boolean(errors.eventDate)}
                  aria-describedby={
                    errors.eventDate ? "quote-eventDate-error" : undefined
                  }
                  className={`${INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-40`}
                />
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-[var(--hairline)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] transition-colors hover:border-[var(--text-faint)]">
                <input
                  type="checkbox"
                  checked={values.flexible}
                  onChange={(event) => setFlexible(event.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                Flexible on the date
              </label>

              <FieldError
                id="quote-eventDate-error"
                message={errors.eventDate}
              />
            </div>
          ) : null}

          {step === 3 ? (
            <div>
              <label htmlFor="quote-location" className={LABEL_CLASS}>
                Venue or city {OPTIONAL_LABEL}
              </label>
              <input
                id="quote-location"
                name="location"
                type="text"
                value={values.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
                placeholder="e.g. Dubai, Abu Dhabi, or venue name"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "quote-location-error" : undefined
                }
                className={INPUT_CLASS}
              />
              <FieldError id="quote-location-error" message={errors.location} />
            </div>
          ) : null}

          {step === 4 ? (
            <div>
              <div
                role="radiogroup"
                aria-labelledby="quote-step-heading"
                className="grid gap-3 sm:grid-cols-2"
              >
                {GROUP_SIZES.map((option) => (
                  <OptionCard
                    key={option}
                    name="groupSize"
                    value={option}
                    label={option}
                    checked={values.groupSize === option}
                    onSelect={(value) => updateField("groupSize", value)}
                    describedBy={
                      errors.groupSize ? "quote-groupSize-error" : undefined
                    }
                  />
                ))}
              </div>
              <FieldError id="quote-groupSize-error" message={errors.groupSize} />
            </div>
          ) : null}

          {step === 5 ? (
            <div>
              <label htmlFor="quote-feeling" className={LABEL_CLASS}>
                In your own words {OPTIONAL_LABEL}
              </label>
              <textarea
                id="quote-feeling"
                name="feeling"
                rows={5}
                value={values.feeling}
                onChange={(event) => updateField("feeling", event.target.value)}
                placeholder="Warm, proud, electric, quiet... tell me in your own words."
                aria-invalid={Boolean(errors.feeling)}
                aria-describedby={
                  errors.feeling ? "quote-feeling-error" : undefined
                }
                className={TEXTAREA_CLASS}
              />
              <FieldError id="quote-feeling-error" message={errors.feeling} />
            </div>
          ) : null}

          {step === 6 ? (
            <div>
              <label htmlFor="quote-investment" className={LABEL_CLASS}>
                Investment level
              </label>
              <select
                id="quote-investment"
                name="investment"
                value={values.investment}
                onChange={(event) =>
                  updateField("investment", event.target.value)
                }
                aria-invalid={Boolean(errors.investment)}
                aria-describedby={
                  errors.investment ? "quote-investment-error" : undefined
                }
                className={INPUT_CLASS}
              >
                <option value="" disabled>
                  Select an option
                </option>
                {INVESTMENT_LEVELS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <FieldError
                id="quote-investment-error"
                message={errors.investment}
              />
            </div>
          ) : null}

          {step === 7 ? (
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="quote-name" className={LABEL_CLASS}>
                    Name{" "}
                    <span aria-hidden="true" className="text-[var(--accent)]">
                      *
                    </span>
                  </label>
                  <input
                    id="quote-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    placeholder="Your name"
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "quote-name-error" : undefined
                    }
                    className={INPUT_CLASS}
                  />
                  <FieldError id="quote-name-error" message={errors.name} />
                </div>

                <div>
                  <label htmlFor="quote-email" className={LABEL_CLASS}>
                    Email{" "}
                    <span aria-hidden="true" className="text-[var(--accent)]">
                      *
                    </span>
                  </label>
                  <input
                    id="quote-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    placeholder="you@example.com"
                    aria-required="true"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "quote-email-error" : undefined
                    }
                    className={INPUT_CLASS}
                  />
                  <FieldError id="quote-email-error" message={errors.email} />
                </div>
              </div>

              <div>
                <label htmlFor="quote-phone" className={LABEL_CLASS}>
                  Phone {OPTIONAL_LABEL}
                </label>
                <input
                  id="quote-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  placeholder="Optional"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? "quote-phone-error" : undefined
                  }
                  className={INPUT_CLASS}
                />
                <FieldError id="quote-phone-error" message={errors.phone} />
              </div>

              <div>
                <label htmlFor="quote-notes" className={LABEL_CLASS}>
                  Anything else I should know? {OPTIONAL_LABEL}
                </label>
                <textarea
                  id="quote-notes"
                  name="notes"
                  rows={4}
                  value={values.notes}
                  onChange={(event) =>
                    updateField("notes", event.target.value)
                  }
                  placeholder="Anything that would help Said understand the story."
                  aria-invalid={Boolean(errors.notes)}
                  aria-describedby={
                    errors.notes ? "quote-notes-error" : undefined
                  }
                  className={TEXTAREA_CLASS}
                />
                <FieldError id="quote-notes-error" message={errors.notes} />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-sm leading-6 text-[var(--accent)]"
        >
          <p>{state.error}</p>
          <p className="mt-2 text-xs leading-5">
            or email{" "}
            <a
              href="mailto:aziz.perspectives@gmail.com"
              className="underline decoration-[var(--accent)]/50 underline-offset-4 transition-colors hover:text-white"
            >
              aziz.perspectives@gmail.com
            </a>{" "}
            directly.
          </p>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {step > 1 ? (
          <button
            type="button"
            onClick={goBack}
            disabled={isPending}
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/15 px-6 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text)] transition-colors hover:border-white/30 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            Back
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}

        {step < QUOTE_STEP_COUNT ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--text)] px-7 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition-colors hover:bg-white sm:w-auto"
          >
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--text)] px-7 text-xs font-medium uppercase tracking-[0.18em] text-[var(--bg)] transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {isPending
              ? "Sending…"
              : state.error
                ? "Try again"
                : "Send request"}
          </button>
        )}
      </div>
    </form>
  );
}
