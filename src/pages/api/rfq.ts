import type { APIRoute } from 'astro';
import { ALLOWED_EXTENSIONS, MAX_ATTACHMENT_BYTES, extensionOf, safeFilename, verifyContent, type AllowedExt } from '../../lib/rfq-files';
import { currentUser, db } from '../../lib/auth';
import { notifyStaff } from '../../lib/notify';

export const prerender = false;

// Server-side intake for buyer RFQs, manufacturer partnerships and general enquiries.
// Leads are stored in Neon (read at /admin/leads/) and sent nowhere else. Staff get a notice
// email with no customer details in it.
//   - Validates and sanitises every field on the server; honeypot hits get a silent fake success.
//   - Idempotent: the browser sends one key per submission; a retry returns the same reference
//     without creating a second record.
//   - Optional attachment (PDF/XLSX/XLS/CSV, max 4 MB) is verified by content and stored with the lead.
const env = (k: string): string => ((process.env[k] ?? (import.meta.env as Record<string, string | undefined>)[k] ?? '') as string).trim();

const MAX_FIELD = 6000; // long multi-product lists and messages
const RATE_LIMIT = Number(process.env.RFQ_RATE_LIMIT) || 8; // env override is for tests
const RATE_WINDOW_MS = 10 * 60 * 1000;
// In-memory: per serverless instance, so it only blunts casual abuse. A hard limit needs a Vercel
// Firewall rate-limit rule and/or Turnstile (see docs/HOSTING_CONFIGURATION.md).
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t > RATE_WINDOW_MS)) hits.delete(k);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

const clean = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, MAX_FIELD) : '');
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const KEY_RE = /^PX-\d{6}-[0-9A-F]{8}$/;
function reference() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `PX-${ymd}-${rand}`;
}

async function verifyTurnstile(token: string, ip: string) {
  const secret = env('TURNSTILE_SECRET');
  if (!secret) return true;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(8000) }).catch(() => null);
  const r = (await res?.json().catch(() => ({ success: false }))) as { success?: boolean } | undefined;
  return r?.success === true;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const PHONE_RE = /^[+0-9()\s-]{7,20}$/;

export const GET: APIRoute = () => json({ error: 'Method not allowed' }, 405);

export const POST: APIRoute = async ({ request, clientAddress, session }) => {
  const ip = clientAddress ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) return json({ error: 'Too many requests' }, 429);

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_ATTACHMENT_BYTES + 256 * 1024) return json({ error: 'The submission is too large. Attachments can be up to 4 MB.', code: 'too_large' }, 413);

  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: 'Invalid form data' }, 400);

  // Honeypot: look successful to a bot, deliver nothing.
  if (clean(form.get('companyWebsite'))) return json({ ok: true, reference: reference() });

  if (!(await verifyTurnstile(clean(form.get('cf-turnstile-response')), ip))) return json({ error: 'Verification failed' }, 400);

  const kind = (['buyer', 'partnership', 'general'] as const).find((k) => k === clean(form.get('enquiry_type'))) ?? 'general';
  const lead = {
    kind,
    name: clean(form.get('fullName')),
    company: clean(form.get('companyName')) || clean(form.get('company')),
    email: clean(form.get('email')),
    phone: clean(form.get('phone')),
    country: clean(form.get('country')),
    buyerType: clean(form.get('buyerType')),
    partnershipType: clean(form.get('partnershipType')),
    product: clean(form.get('product')),
    quantity: clean(form.get('quantity')),
    dosageForm: clean(form.get('dosageForm')),
    strength: clean(form.get('strength')),
    packaging: clean(form.get('packaging')),
    targetMarket: clean(form.get('targetMarket')),
    deliveryDate: clean(form.get('deliveryDate')),
    targetPrice: clean(form.get('targetPrice')),
    currency: clean(form.get('currency')),
    incoterm: clean(form.get('incoterm')),
    destinationPort: clean(form.get('destinationPort')),
    listUrl: clean(form.get('attachmentUrl')),
    message: clean(form.get('message')),
    page: clean(form.get('page')),
    landingPage: clean(form.get('landing_page')),
    referrer: clean(form.get('referrer')),
    utmSource: clean(form.get('utm_source')),
    utmMedium: clean(form.get('utm_medium')),
    utmCampaign: clean(form.get('utm_campaign')),
    utmTerm: clean(form.get('utm_term')),
    utmContent: clean(form.get('utm_content')),
    gclid: clean(form.get('gclid')),
    enquiryDate: clean(form.get('enquiry_date')) || new Date().toISOString(),
  };

  // Required fields depend on the enquiry type. The main RFQ page sends rfq_mode=full.
  const full = clean(form.get('rfq_mode')) === 'full';
  const required: (keyof typeof lead)[] =
    kind === 'buyer'
      ? full ? ['name', 'company', 'email', 'country', 'buyerType', 'product', 'quantity'] : ['name', 'email', 'country', 'product', 'quantity']
      : kind === 'partnership'
        ? ['name', 'company', 'email', 'country', 'partnershipType', 'message']
        : ['name', 'email', 'message'];
  const missing = required.filter((k) => !lead[k]);
  if (missing.length) return json({ error: `Please fill in: ${missing.join(', ')}` }, 400);
  if (!EMAIL_RE.test(lead.email)) return json({ error: 'Please enter a valid email address.' }, 400);
  if (lead.phone && !PHONE_RE.test(lead.phone)) return json({ error: 'Please enter a valid phone number (digits, +, spaces, dashes).' }, 400);
  if (lead.listUrl && !/^https:\/\/[^\s]+$/i.test(lead.listUrl)) return json({ error: 'The file link must start with https://' }, 400);

  // ---- Optional attachment -------------------------------------------------------------
  let attachment: { filename: string; content: string } | null = null;
  const file = form.get('attachment');
  if (file instanceof File && file.size > 0) {
    const ext = extensionOf(file.name);
    if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) return json({ error: 'Attachments must be PDF, XLSX, XLS or CSV files.', code: 'bad_attachment' }, 400);
    if (file.size > MAX_ATTACHMENT_BYTES) return json({ error: 'The attached file is too large (maximum 4 MB).', code: 'too_large' }, 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const problem = verifyContent(ext as AllowedExt, file.type, bytes);
    if (problem) return json({ error: problem, code: 'bad_attachment' }, 400);
    attachment = { filename: safeFilename(file.name, ext), content: Buffer.from(bytes).toString('base64') };
  }

  const supplied = clean(form.get('idempotency_key'));
  const id = KEY_RE.test(supplied) ? supplied : reference();
  const { kind: _, ...data } = lead;
  // Signed-in senders see this enquiry on their dashboard.
  const user = await currentUser({ session, response: { headers: new Headers() } });
  const inserted = await db()`INSERT INTO leads (reference, kind, data, attachment_name, attachment, user_id)
    VALUES (${id}, ${kind}, ${JSON.stringify(data)}, ${attachment?.filename ?? null}, decode(${attachment?.content ?? null}, 'base64'), ${user?.id ?? null})
    ON CONFLICT (reference) DO NOTHING RETURNING id`;
  if (inserted.length) notifyStaff('lead');
  return json({ ok: true, reference: id });
};
