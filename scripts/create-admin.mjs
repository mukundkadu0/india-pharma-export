// Create an admin, or reset an existing admin's password.
//   node scripts/create-admin.mjs you@example.com
// Uses DATABASE_URL, falling back to .env.local. Uses ADMIN_PASSWORD if set,
// otherwise generates one and prints it once.
import { neon } from '@neondatabase/serverless';
import { PASSWORD_MAX, PASSWORD_MIN, hashPassword, randomPassword } from '../src/lib/password.js';

const email = process.argv[2]?.toLowerCase();
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
  console.error('Usage: node scripts/create-admin.mjs <email>');
  process.exit(1);
}
const password = process.env.ADMIN_PASSWORD || randomPassword();
if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
  console.error(`ADMIN_PASSWORD must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`);
  process.exit(1);
}

if (!process.env.DATABASE_URL) process.loadEnvFile('.env.local');
const sql = neon(process.env.DATABASE_URL);
await sql`INSERT INTO users (email, password_hash, role, status, name, organisation)
  VALUES (${email}, ${await hashPassword(password)}, 'admin', 'active', 'Administrator', 'PharmaXports')
  ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin', status = 'active', session_version = users.session_version + 1`;
console.log(`Admin ready: ${email}${process.env.ADMIN_PASSWORD ? '' : `\nPassword: ${password}`}`);
