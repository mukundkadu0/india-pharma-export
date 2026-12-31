import type { APIRoute } from 'astro';
import { currentUser, db } from '../../lib/auth';
import { toCsv } from '../../lib/csv';
import type { Lead } from '../../lib/leads';

export const prerender = false;

const COLUMNS = ['name', 'company', 'email', 'phone', 'country', 'buyerType', 'partnershipType', 'product', 'quantity', 'message'];

export const GET: APIRoute = async ({ session }) => {
  const headers = new Headers();
  const admin = await currentUser({ session, response: { headers } });
  if (admin?.role !== 'admin') return new Response('Forbidden', { status: 403 });

  const leads = (await db()`SELECT reference, kind, status, data, created_at FROM leads ORDER BY created_at DESC`) as Lead[];
  const csv = toCsv([
    ['reference', 'received', 'type', 'status', ...COLUMNS],
    ...leads.map((l) => [l.reference, new Date(l.created_at).toISOString(), l.kind, l.status, ...COLUMNS.map((key) => l.data[key] ?? '')]),
  ]);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="leads.csv"',
      'Cache-Control': 'no-store',
    },
  });
};
