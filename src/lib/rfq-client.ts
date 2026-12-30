// Shared browser-side submit for every enquiry form (RFQ, bulk modal, partnership, general,
// multi-product inquiry list, direct-order cart).
//
// Enquiries go only to POST /api/rfq, which stores them. There is no other delivery channel.
//
// Idempotency: one key (the reference number) is created per submission attempt and reused on
// every retry of that attempt, so a network retry cannot create a second enquiry.

import { checkFileBasics } from './rfq-files';

export type EnquiryKind = 'buyer' | 'partnership' | 'general';
export type SubmitResult = { ok: true; reference: string } | { ok: false; error: string };

const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'landing_page', 'referrer', 'first_seen'];

function newReference(): string {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `PX-${ymd}-${rand}`;
}

function setIfEmpty(fd: FormData, key: string, value: string) {
  if (value && !fd.get(key)) fd.set(key, value);
}

export function decorate(fd: FormData, kind: EnquiryKind, reference: string) {
  let attr: Record<string, string> = {};
  try {
    attr = JSON.parse(sessionStorage.getItem('px-attr') || '{}');
  } catch {
    /* sessionStorage unavailable: attribution is simply omitted */
  }
  for (const k of ATTR_KEYS) setIfEmpty(fd, k, attr[k] ?? '');
  fd.set('enquiry_type', kind);
  fd.set('enquiry_date', new Date().toISOString());
  fd.set('page', location.pathname + location.search);
  fd.set('reference', reference);
  fd.set('idempotency_key', reference);
}

type ServerReply = { ok?: boolean; reference?: string; error?: string; code?: string };

async function postToServer(fd: FormData): Promise<{ status: number; body: ServerReply } | null> {
  try {
    const res = await fetch('/api/rfq', { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(25000) });
    return { status: res.status, body: (await res.json().catch(() => ({}))) as ServerReply };
  } catch {
    return null; // network error or timeout
  }
}

/**
 * @param extra fields to set on top of the form (used by pages whose field names differ)
 */
export async function submitEnquiry(form: HTMLFormElement, kind: EnquiryKind, extra: Record<string, string> = {}): Promise<SubmitResult> {
  const fd = new FormData(form);
  for (const [k, v] of Object.entries(extra)) fd.set(k, v);

  // Attachment: drop an empty file input, validate a chosen one.
  const file = fd.get('attachment');
  const hasFile = file instanceof File && file.size > 0 && file.name !== '';
  if (!hasFile) fd.delete('attachment');
  else {
    const problem = checkFileBasics((file as File).name, (file as File).size);
    if (problem) return { ok: false, error: problem };
  }

  // One key per attempt; kept on the form until the enquiry is accepted.
  const reference = form.dataset.idemKey || (form.dataset.idemKey = newReference());
  decorate(fd, kind, reference);

  // Own server endpoint, retried once with the SAME key if the network dropped the reply.
  let reply = await postToServer(fd);
  if (!reply) reply = await postToServer(fd);

  if (reply) {
    const { status, body } = reply;
    if (status >= 200 && status < 300 && body.ok) {
      delete form.dataset.idemKey;
      return { ok: true, reference: body.reference || reference };
    }
    if (status === 429) return { ok: false, error: 'Too many submissions from your connection. Please try again in a few minutes.' };
    if (status === 413) return { ok: false, error: body.error || 'The attached file is too large (maximum 4 MB).' };
    if (status >= 400 && status < 500) return { ok: false, error: body.error || 'Please check the form and try again.' };
  }

  return { ok: false, error: 'We could not send your enquiry right now.' };
}

// Fire once per form when the visitor starts filling it in. This is NOT a lead.
export function trackRfqStart(form: HTMLFormElement, kind: EnquiryKind) {
  let fired = false;
  const go = () => {
    if (fired) return;
    fired = true;
    (window as unknown as { pxTrack?: (n: string, p?: object) => void }).pxTrack?.('rfq_start', { enquiry_type: kind, page: location.pathname });
  };
  form.addEventListener('focusin', go, { once: true });
  form.addEventListener('input', go, { once: true });
}

// A completed enquiry, called only after submitEnquiry returned ok. transaction_id lets
// GA4 deduplicate if the event ever fires twice. general enquiries are not lead conversions.
export function trackRfqSubmit(kind: EnquiryKind, reference: string, extra: Record<string, string> = {}) {
  const w = window as unknown as { pxTrack?: (n: string, p?: object) => void; __pxSent?: Set<string> };
  w.__pxSent ??= new Set();
  if (w.__pxSent.has(reference)) return; // never fire twice for the same reference
  w.__pxSent.add(reference);
  const event = kind === 'partnership' ? 'supplier_enquiry_submit' : kind === 'general' ? 'general_enquiry_submit' : 'rfq_submit';
  w.pxTrack?.(event, { enquiry_type: kind, transaction_id: reference, ...extra });
}
