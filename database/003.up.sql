CREATE TABLE private.sample (
    singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
    revision text NOT NULL,
    payload jsonb NOT NULL CHECK(pg_column_size(payload)<262144)
);
ALTER TABLE private.sample ENABLE ROW LEVEL SECURITY;
CREATE POLICY sample_backend ON private.sample FOR SELECT TO match_app USING (true);
GRANT SELECT ON private.sample TO match_app;
ALTER TABLE private.jobs ADD COLUMN source_version text NOT NULL;
ALTER TABLE private.jobs ADD COLUMN failure text;
ALTER TABLE private.jobs ADD COLUMN step int NOT NULL DEFAULT 0;
