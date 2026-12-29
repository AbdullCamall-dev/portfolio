"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";

export function ContactSection({ index }: { index: string }) {
  const content = profile.contactSection;
  const whatsapp = profile.contacts.find((contact) => contact.id === "whatsapp");
  const email = profile.contacts.find((contact) => contact.id === "email");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [errors, setErrors] = useState({ name: "", message: "" });
  const fallbackRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (copyState === "failed") {
      fallbackRef.current?.focus();
      fallbackRef.current?.select();
    }
  }, [copyState]);

  async function copyEmail() {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email.value);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function openWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const nextErrors = {
      name: !name ? content.form.nameRequired : name.length > content.form.nameLimit ? content.form.nameTooLong : "",
      message: !message ? content.form.messageRequired : message.length > content.form.messageLimit ? content.form.messageTooLong : "",
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.message) {
      const field = form.elements.namedItem(nextErrors.name ? "name" : "message");
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    if (!whatsapp) return;
    const url = new URL(whatsapp.href);
    url.searchParams.set("text", `${content.form.nameLabel}: ${name}\n\n${content.form.messageLabel}:\n${message}`);
    window.location.assign(url.toString());
  }

  return (
    <Section id="contacto" heading={content.heading} index={index}>
      <div className="contact-layout">
        <div>
          <div className="contact-actions">
            {profile.contacts.map((contact) => (
              <Button key={contact.id} href={contact.href} data-build={contact.label} variant={contact.id === "whatsapp" ? "primary" : "secondary"}>
                {contact.label}
              </Button>
            ))}
            {email && (
              <Button variant="secondary" onClick={copyEmail} data-build={content.copyEmail}>
                {copyState === "copied" ? content.emailCopied : content.copyEmail}
              </Button>
            )}
          </div>
          <p className="contact-status" role="status">
            {copyState === "copied" ? content.copySuccess : copyState === "failed" ? content.copyFailure : ""}
          </p>
          {copyState === "failed" && email && (
            <div className="form-field">
              <label htmlFor="email-fallback">{content.emailFallback}</label>
              <input id="email-fallback" ref={fallbackRef} value={email.value} readOnly />
            </div>
          )}
        </div>
        {whatsapp && (
          <form className="contact-form" onSubmit={openWhatsApp} noValidate aria-describedby="contact-hint">
            <div className="form-field" data-build={content.form.nameLabel}>
              <label htmlFor="contact-name">{content.form.nameLabel}</label>
              <input id="contact-name" name="name" autoComplete="name" required maxLength={content.form.nameLimit}
                aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined}
                onChange={() => setErrors((current) => ({ ...current, name: "" }))} />
              {errors.name && <p className="field-error" id="name-error" role="alert">{errors.name}</p>}
            </div>
            <div className="form-field" data-build={content.form.messageLabel}>
              <label htmlFor="contact-message">{content.form.messageLabel}</label>
              <textarea id="contact-message" name="message" rows={6} required maxLength={content.form.messageLimit}
                aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined}
                onChange={() => setErrors((current) => ({ ...current, message: "" }))} />
              {errors.message && <p className="field-error" id="message-error" role="alert">{errors.message}</p>}
            </div>
            <p id="contact-hint" className="contact-hint" data-build={content.form.hint}>{content.form.hint}</p>
            <Button type="submit" data-build={content.form.submit}>{content.form.submit}</Button>
          </form>
        )}
      </div>
    </Section>
  );
}
