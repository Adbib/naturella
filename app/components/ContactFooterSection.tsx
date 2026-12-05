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
import type { TranslationContent } from "../i18n/translations";
import { Reveal } from "./MotionPrimitives";
import { NaturellaLogoMark } from "./NaturellaLogo";

interface ContactFooterSectionProps {
  t: TranslationContent;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  prefilledNote: { id: number; text: string } | null;
}

type FieldKey = "fullName" | "email" | "subject" | "message";

export function ContactFooterSection({
  t,
  selectedSubject,
  onSubjectChange,
  prefilledNote,
}: ContactFooterSectionProps) {
  const formId = useId();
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
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (prefilledNote?.text) {
      setSubmitted(false);
      setMessage(prefilledNote.text);
    }
  }, [prefilledNote]);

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

  const errors: Record<FieldKey, string | null> = {
    fullName: touched.fullName ? validateField("fullName", fullName) : null,
    email: touched.email ? validateField("email", email) : null,
    subject: touched.subject ? validateField("subject", selectedSubject) : null,
    message: touched.message ? validateField("message", message) : null,
  };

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

    const checks: { key: FieldKey; err: string | null; ref: React.RefObject<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null> }[] = [
      { key: "fullName", err: validateField("fullName", fullName), ref: fullNameRef },
      { key: "email", err: validateField("email", email), ref: emailRef },
      { key: "subject", err: validateField("subject", selectedSubject), ref: subjectRef },
      { key: "message", err: validateField("message", message), ref: messageRef },
    ];

    const firstInvalid = checks.find((c) => c.err !== null);
    if (firstInvalid) {
      firstInvalid.ref.current?.focus();
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 350);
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
    setSubmitted(false);
  };

  const contactT = t.contact;
  const footerT = t.footer;

  return (
    <footer id="contact" className="bg-forest text-ivory relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
      />

      {/* Contact Section */}
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left: Editorial Intro & Cooperative Coordinates */}
          <Reveal className="lg:col-span-5">
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-px w-7 bg-gold" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                {contactT.eyebrow}
              </span>
            </div>

            <h2
              className="font-serif font-medium leading-[1.12] text-ivory"
              style={{ fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3.25rem)" }}
            >
              {contactT.headline}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-sage">
              {contactT.subtitle}
            </p>

            {/* Cooperative Info Card */}
            <div className="mt-10 rounded-3xl border border-white/12 bg-forest-deep/55 p-7 space-y-6">
              <h3 className="font-serif text-xl font-medium text-gold">
                {contactT.infoTitle}
              </h3>

              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sage">
                    {contactT.locationLabel}
                  </p>
                  <p className="mt-0.5 text-sm text-ivory">
                    {contactT.locationValue}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sage">
                    {contactT.emailLabel}
                  </p>
                  <a
                    href={`mailto:${contactT.emailValue}`}
                    className="mt-0.5 inline-block text-sm text-ivory underline decoration-gold/50 underline-offset-4 transition-colors hover:text-gold"
                  >
                    {contactT.emailValue}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sage">
                    {contactT.hoursLabel}
                  </p>
                  <p className="mt-0.5 text-sm text-ivory">
                    {contactT.hoursValue}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: Accessible Contact Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="rounded-3xl border border-white/15 bg-forest-deep/65 p-6 shadow-xl sm:p-10">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-start gap-4 py-8"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-forest text-gold">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-3xl font-medium text-ivory">
                    {contactT.form.successTitle}
                  </h3>
                  <p className="max-w-lg text-base leading-relaxed text-sage">
                    {contactT.form.successMessage}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-2 inline-flex min-h-11 items-center rounded-full border border-gold/70 px-6 py-2.5 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-forest-deep cursor-pointer"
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
                  <p className="text-xs text-sage">
                    {contactT.form.requiredHint}
                  </p>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-name`}
                        className="text-sm font-medium text-ivory"
                      >
                        {contactT.form.fullName}{" "}
                        <span className="text-gold" aria-hidden="true">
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
                        className="min-h-12 w-full rounded-xl border border-white/20 bg-forest/70 px-4 py-2.5 text-base text-ivory placeholder:text-sage/60 transition-colors focus:border-gold"
                      />
                      {errors.fullName && (
                        <p
                          id={`${formId}-name-err`}
                          className="flex items-center gap-1.5 text-xs text-amber-200"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-email`}
                        className="text-sm font-medium text-ivory"
                      >
                        {contactT.form.email}{" "}
                        <span className="text-gold" aria-hidden="true">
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
                        className="min-h-12 w-full rounded-xl border border-white/20 bg-forest/70 px-4 py-2.5 text-base text-ivory placeholder:text-sage/60 transition-colors focus:border-gold"
                      />
                      {errors.email && (
                        <p
                          id={`${formId}-email-err`}
                          className="flex items-center gap-1.5 text-xs text-amber-200"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
                        className="text-sm font-medium text-ivory"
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
                        className="min-h-12 w-full rounded-xl border border-white/20 bg-forest/70 px-4 py-2.5 text-base text-ivory placeholder:text-sage/60 transition-colors focus:border-gold"
                      />
                    </div>

                    {/* Organization */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${formId}-org`}
                        className="text-sm font-medium text-ivory"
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
                        className="min-h-12 w-full rounded-xl border border-white/20 bg-forest/70 px-4 py-2.5 text-base text-ivory placeholder:text-sage/60 transition-colors focus:border-gold"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${formId}-subject`}
                      className="text-sm font-medium text-ivory"
                    >
                      {contactT.form.subject}{" "}
                      <span className="text-gold" aria-hidden="true">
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
                      className="min-h-12 w-full rounded-xl border border-white/20 bg-forest px-4 py-2.5 text-base text-ivory transition-colors focus:border-gold"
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
                        className="flex items-center gap-1.5 text-xs text-amber-200"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.subject}</span>
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${formId}-message`}
                      className="text-sm font-medium text-ivory"
                    >
                      {contactT.form.message}{" "}
                      <span className="text-gold" aria-hidden="true">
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
                      className="min-h-28 w-full resize-y rounded-xl border border-white/20 bg-forest/70 px-4 py-3 text-base text-ivory placeholder:text-sage/60 transition-colors focus:border-gold"
                    />
                    {errors.message && (
                      <p
                        id={`${formId}-message-err`}
                        className="flex items-center gap-1.5 text-xs text-amber-200"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-3 text-sm font-semibold tracking-wide text-forest-deep shadow-md transition-colors hover:bg-ivory hover:text-forest disabled:opacity-70 sm:w-auto cursor-pointer"
                    >
                      <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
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

      {/* Footer Directory */}
      <div className="border-t border-white/10 bg-forest-deep">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <NaturellaLogoMark variant="light" size={44} />
                <div>
                  <p className="font-serif text-2xl font-semibold tracking-wide text-ivory">
                    Naturella
                  </p>
                  <p lang="ar" className="text-sm font-medium text-gold">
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
                  href="#contact"
                  aria-label="Instagram — Naturella"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-forest text-ivory transition-colors hover:border-gold hover:text-gold"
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
                  href="#contact"
                  aria-label="LinkedIn — Naturella"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-forest text-ivory transition-colors hover:border-gold hover:text-gold"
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
                  href={`mailto:${contactT.emailValue}`}
                  aria-label={`Email — ${contactT.emailValue}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-forest text-ivory transition-colors hover:border-gold hover:text-gold"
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
                  <a href="#home" className="hover:text-ivory transition-colors">
                    {t.nav.home}
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-ivory transition-colors">
                    {t.nav.about}
                  </a>
                </li>
                <li>
                  <a href="#sustainability" className="hover:text-ivory transition-colors">
                    {t.nav.sustainability}
                  </a>
                </li>
                <li>
                  <a href="#partnerships" className="hover:text-ivory transition-colors">
                    {t.partnerships.eyebrow}
                  </a>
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
                      className="hover:text-ivory transition-colors"
                    >
                      {act.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Products & Contact */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {footerT.productsTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-sage">
                {t.products.items.slice(0, 5).map((prod) => (
                  <li key={prod.id}>
                    <a
                      href="#products"
                      className="hover:text-ivory transition-colors"
                    >
                      {prod.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-sage sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {footerT.copyright}
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <span className="font-medium text-gold/90">
                {footerT.bilingualSignature}
              </span>
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-ivory cursor-pointer"
              >
                {footerT.privacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-ivory cursor-pointer"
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
        className="naturella-dialog m-auto max-w-lg rounded-3xl border border-gold/40 bg-ivory p-7 text-forest shadow-2xl sm:p-8"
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige text-forest transition-colors hover:bg-beige cursor-pointer"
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
                className="min-h-10 rounded-full bg-forest px-6 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep cursor-pointer"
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
