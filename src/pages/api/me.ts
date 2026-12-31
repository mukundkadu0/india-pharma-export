import type { APIRoute } from 'astro';
import { currentUser } from '../../lib/auth';

export const prerender = false;

// The signed-in buyer's own details, used to fill in the enquiry forms on static pages.
export const GET: APIRoute = async ({ session }) => {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const user = await currentUser({ session, response: { headers } });
  if (!user || user.role === 'admin') return new Response('null', { headers });
  const { name, organisation, email, phone, country, role } = user;
  return new Response(JSON.stringify({ name, organisation, email, phone, country, role }), { headers });
};
