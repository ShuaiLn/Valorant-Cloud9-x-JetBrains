-- Supabase Preview only, applied after the baseline schema.
CREATE TABLE private.reference_workloads (
    revision text PRIMARY KEY,
    payload jsonb NOT NULL CHECK (pg_column_size(payload) < 262144)
);
ALTER TABLE private.reference_workloads ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_reference_workloads ON private.reference_workloads FOR SELECT TO match_app USING (true);
GRANT SELECT ON private.reference_workloads TO match_app;
REVOKE INSERT, UPDATE, DELETE ON private.codes FROM match_app;
REVOKE UPDATE, DELETE ON private.results, private.usage FROM match_app;
REVOKE DELETE ON private.jobs FROM match_app;
REVOKE UPDATE ON private.dispatches FROM match_app;
REVOKE ALL ON ALL TABLES IN SCHEMA private FROM anon, authenticated, PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon, authenticated;
ALTER TABLE private.migrations ENABLE ROW LEVEL SECURITY;
