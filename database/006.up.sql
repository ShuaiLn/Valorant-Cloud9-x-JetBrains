CREATE TABLE private.analysis_cache_entries(
    key text PRIMARY KEY, version text NOT NULL, match_id text NOT NULL, component text NOT NULL,
    audience text NOT NULL, policy text NOT NULL, content_hash text NOT NULL,
    payload jsonb NOT NULL CHECK(pg_column_size(payload)<4096),
    touched timestamptz NOT NULL DEFAULT now(), expires timestamptz NOT NULL
);
CREATE INDEX cache_expiry ON private.analysis_cache_entries(expires);
CREATE INDEX cache_access ON private.analysis_cache_entries(touched);
CREATE TABLE private.cache_dependencies(
    key text REFERENCES private.analysis_cache_entries ON DELETE CASCADE,
    dependency text, PRIMARY KEY(key,dependency)
);
CREATE INDEX dependency_versions ON private.cache_dependencies(dependency);
ALTER TABLE private.analysis_cache_entries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.analysis_cache_entries FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.analysis_cache_entries TO match_app;
CREATE POLICY backend ON private.analysis_cache_entries FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.cache_dependencies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.cache_dependencies FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.cache_dependencies TO match_app;
CREATE POLICY backend ON private.cache_dependencies FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
