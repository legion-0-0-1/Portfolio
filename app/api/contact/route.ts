import { NextResponse } from 'next/server';
// import { Resend } from 'resend'; // Uncomment when you add your API key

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

  if (!process.env.RESEND_API_KEY) {
    // In development, simulate a successful send so the UI can be exercised.
    if (process.env.NODE_ENV !== 'production') {
      console.log('--- MOCK EMAIL (dev only) ---', clean);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return NextResponse.json({ success: true, mock: true });
    }
    // In production, never pretend a message was delivered when it wasn't —
    // the form shows the direct email address instead.
    return NextResponse.json({ error: 'The contact form is temporarily unavailable.' }, { status: 503 });
  }

  // REAL MODE: `npm i resend`, uncomment this block and set RESEND_API_KEY.
  // Escape user input before putting it in HTML (or send it as `text` instead).
  /*
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: 'Portfolio Contact <onboarding@resend.dev>',
    to: ['legion.webdev@gmail.com'],
    replyTo: clean.email,
    subject: `New Contact: ${clean.subject}`,
    text: `Name: ${clean.name}\nEmail: ${clean.email}\n\n${clean.message}`,
  });
  if (error) return NextResponse.json({ error: 'Failed to send.' }, { status: 502 });
  return NextResponse.json({ success: true });
  */

  return NextResponse.json({ error: 'The contact form is not configured yet.' }, { status: 501 });
}
