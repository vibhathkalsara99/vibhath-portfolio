import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { profile } from "@/data/profile";
import { contactSchema } from "@/lib/contactSchema";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

const ipBuckets = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(ip: string, now: number): { allowed: boolean; retryAfterSec: number } {
  // Periodic pruning to avoid unbounded memory growth
  if (ipBuckets.size > 500) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < WINDOW_MS);
      if (fresh.length === 0) ipBuckets.delete(key);
      else ipBuckets.set(key, fresh);
    }
  }

  const existing = (ipBuckets.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (existing.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    ipBuckets.set(ip, existing);
    return { allowed: false, retryAfterSec };
  }

  existing.push(now);
  ipBuckets.set(ip, existing);
  return { allowed: true, retryAfterSec: 0 };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silent honeypot trap: pretend success without sending email
  if (
    rawBody &&
    typeof rawBody === "object" &&
    "website" in rawBody &&
    typeof (rawBody as { website?: unknown }).website === "string" &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(ip, Date.now());
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many messages sent recently. Please try again in a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const { name, email, subject, message } = parsed.data;

  const cleanEnv = (value?: string) =>
    value?.trim().replace(/^["']|["']$/g, "").trim();

  const apiKey = cleanEnv(process.env.RESEND_API_KEY);
  const toEmail = cleanEnv(process.env.CONTACT_TO_EMAIL) || profile.email;
  const fromEmail =
    cleanEnv(process.env.CONTACT_FROM_EMAIL) ||
    `${profile.brand} Portfolio <onboarding@resend.dev>`;

  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        code: "EMAIL_NOT_CONFIGURED",
        error: `Direct email delivery isn't configured yet—please email ${profile.email} directly.`,
      },
      { status: 503 }
    );
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  const html = `
    <div style="font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px;">
      <p style="font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #c2410c; font-weight: 600; margin-bottom: 6px;">
        ${escapeHtml(profile.brand)} · New Portfolio Inquiry
      </p>
      <h2 style="margin: 0 0 16px; font-size: 20px; color: #0f172a;">${safeSubject}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 76px;">From</td>
          <td style="padding: 6px 0; font-weight: 600;">${safeName} &lt;${safeEmail}&gt;</td>
        </tr>
      </table>
      <div style="padding: 16px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 14px;">
        ${safeMessage}
      </div>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[${profile.brand}] ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html,
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "");
      console.error("[api/contact] Resend error:", res.status, errorBody);
      return NextResponse.json(
        {
          ok: false,
          error: `Could not deliver message right now. You can also email ${profile.email} directly.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: `Network error while sending message. Please email ${profile.email} directly.`,
      },
      { status: 502 }
    );
  }
}

