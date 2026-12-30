import { AwsClient } from 'aws4fetch';

// Server-only Amazon SES v2 sender. The region must be the one where pharmaxports.com is verified.
const REGION = 'eu-north-1';

export type SesEmail = {
  accessKeyId: string;
  secretAccessKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  attachment?: { filename: string; content: string }; // content is base64
  apiBase?: string; // tests only: point at a mock server
};

/** Resolves to null on a network error or timeout. */
export function sendSesEmail(m: SesEmail): Promise<Response | null> {
  const aws = new AwsClient({ accessKeyId: m.accessKeyId, secretAccessKey: m.secretAccessKey, region: REGION, service: 'ses', retries: 0 });
  return aws
    .fetch(`${m.apiBase || `https://email.${REGION}.amazonaws.com`}/v2/email/outbound-emails`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        FromEmailAddress: m.from,
        Destination: { ToAddresses: [m.to] },
        ReplyToAddresses: [m.replyTo],
        Content: {
          Simple: {
            Subject: { Data: m.subject, Charset: 'UTF-8' },
            Body: { Text: { Data: m.text, Charset: 'UTF-8' } },
            ...(m.attachment ? { Attachments: [{ FileName: m.attachment.filename, RawContent: m.attachment.content }] } : {}),
          },
        },
      }),
    })
    .catch(() => null);
}
