import { NextResponse } from 'next/server';

/**
 * Contact form handler.
 * Validates the message, then forwards it to a Google Sheet via an Apps Script web app
 * (see scripts/contact-sheet.gs and CONTACT_FORM_SETUP.md). The Sheet stores every message
 * and emails you a notification.
 *
 * Environment variables (set on Vercel):
 *   CONTACT_SHEET_URL     the Apps Script "Web app" URL (ends in /exec)
 *   CONTACT_SHEET_SECRET  long random text, identical to SECRET in the script
 */

const LIMITS = { name: 120, email: 200, subject: 200, message: 5000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;

  // Honeypot: a hidden field real visitors never see. Bots fill it — pretend success and drop it.
  if (typeof fields?.website === 'string' && fields.website.trim() !== '') {
    return NextResponse.json({ success: true });
  }

  const clean = {} as Record<keyof typeof LIMITS, string>;
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const value = typeof fields?.[key] === 'string' ? (fields[key] as string).trim() : '';
    if (!value) return NextResponse.json({ error: 'Please fill in every field.' }, { status: 400 });
    if (value.length > LIMITS[key]) {
      return NextResponse.json({ error: `The ${key} field is too long.` }, { status: 400 });
    }
    clean[key] = value;
  }
  if (!EMAIL_RE.test(clean.email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const url = process.env.CONTACT_SHEET_URL;
  const secret = process.env.CONTACT_SHEET_SECRET;

  if (!url || !secret) {
    // In development, simulate a successful send so the UI can be exercised.
    if (process.env.NODE_ENV !== 'production') {
      console.log('--- MOCK CONTACT SUBMISSION (dev only; set CONTACT_SHEET_URL to send for real) ---', clean);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return NextResponse.json({ success: true, mock: true });
    }
    // In production, never pretend a message was delivered when it wasn't —
    // the form shows the direct email address instead.
    console.error('Contact form: CONTACT_SHEET_URL / CONTACT_SHEET_SECRET are not set.');
    return NextResponse.json({ error: 'The contact form is temporarily unavailable.' }, { status: 503 });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      // text/plain keeps Apps Script happy; the body is still JSON
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...clean, secret, page: req.headers.get('referer') ?? '' }),
      redirect: 'follow', // Apps Script answers via a redirect to googleusercontent.com
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    let result: { ok?: boolean; error?: string } = {};
    try {
      result = JSON.parse(text);
    } catch {
      /* non-JSON means the deployment URL or access setting is wrong */
    }
    if (!res.ok || !result.ok) {
      console.error('Contact form: sheet rejected the message', res.status, result.error ?? text.slice(0, 200));
      return NextResponse.json({ error: 'Your message could not be sent.' }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Contact form: could not reach the sheet', err);
    return NextResponse.json({ error: 'Your message could not be sent.' }, { status: 502 });
  }
}
