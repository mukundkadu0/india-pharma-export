declare namespace App {
  interface SessionData {
    auth: { id: number; version: number };
  }
}

// The bindings in wrangler.jsonc that the app reads.
declare module 'cloudflare:workers' {
  export const env: {
    DATABASE_URL: string;
    // New-lead and new-account notices. Absent locally, where nothing is sent.
    SES_ACCESS_KEY_ID?: string;
    SES_SECRET_ACCESS_KEY?: string;
    FROM_EMAIL: string;
    SALES_EMAIL: string;
    LOGIN_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  };
  export function waitUntil(promise: Promise<unknown>): void;
}
