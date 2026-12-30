import type { APIRoute } from 'astro';
import { currentUser, db } from '../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  // currentUser needs only the session and response headers.
  const headers = new Headers();
  const admin = await currentUser({ session: context.session, response: { headers } });
  if (admin?.role !== 'admin') return new Response('Forbidden', { status: 403 });

  const [file] = (await db()`SELECT attachment_name, encode(attachment, 'base64') AS content FROM leads
    WHERE reference = ${context.url.searchParams.get('ref')} AND attachment IS NOT NULL`) as { attachment_name: string; content: string }[];
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(file.content, 'base64'), {
    headers: {
      'Content-Type': 'application/octet-stream',
      // safeFilename() at upload time leaves no quotes or control characters.
      'Content-Disposition': `attachment; filename="${file.attachment_name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
};
