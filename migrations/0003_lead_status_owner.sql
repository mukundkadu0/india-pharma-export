-- user_id is set only when the visitor was signed in while sending. Never matched by email:
-- account emails are not verified.
ALTER TABLE leads ADD COLUMN user_id INTEGER REFERENCES users (id) ON DELETE SET NULL;
ALTER TABLE leads ADD COLUMN status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed'));
CREATE INDEX leads_user_id ON leads (user_id);
