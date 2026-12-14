CREATE TABLE private.coverage_records (
    key text PRIMARY KEY, record jsonb NOT NULL, updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.analysis_scopes (
    id uuid PRIMARY KEY, owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
    parent uuid REFERENCES private.analysis_scopes ON DELETE CASCADE,
    request jsonb NOT NULL, snapshot jsonb NOT NULL, created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX scopes_owner ON private.analysis_scopes(owner,created);
CREATE TABLE private.search_cursors (
    id uuid PRIMARY KEY REFERENCES private.analysis_scopes ON DELETE CASCADE,
    owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
    positions jsonb NOT NULL
);
CREATE TABLE private.cancel_search (
    owner uuid REFERENCES private.codes ON DELETE CASCADE, id uuid, created timestamptz DEFAULT now(),
    PRIMARY KEY(owner,id)
);
ALTER TABLE private.coverage_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.coverage_records FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.coverage_records TO match_app;
CREATE POLICY backend ON private.coverage_records FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.analysis_scopes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.analysis_scopes FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.analysis_scopes TO match_app;
CREATE POLICY backend ON private.analysis_scopes FOR ALL TO match_app USING (owner::text = (SELECT current_setting('match.owner',true)));
ALTER TABLE private.search_cursors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.search_cursors FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.search_cursors TO match_app;
CREATE POLICY backend ON private.search_cursors FOR ALL TO match_app USING (owner::text = (SELECT current_setting('match.owner',true)));
ALTER TABLE private.cancel_search ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.cancel_search FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.cancel_search TO match_app;
CREATE POLICY backend ON private.cancel_search FOR ALL TO match_app USING (owner::text = (SELECT current_setting('match.owner',true)));
REVOKE UPDATE, DELETE ON private.analysis_scopes,private.search_cursors FROM match_app;
