"use client";

import { useEffect, useRef, useState } from "react";
import { FiSend } from "react-icons/fi";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { isValidEmail, MAX_FIELD_LENGTH, MIN_MESSAGE_LENGTH } from "@/lib/validation";
import { focusRing } from "@/lib/ui";

const FIELDS = ["name", "email", "message"] as const;
type FieldName = (typeof FIELDS)[number];
type FormValues = Record<FieldName, string>;
/** Message key (under `contact.form`) of the rule a field breaks. */
type FieldErrors = Partial<Record<FieldName, string>>;
type Touched = Partial<Record<FieldName, boolean>>;
type SubmissionStatus = "idle" | "submitting" | "success" | "error";

const EMPTY_VALUES: FormValues = { name: "", email: "", message: "" };

/** Browser autofill hints. The message has none, so it gets no attribute. */
const AUTOCOMPLETE: Partial<Record<FieldName, string>> = { name: "name", email: "email" };

/**
 * One rule per field: the message key of the first check the value fails, or
 * null when it passes. The same rules run on blur, on change once a field has
 * been touched, and on submit, so there is a single definition of "valid". The
 * upper limits are not rules here because `maxLength` makes them impossible to
 * break, which is what keeps an overlong message from failing on the server.
 */
const RULES: Record<FieldName, (value: string) => string | null> = {
  name: (value) => (value.trim() ? null : "error.nameRequired"),
  email: (value) => {
    if (!value.trim()) return "error.emailRequired";
    if (!isValidEmail(value)) return "error.emailInvalid";
    return null;
  },
  message: (value) => {
    if (!value.trim()) return "error.messageRequired";
    if (value.length < MIN_MESSAGE_LENGTH) return "error.messageShort";
    return null;
  },
};

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of FIELDS) {
    const error = RULES[field](values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

/** The address the failure notice offers, so a failed send always has a way out. */
const emailLink = (chunks: React.ReactNode) => (
  <a
    href={`mailto:${siteConfig.links.email}`}
    className={`rounded-sm text-emerald-700 underline underline-offset-4 dark:text-emerald-400 ${focusRing}`}
  >
    {chunks}
  </a>
);

/**
 * Neither notice dismisses itself. They used to vanish after five seconds,
 * which hid the only explanation of a failure and left a screen reader with
 * nothing. Success stays until the visitor asks for a fresh form; a failure
 * keeps the form, with everything typed still in it.
 */
export function AnimatedContactForm() {
  const t = useTranslations("contact.form");

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [touched, setTouched] = useState<Touched>({});
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  // Honeypot: hidden from users, bots tend to fill it. Submitted as `company`.
  const [honeypot, setHoneypot] = useState("");
  const successHeading = useRef<HTMLHeadingElement>(null);

  // Errors are derived, not stored: a field shows its error once touched.
  const errors = validate(values);
  const submitting = status === "submitting";

  // The form unmounts on success, which would drop focus to <body>; move it to
  // the notice so keyboard and screen reader users land on the outcome.
  useEffect(() => {
    if (status === "success") successHeading.current?.focus();
  }, [status]);

  const setValue = (field: FieldName, value: string) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  const touch = (field: FieldName) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errors).length > 0) return;

    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company: honeypot }),
      });
      if (!response.ok) throw new Error("Failed to send message");

      setStatus("success");
      setValues(EMPTY_VALUES);
      setTouched({});
    } catch (err) {
      console.error("Form submission error:", err);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="animate-enter-fade">
        <h3
          ref={successHeading}
          tabIndex={-1}
          className="text-xl font-bold outline-none"
        >
          {t("success")}
        </h3>
        <p className="mt-2 text-zinc-600 dark:text-zinc-300">{t("successMessage")}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className={`mt-4 rounded-sm py-1 font-accent-mono text-sm text-emerald-700 underline decoration-emerald-600/40 underline-offset-4 hover:decoration-emerald-600 dark:text-emerald-400 dark:decoration-emerald-400/40 ${focusRing}`}
        >
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Honeypot: visually hidden, kept out of the tab order. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input
          type="text"
          id="company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-5">
        {FIELDS.map((field) => (
          <Field
            key={field}
            name={field}
            value={values[field]}
            error={touched[field] ? errors[field] : undefined}
            disabled={submitting}
            onChange={(value) => setValue(field, value)}
            onBlur={() => touch(field)}
          />
        ))}
      </div>

      {/* Inline, above the button that retries it, with the form still filled. */}
      {status === "error" ? (
        <div role="alert">
          <p className="font-semibold text-red-700 dark:text-red-400">{t("errorTitle")}</p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-300">
            {t.rich("errorMessage", { email: siteConfig.links.email, link: emailLink })}
          </p>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className={`w-full rounded-md bg-zinc-900 px-4 py-3 font-accent-mono font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white ${focusRing}`}
      >
        <span className="flex items-center justify-center gap-2">
          {submitting ? (
            <>
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent dark:border-zinc-900 dark:border-t-transparent"
                aria-hidden="true"
              />
              {t("sending")}
            </>
          ) : (
            <>
              <FiSend aria-hidden="true" />
              {t("submit")}
            </>
          )}
        </span>
      </button>
    </form>
  );
}

interface FieldProps {
  name: FieldName;
  value: string;
  /** Message key to show under the input; only set once the field is touched. */
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/*
 * Borders are zinc-500, the lightest zinc that clears the 3:1 non-text contrast
 * minimum on both backgrounds. There is no "valid" tone: a green border
 * congratulated a name, added a second green beside the emerald accent, and
 * said it by color alone. Untouched and valid look the same; only an error
 * changes the field, and its text says what is wrong.
 */
const INPUT_BASE =
  "w-full rounded-md border bg-transparent p-3 text-zinc-900 outline-none transition-colors duration-200 focus:ring-2 disabled:opacity-70 dark:text-zinc-100";

const INPUT_TONE = {
  invalid:
    "border-red-700 focus:border-red-700 focus:ring-red-700/30 dark:border-red-400 dark:focus:border-red-400 dark:focus:ring-red-400/30",
  normal: "border-zinc-500 focus:border-emerald-600 focus:ring-emerald-500/30",
} as const;

/** One labelled input (or textarea for the message) with its error line. */
function Field({ name, value, error, disabled, onChange, onBlur }: FieldProps) {
  const t = useTranslations("contact.form");
  const errorId = `${name}-error`;
  const className = `${INPUT_BASE} ${INPUT_TONE[error ? "invalid" : "normal"]}`;
  const shared = {
    id: name,
    name,
    value,
    disabled,
    maxLength: MAX_FIELD_LENGTH[name],
    autoComplete: AUTOCOMPLETE[name],
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
    onBlur,
  };

  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {t(name)}
      </label>
      {name === "message" ? (
        <textarea {...shared} className={`${className} min-h-[120px] resize-y`} />
      ) : (
        <input {...shared} type={name === "email" ? "email" : "text"} className={className} />
      )}
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-red-700 dark:text-red-400">
          {t(error, { min: MIN_MESSAGE_LENGTH })}
        </p>
      ) : null}
    </div>
  );
}
