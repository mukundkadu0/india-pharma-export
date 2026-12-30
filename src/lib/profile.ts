// The account fields a user can set, shared by registration and profile editing.
import { COUNTRY_NAMES } from '../data/countries';
import { field } from './auth';

// Also the column names in the users table.
export const PROFILE_KEYS = [
  'name', 'organisation', 'phone', 'address', 'city', 'state', 'postal_code', 'country', 'tax_id',
  'shipping_address', 'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country',
] as const;

export type Profile = Record<(typeof PROFILE_KEYS)[number], string>;

export const profileFrom = (source: Partial<Profile>) =>
  Object.fromEntries(PROFILE_KEYS.map((key) => [key, source[key] ?? ''])) as Profile;

export const readProfile = (form: FormData) =>
  Object.fromEntries(PROFILE_KEYS.map((key) => [key, field(form, key)])) as Profile;

// `requireAddress` is false for admins, who have no delivery details.
export function profileError(p: Profile, requireAddress = true) {
  if (!p.name || !p.organisation) return 'Enter your name and organisation.';
  if (requireAddress && (!p.address || !p.city)) return 'Enter your address and city.';
  if ((requireAddress || p.country) && !COUNTRY_NAMES.includes(p.country)) return 'Choose your country.';
  const shipping = p.shipping_address || p.shipping_city || p.shipping_state || p.shipping_postal_code || p.shipping_country;
  if (shipping && (!p.shipping_address || !p.shipping_city || !COUNTRY_NAMES.includes(p.shipping_country)))
    return 'For a separate shipping address, enter the address, city and country.';
  return '';
}

export const formatAddress = (...parts: string[]) => parts.filter(Boolean).join(', ');
