// Accounts and sessions. Server-only: import from `prerender = false` routes.
import type { AstroGlobal } from 'astro';
import { env } from 'cloudflare:workers';
import { neon } from '@neondatabase/serverless';
import type { Profile } from './profile';

export const ACCOUNT_TYPES = [
  { value: 'importer', label: 'Importer' },
  { value: 'distributor', label: 'Distributor' },
  { value: 'wholesaler', label: 'Wholesaler' },
  { value: 'retailer', label: 'Pharmacy / retailer' },
  { value: 'dropshipper', label: 'Dropshipper' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'diagnostics', label: 'Diagnostics lab' },
  { value: 'research', label: 'University / research lab' },
  { value: 'manufacturer', label: 'Manufacturer (QC lab)' },
  { value: 'government', label: 'Government / tender buyer' },
  { value: 'ngo', label: 'NGO' },
  { value: 'other', label: 'Other business' },
] as const;

export type Role = 'admin' | (typeof ACCOUNT_TYPES)[number]['value'];
export type Status = 'pending' | 'active' | 'suspended';

export interface User extends Profile {
  id: number;
  email: string;
  password_hash: string;
  role: Role;
  status: Status;
  session_version: number;
  created_at: Date;
}

// Neon over HTTP: one request per query, no connection to keep open in a Worker.
export const db = () => neon(env.DATABASE_URL);

export const roleLabel = (role: Role) => ACCOUNT_TYPES.find((t) => t.value === role)?.label ?? 'Administrator';

export const field = (form: FormData, name: string, max = 200) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
};

// Not trimmed: spaces are part of a password.
export const passwordField = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

export async function tooManyAttempts(ip: string) {
  return !(await env.LOGIN_LIMIT.limit({ key: ip })).success;
}

export async function startSession(Astro: AstroGlobal, user: Pick<User, 'id' | 'session_version'>) {
  await Astro.session!.regenerate();
  Astro.session!.set('auth', { id: user.id, version: user.session_version });
}

// Read from the database on every request, so suspending an account takes effect at once.
export async function currentUser(Astro: Pick<AstroGlobal, 'session'> & { response: { headers: Headers } }): Promise<User | null> {
  Astro.response.headers.set('Cache-Control', 'no-store');
  const auth = await Astro.session?.get('auth');
  if (!auth) return null;
  const [user] = (await db()`SELECT * FROM users WHERE id = ${auth.id}`) as User[];
  return user && user.session_version === auth.version && user.status !== 'suspended' ? user : null;

}

export const homeFor = (user: Pick<User, 'role'>) => (user.role === 'admin' ? '/admin/' : '/dashboard/');
