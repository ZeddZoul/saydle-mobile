import { env, isProduction, isTest } from "../config/env.js";
import { logger } from "../lib/logger.js";
import { buildEmail } from "./emailTemplate.js";

/**
 * Outbound email.
 *
 * Provider-agnostic on purpose: set RESEND_API_KEY and mail goes out; leave it
 * unset and messages are logged instead, so the whole reset flow is testable
 * without an account anywhere. Swapping Resend for another provider is one fetch
 * call in `deliver`.
 *
 * Sending is best-effort from the caller's point of view — a mail outage must
 * not turn into a 500 on a reset request, and must never leak whether an
 * address exists.
 */
async function deliver({ to, subject, text, html }) {
  if (!env.RESEND_API_KEY) {
    // The one place a reset code is legible. Fine locally, and impossible in
    // production because a missing key there is a boot-time failure.
    logger.warn({ to, subject, text }, "email not configured — logging instead");
    return { delivered: false, reason: "not_configured" };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    // Both parts, always. text/plain is what screen readers and spam
    // filters read, and an HTML-only message scores worse for lacking it.
    body: JSON.stringify({ from: env.MAIL_FROM, to, subject, text, ...(html ? { html } : {}) }),
  });

  if (!response.ok) {
    throw new Error(`Mail provider returned ${response.status}`);
  }

  return { delivered: true };
}

export async function sendMail(message) {
  // Tests never hit the network; asserting on the call is the point.
  if (isTest) return { delivered: false, reason: "test" };

  try {
    return await deliver(message);
  } catch (err) {
    logger.error({ err, to: message.to }, "email delivery failed");
    return { delivered: false, reason: "error" };
  }
}

const greet = (firstName) => (firstName ? `Hi ${firstName},` : "Hi,");

export function sendPasswordResetCode({ to, firstName, code }) {
  return sendMail({
    to,
    subject: "Your Saydle reset code",
    ...buildEmail({
      preheader: "Your code expires in 15 minutes.",
      greeting: greet(firstName),
      code,
      codeCaption: "Password reset code",
      paragraphs: [
        "It expires in 15 minutes and can only be used once.",
        "If you didn't ask to reset your password, ignore this email. Nothing has changed.",
      ],
    }),
  });
}

export function sendEmailVerificationCode({ to, firstName, code }) {
  return sendMail({
    to,
    subject: "Confirm your email for Saydle",
    ...buildEmail({
      preheader: "Your confirmation code is good for 24 hours.",
      greeting: greet(firstName),
      code,
      codeCaption: "Confirmation code",
      paragraphs: [
        "It's good for 24 hours. Confirming your email is what lets us help you back in if you ever forget your password.",
        "If you didn't create a Saydle account, you can ignore this email.",
      ],
    }),
  });
}

/** To us, not to a reader. Carries the line and never who reported it. */
export function sendLineReport({ id, text, source }) {
  return sendMail({
    to: env.SUPPORT_EMAIL,
    subject: "A Saydle line was reported",
    ...buildEmail({
      preheader: "A reader flagged an affirmation.",
      greeting: "Hi,",
      paragraphs: ["A reader reported this line:", text, `Source: ${source}. Line id: ${id}.`],
    }),
  });
}

/** Exposed so production can refuse to boot without a mailer configured. */
export const mailerConfigured = () => Boolean(env.RESEND_API_KEY) || !isProduction;
