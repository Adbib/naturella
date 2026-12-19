import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Send,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Link, useFetcher } from "react-router";
import type { Language, TranslationContent } from "../i18n/translations";
import type { action } from "../routes/home";
import { Reveal } from "./MotionPrimitives";
import { NaturellaLogoMark } from "./NaturellaLogo";

interface ContactFooterSectionProps {
  lang: Language;
  t: TranslationContent;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  prefilledNote: { id: number; text: string } | null;
  diagnosisId?: string | null;
}

type FieldKey = "fullName" | "email" | "subject" | "message";

export function ContactFooterSection({
  lang,
  t,
  selectedSubject,
  onSubjectChange,
  prefilledNote,
  diagnosisId,
}: ContactFooterSectionProps) {
  const formId = useId();
  const fetcher = useFetcher<typeof action>();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    fullName: false,
    email: false,
    subject: false,
    message: false,
  });
  const [dismissedSuccess, setDismissedSuccess] = useState(false);

  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const isSubmitting = fetcher.state !== "idle";
  const submitted = Boolean(fetcher.data?.ok && !dismissedSuccess);

  useEffect(() => {
    if (prefilledNote?.text) {
      setDismissedSuccess(true);
      setMessage(prefilledNote.text);
    }
  }, [prefilledNote]);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setFullName("");
      setEmail("");
      setPhone("");
      setOrganization("");
      setMessage("");
      setTouched({
        fullName: false,
        email: false,
        subject: false,
        message: false,
      });
    }
  }, [fetcher.state, fetcher.data]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (legalModal && !dialog.open) {
      dialog.showModal();
    } else if (!legalModal && dialog.open) {
      dialog.close();
    }
  }, [legalModal]);

  const validateField = (key: FieldKey, value: string): string | null => {
    const trimmed = value.trim();
    if (key === "fullName") {
      return trimmed.length >= 2 ? null : t.contact.form.errors.fullName;
    }
    if (key === "email") {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)
        ? null
        : t.contact.form.errors.email;
    }
    if (key === "subject") {
      return trimmed.length > 0 ? null : t.contact.form.errors.subject;
    }
    if (key === "message") {
      return trimmed.length >= 10 ? null : t.contact.form.errors.message;
    }
    return null;
  };

  const serverFieldErrors =
    fetcher.data && !fetcher.data.ok ? fetcher.data.fieldErrors : null;

  const errors: Record<FieldKey, string | null> = {
    fullName: touched.fullName
      ? validateField("fullName", fullName)
      : serverFieldErrors?.fullName
        ? t.contact.form.errors.fullName
        : null,
    email: touched.email
      ? validateField("email", email)
      : serverFieldErrors?.email
        ? t.contact.form.errors.email
        : null,
    subject: touched.subject
      ? validateField("subject", selectedSubject)
      : serverFieldErrors?.subject
        ? t.contact.form.errors.subject
        : null,
    message: touched.message
      ? validateField("message", message)
      : serverFieldErrors?.message
        ? t.contact.form.errors.message
        : null,
  };

  const submitError =
    fetcher.data && !fetcher.data.ok && fetcher.data.error === "send_failed"
      ? t.contact.form.errors.submitFailed
      : null;

  const handleBlur = (key: FieldKey) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      subject: true,
      message: true,
    });

    const checks: {
      key: FieldKey;
      err: string | null;
      ref: React.RefObject<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null
      >;
    }[] = [
      {
        key: "fullName",
        err: validateField("fullName", fullName),
        ref: fullNameRef,
      },
      { key: "email", err: validateField("email", email), ref: emailRef },
      {
        key: "subject",
        err: validateField("subject", selectedSubject),
        ref: subjectRef,
      },
      {
        key: "message",
        err: validateField("message", message),
        ref: messageRef,
      },
    ];

    const firstInvalid = checks.find((c) => c.err !== null);
    if (firstInvalid) {
      firstInvalid.ref.current?.focus();
      return;
    }

    setDismissedSuccess(false);
    fetcher.submit(e.currentTarget, { method: "post" });
  };

  const handleReset = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setOrganization("");
    setMessage("");
    setTouched({
      fullName: false,
      email: false,
      subject: false,
      message: false,
    });
    setDismissedSuccess(true);
  };

  const contactT = t.contact;
  const footerT = t.footer;
  const selectedSubjectLabel =
    contactT.form.subjects.find((option) => option.value === selectedSubject)
      ?.label ?? selectedSubject;

  return (
    <footer id="contact" className="relative bg-forest-deep text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent"
      />

      {/* Editorial Correspondence Desk */}
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
        <div className="grid items-start gap-14 lg:grid-cols-12">
          {/* Left: Cooperative Coordinates Ledger */}
          <Reveal className="lg:col-span-5">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span>08</span>
              <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
              <span>{contactT.eyebrow}</span>
            </div>

            <h2
              className="font-serif font-medium leading-[1.08] text-ivory"
              style={{ fontSize: "clamp(2.05rem, 1.45rem + 2.1vw, 3.4rem)" }}
            >
              {contactT.headline}
            </h2>

            <p className="mt-5 text-base leading-relaxed text-sage">
              {contactT.subtitle}
            </p>

            {/* Hairline Coordinates Ledger */}
            <div className="mt-10 border-t border-white/15">
              <p className="py-4 font-serif text-lg italic text-gold">
                {contactT.infoTitle}
              </p>

              <dl className="divide-y divide-white/15 border-t border-b border-white/15">
                <div className="flex items-start gap-4 py-4">
                  <MapPin
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sage">
                      {contactT.locationLabel}
                    </dt>
                    <dd className="mt-1 text-sm text-ivory">
                      {contactT.locationValue}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-4">
                  <Mail
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sage">
                      {contactT.emailLabel}
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${contactT.emailValue}`}
                        className="text-sm text-ivory underline decoration-gold/55 underline-offset-4 transition-colors hover:text-gold"
                      >
                        {contactT.emailValue}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-4">
                  <Clock
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-sage">
                      {contactT.hoursLabel}
                    </dt>
                    <dd className="mt-1 text-sm text-ivory">
                      {contactT.hoursValue}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </Reveal>

          {/* Right: Warm Tactile Ivory Stationery Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="naturella-paper rounded-2xl border border-gold/40 bg-ivory p-6 text-ink shadow-[0_28px_70px_-24px_rgba(0,0,0,0.55)] sm:p-10">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-start gap-4 py-8"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 bg-parchment text-forest">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-3xl font-medium text-forest">
                    {contactT.form.successTitle}
                  </h3>
                  <p className="max-w-lg text-base leading-relaxed text-earth">
                    {contactT.form.successMessage}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
                  >
                    {contactT.form.sendAnother}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  method="POST"
                  noValidate
                  aria-label={contactT.headline}
                  className="space-y-5"
                >
                  <input type="hidden" name="lang" value={lang} />
                  {diagnosisId && (
                    <input
                      type="hidden"
                      name="diagnosisId"
                      value={diagnosisId}
                    />
                  )}
                  <input
                    type="hidden"
                    name="subjectLabel"
                    value={selectedSubjectLabel}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige pb-4">
                    <span className="font-serif text-lg italic text-forest">
                      Naturella •{" "}
                      <span lang="ar" className="arabic-brand-mark text-lg font-semibold text-forest">
                        ناتوريلا
                      </span>
                    </span>
                    <p className="text-xs text-olive">
                      {contactT.form.requiredHint}
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-name`}
                        className="text-sm font-semibold text-forest"
                      >
                        {contactT.form.fullName}{" "}
                        <span className="text-clay" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={fullNameRef}
                        id={`${formId}-name`}
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder={contactT.form.fullNamePlaceholder}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        onBlur={() => handleBlur("fullName")}
                        aria-invalid={errors.fullName ? "true" : "false"}
                        aria-describedby={
                          errors.fullName ? `${formId}-name-err` : undefined
                        }
                        className="naturella-field-input min-h-12 w-full rounded-xl border border-beige bg-parchment/60 px-4 py-2.5 text-base text-ink placeholder:text-olive/70 transition-colors focus:border-forest"
                      />
                      {errors.fullName && (
                        <p
                          id={`${formId}-name-err`}
                          className="flex items-center gap-1.5 text-xs font-medium text-red-800"
                        >
                          <AlertCircle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-email`}
                        className="text-sm font-semibold text-forest"
                      >
                        {contactT.form.email}{" "}
                        <span className="text-clay" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={emailRef}
                        id={`${formId}-email`}
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder={contactT.form.emailPlaceholder}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => handleBlur("email")}
                        aria-invalid={errors.email ? "true" : "false"}
                        aria-describedby={
                          errors.email ? `${formId}-email-err` : undefined
                        }
                        className="naturella-field-input min-h-12 w-full rounded-xl border border-beige bg-parchment/60 px-4 py-2.5 text-base text-ink placeholder:text-olive/70 transition-colors focus:border-forest"
                      />
                      {errors.email && (
                        <p
                          id={`${formId}-email-err`}
                          className="flex items-center gap-1.5 text-xs font-medium text-red-800"
                        >
                          <AlertCircle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Phone */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-phone`}
                        className="text-sm font-semibold text-forest"
                      >
                        {contactT.form.phone}
                      </label>
                      <input
                        id={`${formId}-phone`}
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        enterKeyHint="next"
                        placeholder={contactT.form.phonePlaceholder}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="min-h-12 w-full rounded-xl border border-beige bg-parchment/60 px-4 py-2.5 text-base text-ink placeholder:text-olive/70 transition-colors focus:border-forest"
                      />
                    </div>

                    {/* Organization */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-org`}
                        className="text-sm font-semibold text-forest"
                      >
                        {contactT.form.organization}
                      </label>
                      <input
                        id={`${formId}-org`}
                        name="organization"
                        type="text"
                        autoComplete="organization"
                        enterKeyHint="next"
                        placeholder={contactT.form.organizationPlaceholder}
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className="min-h-12 w-full rounded-xl border border-beige bg-parchment/60 px-4 py-2.5 text-base text-ink placeholder:text-olive/70 transition-colors focus:border-forest"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${formId}-subject`}
                      className="text-sm font-semibold text-forest"
                    >
                      {contactT.form.subject}{" "}
                      <span className="text-clay" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <select
                      ref={subjectRef}
                      id={`${formId}-subject`}
                      name="subject"
                      required
                      value={selectedSubject}
                      onChange={(e) => onSubjectChange(e.target.value)}
                      onBlur={() => handleBlur("subject")}
                      aria-invalid={errors.subject ? "true" : "false"}
                      aria-describedby={
                        errors.subject ? `${formId}-subject-err` : undefined
                      }
                      className="naturella-field-input min-h-12 w-full rounded-xl border border-beige bg-parchment/60 px-4 py-2.5 text-base text-ink transition-colors focus:border-forest"
                    >
                      {contactT.form.subjects.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.subject && (
                      <p
                        id={`${formId}-subject-err`}
                        className="flex items-center gap-1.5 text-xs font-medium text-red-800"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.subject}</span>
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${formId}-message`}
                      className="text-sm font-semibold text-forest"
                    >
                      {contactT.form.message}{" "}
                      <span className="text-clay" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <textarea
                      ref={messageRef}
                      id={`${formId}-message`}
                      name="message"
                      rows={4}
                      required
                      placeholder={contactT.form.messagePlaceholder}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onBlur={() => handleBlur("message")}
                      aria-invalid={errors.message ? "true" : "false"}
                      aria-describedby={
                        errors.message ? `${formId}-message-err` : undefined
                      }
                      className="naturella-field-input min-h-28 w-full resize-y rounded-xl border border-beige bg-parchment/60 px-4 py-3 text-base text-ink placeholder:text-olive/70 transition-colors focus:border-forest"
                    />
                    {errors.message && (
                      <p
                        id={`${formId}-message-err`}
                        className="flex items-center gap-1.5 text-xs font-medium text-red-800"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-forest px-8 py-3 text-sm font-semibold tracking-wide text-ivory shadow-md transition-colors hover:bg-forest-deep disabled:opacity-70 sm:w-auto"
                    >
                      <Send
                        className="h-4 w-4 text-gold rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                      <span>
                        {isSubmitting
                          ? contactT.form.submitting
                          : contactT.form.submit}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Editorial Footer Directory & Monumental Signature */}
      <div className="border-t border-white/12 bg-forest-deep">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-12 sm:px-8 lg:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3.5">
                <NaturellaLogoMark variant="light" size={44} />
                <div>
                  <p className="font-serif text-2xl font-semibold tracking-wide text-ivory">
                    Naturella
                  </p>
                  <p lang="ar" className="arabic-brand-mark text-base font-semibold text-gold">
                    ناتوريلا
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-sage">
                {footerT.description}
              </p>

              {/* Social Links */}
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="https://www.instagram.com/naturella_info"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram — Naturella"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-cedar text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/company/naturellama/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn — Naturella"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-cedar text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/naturella.info/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook — Naturella"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-cedar text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a
                  href={`mailto:${contactT.emailValue}`}
                  aria-label={`Email — ${contactT.emailValue}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-cedar text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {footerT.navTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-sage">
                <li>
                  <a href="#home" className="transition-colors hover:text-ivory">
                    {t.nav.home}
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition-colors hover:text-ivory">
                    {t.nav.about}
                  </a>
                </li>
                <li>
                  <a
                    href="#sustainability"
                    className="transition-colors hover:text-ivory"
                  >
                    {t.nav.sustainability}
                  </a>
                </li>
                <li>
                  <a
                    href="#partnerships"
                    className="transition-colors hover:text-ivory"
                  >
                    {t.partnerships.eyebrow}
                  </a>
                </li>
                <li>
                  <Link
                    to="/diagnostic"
                    className="transition-colors hover:text-gold"
                  >
                    {t.nav.diagnostic}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/assistant"
                    className="transition-colors hover:text-gold"
                  >
                    {t.nav.assistant}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/weather"
                    className="transition-colors hover:text-gold"
                  >
                    {t.nav.weather}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/calendar"
                    className="transition-colors hover:text-gold"
                  >
                    {t.nav.calendar}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/farm"
                    className="transition-colors hover:text-gold"
                  >
                    {t.nav.farm}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Activities */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {footerT.activitiesTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-sage">
                {t.activities.items.slice(0, 5).map((act) => (
                  <li key={act.id}>
                    <a
                      href="#activities"
                      className="transition-colors hover:text-ivory"
                    >
                      {act.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Products */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {footerT.productsTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-sage">
                {t.products.items
                  .filter((prod) => !prod.hidden)
                  .slice(0, 5)
                  .map((prod) => (
                  <li key={prod.id}>
                    <a
                      href="#products"
                      className="transition-colors hover:text-ivory"
                    >
                      {prod.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Monumental Bilingual Editorial Signature */}
          <div
            aria-hidden="true"
            className="mt-16 overflow-hidden border-t border-white/10 pt-10 text-center"
          >
            <p
              className="font-serif font-light tracking-[0.06em] text-ivory/20 select-none"
              style={{ fontSize: "clamp(2.5rem, 1.5rem + 5vw, 6.25rem)" }}
            >
              Naturella <span className="text-gold/30">•</span>{" "}
              <span lang="ar" className="arabic-brand-mark font-semibold text-gold/30">
                ناتوريلا
              </span>
            </p>
          </div>

          {/* Bottom Legal Row */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-sage sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {footerT.copyright}
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <span className="inline-flex items-center gap-2 font-medium text-gold/95">
                <span className="font-serif text-sm">Naturella</span>
                <span aria-hidden="true">•</span>
                <span lang="ar" className="arabic-brand-mark text-sm font-semibold">
                  ناتوريلا
                </span>
              </span>
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="cursor-pointer underline decoration-white/25 underline-offset-4 transition-colors hover:text-ivory"
              >
                {footerT.privacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="cursor-pointer underline decoration-white/25 underline-offset-4 transition-colors hover:text-ivory"
              >
                {footerT.terms}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Native Accessible Legal <dialog> */}
      <dialog
        ref={dialogRef}
        onClose={() => setLegalModal(null)}
        aria-labelledby={`${formId}-legal-title`}
        className="naturella-dialog m-auto max-w-lg rounded-2xl border border-gold/45 bg-ivory p-7 text-ink shadow-2xl sm:p-8"
      >
        {legalModal && (
          <div>
            <div className="flex items-start justify-between gap-4 border-b border-beige pb-4">
              <h2
                id={`${formId}-legal-title`}
                className="font-serif text-2xl font-semibold text-forest"
              >
                {legalModal === "privacy"
                  ? footerT.legal.privacyTitle
                  : footerT.legal.termsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label={footerT.legal.close}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-beige text-forest transition-colors hover:bg-beige"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm leading-relaxed text-earth">
              {(legalModal === "privacy"
                ? footerT.legal.privacyBody
                : footerT.legal.termsBody
              ).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="min-h-10 cursor-pointer rounded-full bg-forest px-6 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
              >
                {footerT.legal.close}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
