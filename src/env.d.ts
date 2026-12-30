declare namespace App {
  interface SessionData {
    auth: { id: number; version: number };
  }
}

// The bindings in wrangler.jsonc that the app reads.
declare module 'cloudflare:workers' {
  export const env: {
    DATABASE_URL: string;
    LOGIN_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  };
}
