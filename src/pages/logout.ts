import type { APIRoute } from 'astro';

import { SIGNED_IN_COOKIE } from '../lib/signed-in';

export const prerender = false;

export const POST: APIRoute = ({ session, cookies, redirect }) => {
  session?.destroy();
  cookies.delete(SIGNED_IN_COOKIE, { path: '/' });
  return redirect('/login/', 303);
};
