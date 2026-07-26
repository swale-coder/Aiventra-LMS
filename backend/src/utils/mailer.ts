import nodemailer from "nodemailer";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transporter;
}

/**
 * Sends an email if SMTP_* env vars are configured; otherwise logs it to the console.
 * This means auth flows (verification, password reset) work out-of-the-box in dev/demo
 * environments without requiring an email provider to be set up first.
 */
export async function sendMail(to: string, subject: string, html: string) {
  const t = getTransporter();
  const from = process.env.MAIL_FROM || `"${process.env.PLATFORM_NAME || "IWAY LMS"}" <no-reply@iway-lms.local>`;

  if (!t) {
    console.log(`\n[IWAY LMS] (dev mode — no SMTP configured) Email to ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html.replace(/<[^>]+>/g, " ").trim());
    console.log("");
    return;
  }

  await t.sendMail({ from, to, subject, html });
}

export function verificationEmail(name: string, link: string) {
  return `<p>Hi ${name},</p><p>Welcome to IWAY LMS! Please verify your email address to activate your account:</p><p><a href="${link}">${link}</a></p><p>This link expires in 24 hours.</p>`;
}

export function resetPasswordEmail(name: string, link: string) {
  return `<p>Hi ${name},</p><p>We received a request to reset your IWAY LMS password. Click below to choose a new one:</p><p><a href="${link}">${link}</a></p><p>If you didn't request this, you can safely ignore this email. This link expires in 1 hour.</p>`;
}
