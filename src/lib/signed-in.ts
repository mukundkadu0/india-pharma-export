// Browser side. The session cookie is HttpOnly, so the server also sets a plain `px_in=1` hint
// that tells static pages a visitor is signed in. It grants nothing.
export const SIGNED_IN_COOKIE = 'px_in';
export const isSignedIn = () => document.cookie.split('; ').includes(`${SIGNED_IN_COOKIE}=1`);

export interface Me {
  name: string;
  organisation: string;
  email: string;
  phone: string;
  country: string;
  role: string;
}

let me: Promise<Me | null> | undefined;

// Account type -> the "Buyer type" option on the quote forms.
const BUYER_TYPES: Record<string, string> = {
  importer: 'Importers',
  distributor: 'Distributors',
  wholesaler: 'Wholesalers',
  hospital: 'Hospitals & Diagnostic Labs',
  clinic: 'Hospitals & Diagnostic Labs',
  diagnostics: 'Hospitals & Diagnostic Labs',
  government: 'Government / Tender Buyers',
  ngo: 'NGOs',
  research: 'Universities & Research Labs',
  manufacturer: 'Manufacturers',
  retailer: 'Other',
  dropshipper: 'Other',
  other: 'Other',
};

/** Fills empty fields only, so it never overwrites what the visitor typed or a link pre-selected. */
export async function fillFromAccount(form: HTMLFormElement) {
  if (!isSignedIn()) return;
  me ??= fetch('/api/me')
    .then((res) => (res.ok ? (res.json() as Promise<Me | null>) : null))
    .catch(() => null);
  const user = await me;
  if (!user) return;
  const values: Record<string, string> = {
    fullName: user.name,
    contact: user.name,
    companyName: user.organisation,
    company: user.organisation,
    email: user.email,
    phone: user.phone,
    country: user.country,
    buyerType: BUYER_TYPES[user.role] ?? '',
  };
  for (const [name, value] of Object.entries(values)) {
    const input = form.elements.namedItem(name);
    if (!value || !(input instanceof HTMLInputElement || input instanceof HTMLSelectElement) || input.value) continue;
    // Skip a phone the form would reject, rather than block submission with a value the visitor did not type.
    if (input instanceof HTMLInputElement && input.pattern && !new RegExp(`^(?:${input.pattern})$`, 'v').test(value)) continue;
    input.value = value;
  }
}
