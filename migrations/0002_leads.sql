-- Enquiries from the website forms. They are stored here and sent nowhere else.
CREATE TABLE leads (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- Also the idempotency key: a retried submission carries the same reference.
  reference TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  data JSONB NOT NULL,
  attachment_name TEXT,
  attachment BYTEA,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
