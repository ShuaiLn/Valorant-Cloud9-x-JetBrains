CREATE TABLE private.sync_outbox(
    key text PRIMARY KEY, content_hash text NOT NULL, payload jsonb NOT NULL,
    state text NOT NULL DEFAULT 'Pending', attempts int NOT NULL DEFAULT 0,
    due timestamptz NOT NULL DEFAULT now(), expires timestamptz NOT NULL,
    lease uuid, updated timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sync_due ON private.sync_outbox(due) WHERE state IN ('Pending','Failed');
CREATE TABLE private.sync_records(
    key text PRIMARY KEY REFERENCES private.analysis_cache_entries ON DELETE CASCADE,
    content_hash text NOT NULL, received timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.sync_errors(
    key text PRIMARY KEY REFERENCES private.sync_outbox ON DELETE CASCADE,
    reason text NOT NULL, updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.sync_nonces(nonce uuid PRIMARY KEY, expires timestamptz NOT NULL);
ALTER TABLE private.sync_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.sync_outbox FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.sync_outbox TO match_app;
CREATE POLICY backend ON private.sync_outbox FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.sync_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.sync_records FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.sync_records TO match_app;
CREATE POLICY backend ON private.sync_records FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.sync_errors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.sync_errors FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.sync_errors TO match_app;
CREATE POLICY backend ON private.sync_errors FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.sync_nonces ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.sync_nonces FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.sync_nonces TO match_app;
CREATE POLICY backend ON private.sync_nonces FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
