-- Non-secret policy and billing are internal. Report references are access-code scoped.
CREATE TABLE private.ai_settings (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 revision integer NOT NULL DEFAULT 1, policy jsonb NOT NULL DEFAULT '{}',
 checked timestamptz, models jsonb NOT NULL DEFAULT '[]', connection text NOT NULL DEFAULT 'Unchecked'
);
INSERT INTO private.ai_settings DEFAULT VALUES;
CREATE TABLE private.ai_audit (
 revision integer PRIMARY KEY, changed timestamptz NOT NULL DEFAULT now(), policy jsonb NOT NULL
);
CREATE TABLE private.ai_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 scope uuid NOT NULL REFERENCES private.analysis_scopes ON DELETE CASCADE, kind text NOT NULL,
 created timestamptz NOT NULL DEFAULT now(), UNIQUE(owner,scope,kind)
);
CREATE TABLE private.report_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 report uuid NOT NULL REFERENCES private.ai_reports ON DELETE CASCADE, prior uuid REFERENCES private.report_versions ON DELETE CASCADE,
 digest text NOT NULL, manifest jsonb NOT NULL, created timestamptz NOT NULL DEFAULT now(),
 expires timestamptz NOT NULL DEFAULT now()+interval '7 days', UNIQUE(report,digest)
);
CREATE TABLE private.report_sections (
 owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 version uuid NOT NULL REFERENCES private.report_versions ON DELETE CASCADE, ordinal integer NOT NULL,
 class text NOT NULL, citations jsonb NOT NULL, value_refs jsonb NOT NULL, PRIMARY KEY(version,ordinal)
);
CREATE TABLE private.briefing_items (
 owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 version uuid NOT NULL, ordinal integer NOT NULL, priority integer NOT NULL,
 PRIMARY KEY(version,ordinal), FOREIGN KEY(version,ordinal) REFERENCES private.report_sections ON DELETE CASCADE
);
CREATE TABLE private.export_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 version uuid NOT NULL REFERENCES private.report_versions ON DELETE CASCADE, job uuid UNIQUE NOT NULL REFERENCES private.jobs ON DELETE CASCADE,
 paper text NOT NULL, sections jsonb NOT NULL, digest text NOT NULL, omissions integer NOT NULL,
 expires timestamptz NOT NULL DEFAULT now()+interval '5 minutes', consumed timestamptz, rendered text
);
CREATE INDEX receipt_limit ON private.export_receipts(owner,expires);
-- Immutable spend history survives loss of access. Store opaque IDs only.
CREATE TABLE private.ai_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner uuid NOT NULL, version uuid NOT NULL,
 job uuid UNIQUE NOT NULL, fingerprint text NOT NULL, model text NOT NULL, policy integer NOT NULL,
 state text NOT NULL CHECK(state IN ('reserved','sent','unknown','accepted','rejected','released')),
 created timestamptz NOT NULL DEFAULT clock_timestamp(), day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date
);
CREATE UNIQUE INDEX active_request ON private.ai_requests(owner,fingerprint) WHERE state NOT IN ('released','rejected');
CREATE INDEX day_requests ON private.ai_requests(day,owner);
CREATE INDEX active_requests ON private.ai_requests(state) WHERE state IN ('sent','unknown','reserved');
CREATE TABLE private.ai_reservations (
 request uuid PRIMARY KEY REFERENCES private.ai_requests ON DELETE CASCADE,
 maximum bigint NOT NULL CHECK(maximum>0), pricing jsonb NOT NULL, expires timestamptz NOT NULL
);
CREATE TABLE private.ai_usage (
 request uuid PRIMARY KEY REFERENCES private.ai_requests ON DELETE CASCADE, input_tokens integer NOT NULL,
 output_tokens integer NOT NULL, cached integer NOT NULL, cost bigint NOT NULL CHECK(cost>=0)
);
CREATE TABLE private.ai_interpretations (
 request uuid PRIMARY KEY REFERENCES private.ai_requests ON DELETE CASCADE,
 owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 version uuid NOT NULL REFERENCES private.report_versions ON DELETE CASCADE, selections jsonb NOT NULL
);
DO $body$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['ai_settings','ai_audit','ai_requests','ai_reservations','ai_usage',
 'ai_interpretations','ai_reports','report_versions','report_sections','briefing_items','export_receipts'] LOOP
   EXECUTE format('ALTER TABLE private.%I ENABLE ROW LEVEL SECURITY',t);
   EXECUTE format('REVOKE ALL ON private.%I FROM PUBLIC',t);
   EXECUTE format('GRANT SELECT,INSERT ON private.%I TO match_app',t);
   EXECUTE format('CREATE POLICY internal ON private.%I TO match_app USING ((SELECT current_setting(''match.internal'',true))=''on'')',t);
   IF t IN ('ai_reports','report_versions','report_sections','briefing_items','export_receipts','ai_interpretations') THEN
     EXECUTE format('CREATE POLICY scoped ON private.%I TO match_app USING (owner::text=(SELECT current_setting(''match.owner'',true)))',t);
   END IF;
 END LOOP;
END $body$;
GRANT UPDATE ON private.ai_settings,private.ai_requests,private.export_receipts TO match_app;
