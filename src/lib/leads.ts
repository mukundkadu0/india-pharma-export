// `label` is what staff see; `buyerLabel` is what the sender sees on their dashboard.
export const LEAD_STATUSES = [
  { value: 'new', label: 'New', buyerLabel: 'Received' },
  { value: 'contacted', label: 'Contacted', buyerLabel: 'In progress' },
  { value: 'quoted', label: 'Quoted', buyerLabel: 'Quoted' },
  { value: 'closed', label: 'Closed', buyerLabel: 'Closed' },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]['value'];

export interface Lead {
  reference: string;
  kind: string;
  status: LeadStatus;
  data: Record<string, string>;
  attachment_name: string | null;
  created_at: Date;
}

export const leadStatus = (value: string) => LEAD_STATUSES.find((s) => s.value === value)!;

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
export const formatDate = (value: Date) => dateTime.format(new Date(value));
