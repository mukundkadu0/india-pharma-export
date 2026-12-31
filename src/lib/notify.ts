// Tells staff that something is waiting in the admin dashboard. Server-only.
// The email carries NO customer details: leads are stored in Neon and sent nowhere else.
import { env, waitUntil } from 'cloudflare:workers';
import { AwsClient } from 'aws4fetch';
import { site } from '../data/site';

// Must be the region where pharmaxports.com is verified in SES.
const REGION = 'eu-north-1';

const NOTICES = {
  lead: { subject: 'New enquiry on PharmaXports', path: '/admin/leads/?status=new' },
  account: { subject: 'New account waiting for approval', path: '/admin/accounts/?status=pending' },
};

async function send(kind: keyof typeof NOTICES) {
  const { SES_ACCESS_KEY_ID: accessKeyId, SES_SECRET_ACCESS_KEY: secretAccessKey } = env;
  if (!accessKeyId || !secretAccessKey) return; // e.g. local development
  const { subject, path } = NOTICES[kind];
  try {
    const res = await new AwsClient({ accessKeyId, secretAccessKey, region: REGION, service: 'ses', retries: 0 }).fetch(
      `https://email.${REGION}.amazonaws.com/v2/email/outbound-emails`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          FromEmailAddress: env.FROM_EMAIL,
          Destination: { ToAddresses: [env.SALES_EMAIL] },
          Content: { Simple: { Subject: { Data: subject }, Body: { Text: { Data: `${subject}. Open ${site.url}${path} to see it.` } } } },
        }),
      },
    );
    if (!res.ok) console.error('notify failed', res.status, (await res.text()).slice(0, 300));
  } catch (error) {
    console.error('notify failed', error);
  }
}

// Runs after the response, so a slow or failing mail service never affects the visitor.
export const notifyStaff = (kind: keyof typeof NOTICES) => waitUntil(send(kind));
