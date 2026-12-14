ALTER TABLE private.codes ADD COLUMN label text NOT NULL DEFAULT 'Access code',
    ADD COLUMN created timestamptz, ADD COLUMN last_used timestamptz,
    ADD COLUMN sign_ins bigint NOT NULL DEFAULT 0;
ALTER TABLE private.codes ALTER COLUMN created SET DEFAULT now();
CREATE TABLE private.admin_sessions (
    digest text PRIMARY KEY, generation text NOT NULL,
    issued timestamptz NOT NULL DEFAULT now(), touched timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.admin_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.admin_sessions FROM PUBLIC;
GRANT SELECT,INSERT,UPDATE,DELETE ON private.admin_sessions TO match_app;
CREATE POLICY admin ON private.admin_sessions TO match_app USING
    ((SELECT current_setting('match.internal', true))='on');
CREATE INDEX sessions_owner ON private.sessions(owner);
