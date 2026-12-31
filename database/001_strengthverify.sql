-- Run once as migration owner in a new, empty PostgreSQL project.
-- No logins, API keys, data imports or browser-facing grants.
BEGIN;
CREATE ROLE sv_intake NOLOGIN;
CREATE ROLE sv_inbox NOLOGIN;
CREATE ROLE sv_editor NOLOGIN;
CREATE ROLE sv_publisher NOLOGIN;
CREATE ROLE sv_reader NOLOGIN;
CREATE ROLE sv_retention NOLOGIN;
CREATE SCHEMA sv_private;
REVOKE ALL ON SCHEMA sv_private FROM PUBLIC;
GRANT USAGE ON SCHEMA sv_private TO sv_intake, sv_inbox, sv_editor, sv_publisher, sv_reader, sv_retention;

CREATE TABLE sv_private.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  category text NOT NULL CHECK (category IN ('investor','clinic','partner')),
  contact_name text NOT NULL CHECK (length(trim(contact_name)) BETWEEN 1 AND 120),
  organisation text NOT NULL CHECK (length(trim(organisation)) BETWEEN 1 AND 160),
  email text NOT NULL CHECK (length(email)<=254 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  message text NOT NULL CHECK (length(trim(message)) BETWEEN 5 AND 2000),
  notice_version text NOT NULL CHECK (length(trim(notice_version)) BETWEEN 1 AND 80),
  consent boolean NOT NULL CHECK (consent IS TRUE),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','replied','closed')),
  delete_after timestamptz NOT NULL CHECK (delete_after > created_at)
);
CREATE INDEX enquiry_queue ON sv_private.enquiries (status,created_at DESC);
CREATE INDEX enquiry_expiry ON sv_private.enquiries (delete_after);
ALTER TABLE sv_private.enquiries ENABLE ROW LEVEL SECURITY;
GRANT INSERT (category,contact_name,organisation,email,message,notice_version,consent,delete_after)
  ON sv_private.enquiries TO sv_intake;
CREATE POLICY intake_only ON sv_private.enquiries FOR INSERT TO sv_intake WITH CHECK (status='new');
GRANT SELECT, UPDATE (status) ON sv_private.enquiries TO sv_inbox;
CREATE POLICY inbox_read ON sv_private.enquiries FOR SELECT TO sv_inbox USING (delete_after > now());
CREATE POLICY inbox_status ON sv_private.enquiries FOR UPDATE TO sv_inbox
  USING (delete_after > now()) WITH CHECK (delete_after > now());
GRANT DELETE, SELECT (delete_after) ON sv_private.enquiries TO sv_retention;
CREATE POLICY expiry_read ON sv_private.enquiries FOR SELECT TO sv_retention USING (delete_after <= now());
CREATE POLICY expired_only ON sv_private.enquiries FOR DELETE TO sv_retention USING (delete_after <= now());

-- Editors append plain-text revisions. The publisher separately selects the active revision.
CREATE TABLE sv_private.revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL CHECK (slug ~ '^[a-z][a-z0-9-]{0,79}$'),
  locale text NOT NULL CHECK (locale IN ('en','de')),
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
  body text NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 20000),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by name NOT NULL DEFAULT session_user,
  UNIQUE (slug,locale,id)
);
CREATE TABLE sv_private.published (
  slug text NOT NULL,
  locale text NOT NULL,
  revision_id uuid NOT NULL,
  PRIMARY KEY (slug,locale),
  FOREIGN KEY (slug,locale,revision_id) REFERENCES sv_private.revisions(slug,locale,id)
);
ALTER TABLE sv_private.revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sv_private.published ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON sv_private.revisions TO sv_editor, sv_publisher;
GRANT INSERT (slug,locale,title,body) ON sv_private.revisions TO sv_editor;
CREATE POLICY drafts_read ON sv_private.revisions FOR SELECT TO sv_editor, sv_publisher USING (true);
CREATE POLICY drafts_append ON sv_private.revisions FOR INSERT TO sv_editor WITH CHECK (true);
GRANT SELECT,INSERT,DELETE,UPDATE (revision_id) ON sv_private.published TO sv_publisher;
CREATE POLICY publish ON sv_private.published TO sv_publisher USING (true) WITH CHECK (true);
GRANT SELECT ON sv_private.published TO sv_reader;
CREATE POLICY published_read ON sv_private.published FOR SELECT TO sv_reader USING (true);
GRANT SELECT (id,slug,locale,title,body) ON sv_private.revisions TO sv_reader;
CREATE POLICY public_copy_only ON sv_private.revisions FOR SELECT TO sv_reader
  USING (EXISTS (SELECT 1 FROM sv_private.published p WHERE p.revision_id=revisions.id));
COMMIT;
