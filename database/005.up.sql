CREATE TABLE private.series (
    canonical text PRIMARY KEY, started timestamptz NOT NULL, historical boolean NOT NULL,
    version text NOT NULL, evidence jsonb NOT NULL, updated timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX series_time ON private.series(started DESC);
CREATE TABLE private.source_records (
    provider text NOT NULL, source_id text NOT NULL, version text NOT NULL,
    canonical text NOT NULL REFERENCES private.series ON DELETE CASCADE,
    record jsonb NOT NULL, PRIMARY KEY(provider,source_id,version)
);
CREATE TABLE private.source_conflicts (
    canonical text REFERENCES private.series ON DELETE CASCADE, field text,
    observations jsonb NOT NULL, PRIMARY KEY(canonical,field)
);
CREATE TABLE private.participants (
    canonical text REFERENCES private.series ON DELETE CASCADE, team text, player text,
    game text, team_name text NOT NULL, player_name text NOT NULL,
    PRIMARY KEY(canonical,team,player,game)
);
CREATE INDEX participant_history ON private.participants(player,canonical);
CREATE INDEX alias_history ON private.participants(lower(team_name),team);
CREATE INDEX player_history ON private.participants(lower(player_name),player);
ALTER TABLE private.series ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.series FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.series TO match_app;
CREATE POLICY backend ON private.series FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.source_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.source_records FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.source_records TO match_app;
CREATE POLICY backend ON private.source_records FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.source_conflicts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.source_conflicts FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.source_conflicts TO match_app;
CREATE POLICY backend ON private.source_conflicts FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
ALTER TABLE private.participants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.participants FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON private.participants TO match_app;
CREATE POLICY backend ON private.participants FOR ALL TO match_app USING ((SELECT current_setting('match.internal',true)) = 'on');
