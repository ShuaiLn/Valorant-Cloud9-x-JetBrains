CREATE SCHEMA private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO match_app;
CREATE TABLE private.migrations(version int PRIMARY KEY, applied timestamptz DEFAULT now());
CREATE TABLE private.health(singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton));
INSERT INTO private.health DEFAULT VALUES;
ALTER TABLE private.health ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_health ON private.health FOR SELECT TO match_app USING (true);
GRANT SELECT ON private.health TO match_app;
