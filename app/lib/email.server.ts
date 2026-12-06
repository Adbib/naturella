import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";

export class EmailConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailConfigError";
  }
}

export interface ContactEmailInput {
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
  subject: string;
  subjectLabel?: string;
  message: string;
  lang?: string;
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  to: string;
}

let envLoaded = false;

function ensureEnvLoaded(): void {
  if (envLoaded) return;
  envLoaded = true;

  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(envPath);
    } catch (error) {
      console.warn("Failed to load .env file:", error);
    }
  }
}

function getSmtpConfig(): SmtpConfig {
  ensureEnvLoaded();

  const host =
    process.env.SMTP_HOST?.trim() || "mailserver.businessidentity.llc";
  const rawPort = process.env.SMTP_PORT?.trim();
  const port = rawPort ? Number(rawPort) : 465;

  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new EmailConfigError(`Invalid SMTP_PORT value: "${rawPort}"`);
  }

  const rawSecure = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure =
    rawSecure !== undefined && rawSecure !== ""
      ? rawSecure === "true"
      : port === 465;

  const user = process.env.SMTP_USER?.trim() || "contact@naturella.info";
  const pass = process.env.SMTP_PASS?.trim() || "";
  const to = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || "";

  if (!pass) {
    throw new EmailConfigError("Missing SMTP_PASS environment variable.");
  }

  if (!to) {
    throw new EmailConfigError(
      "Missing CONTACT_RECIPIENT_EMAIL environment variable."
    );
  }

  return { host, port, secure, user, pass, to };
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContactEmail(
  input: ContactEmailInput
): Promise<void> {
  const config = getSmtpConfig();

  const safeFullName = stripHeaderBreaks(input.fullName);
  const safeEmail = stripHeaderBreaks(input.email);
  const safePhone = input.phone ? stripHeaderBreaks(input.phone) : "";
  const safeOrganization = input.organization
    ? stripHeaderBreaks(input.organization)
    : "";
  const safeSubject = stripHeaderBreaks(input.subjectLabel || input.subject);
  const safeLang = input.lang ? stripHeaderBreaks(input.lang) : "unknown";
  const cleanMessage = input.message.trim();

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const textLines = [
    "New contact form submission from Naturella website",
    "==================================================",
    `Name: ${safeFullName}`,
    `Email: ${safeEmail}`,
    safePhone ? `Phone: ${safePhone}` : null,
    safeOrganization ? `Organization: ${safeOrganization}` : null,
    `Subject: ${safeSubject} (${stripHeaderBreaks(input.subject)})`,
    `Language: ${safeLang}`,
    "",
    "Message:",
    cleanMessage,
  ].filter((line): line is string => line !== null);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; color: #1b2a1f; background: #faf7f0; border: 1px solid #d9cfba; border-radius: 12px; overflow: hidden;">
      <div style="background: #104027; color: #faf7f0; padding: 20px 24px;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 600;">Naturella • ناتوريلا</h1>
        <p style="margin: 6px 0 0; font-size: 13px; color: #d7c38a;">New Contact Form Inquiry</p>
      </div>
      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; font-weight: 600; width: 130px; color: #3d5242;">Name</td>
            <td style="padding: 8px 0;">${escapeHtml(safeFullName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: 600; color: #3d5242;">Email</td>
            <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(safeEmail)}" style="color: #104027;">${escapeHtml(safeEmail)}</a></td>
          </tr>
          ${
            safePhone
              ? `<tr>
            <td style="padding: 8px 0; font-weight: 600; color: #3d5242;">Phone</td>
            <td style="padding: 8px 0;">${escapeHtml(safePhone)}</td>
          </tr>`
              : ""
          }
          ${
            safeOrganization
              ? `<tr>
            <td style="padding: 8px 0; font-weight: 600; color: #3d5242;">Organization</td>
            <td style="padding: 8px 0;">${escapeHtml(safeOrganization)}</td>
          </tr>`
              : ""
          }
          <tr>
            <td style="padding: 8px 0; font-weight: 600; color: #3d5242;">Subject</td>
            <td style="padding: 8px 0;">${escapeHtml(safeSubject)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: 600; color: #3d5242;">Language</td>
            <td style="padding: 8px 0;">${escapeHtml(safeLang)}</td>
          </tr>
        </table>
        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #d9cfba;">
          <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #3d5242; text-transform: uppercase; letter-spacing: 0.06em;">Message</p>
          <div style="white-space: pre-wrap; line-height: 1.6; font-size: 15px; background: #ffffff; padding: 16px; border-radius: 8px; border: 1px solid #e6decb;">${escapeHtml(cleanMessage)}</div>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: {
      name: "Naturella Contact Form",
      address: config.user,
    },
    to: config.to,
    replyTo: {
      name: safeFullName,
      address: safeEmail,
    },
    subject: `[Naturella Contact] ${safeSubject} — ${safeFullName}`,
    text: textLines.join("\n"),
    html,
  });
}
