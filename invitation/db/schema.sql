BEGIN;
CREATE SCHEMA IF NOT EXISTS invitation;
CREATE TABLE IF NOT EXISTS invitation.replies (
  token uuid PRIMARY KEY,
  guest text NOT NULL CHECK (length(trim(guest)) BETWEEN 1 AND 120),
  attendance text NOT NULL CHECK (attendance IN ('yes','no')),
  guests integer NOT NULL CHECK (guests >= 0),
  events jsonb NOT NULL CHECK (jsonb_typeof(events) = 'array'),
  received_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON SCHEMA invitation FROM PUBLIC;
REVOKE ALL ON invitation.replies FROM PUBLIC;
COMMIT;
