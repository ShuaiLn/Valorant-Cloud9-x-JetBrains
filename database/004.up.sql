CREATE TABLE private.data_sources (
    name text PRIMARY KEY, health text NOT NULL DEFAULT 'Unknown',
    availability text NOT NULL DEFAULT 'Unknown', checked timestamptz,
    next_check timestamptz, minute bigint, used integer NOT NULL DEFAULT 0,
    failures integer NOT NULL DEFAULT 0, bytes bigint NOT NULL DEFAULT 0
);
ALTER TABLE private.data_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.data_sources FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.data_sources TO match_app;
CREATE POLICY backend ON private.data_sources FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
