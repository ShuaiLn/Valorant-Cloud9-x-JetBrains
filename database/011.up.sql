-- The Preview bootstrap had limited code writes until administrator controls shipped.
GRANT INSERT,UPDATE ON private.codes TO match_app;
ALTER TABLE private.jobs DROP CONSTRAINT jobs_state_check,
    ADD CONSTRAINT jobs_state_check CHECK (state IN ('QUEUED','FETCHING','VERIFYING','PROCESSING','ANALYZING',
    'WAITING_RETRY','PAUSED_BUDGET','COMPLETED','PARTIALLY_COMPLETED','FAILED','CANCELLED')),
    ADD COLUMN scope_id uuid REFERENCES private.analysis_scopes,
    ADD COLUMN tries integer NOT NULL DEFAULT 0,
    ADD COLUMN restricted boolean NOT NULL DEFAULT false,
    ADD COLUMN retries jsonb NOT NULL DEFAULT '[]';
CREATE TABLE private.job_steps(
    job uuid REFERENCES private.jobs ON DELETE CASCADE,
    seq integer NOT NULL,
    spec jsonb NOT NULL,
    state text NOT NULL DEFAULT 'QUEUED' CHECK(state IN ('QUEUED','PROCESSING','COMPLETED','FAILED','PARTIALLY_COMPLETED')),
    result jsonb CHECK(pg_column_size(result)<131072),
    PRIMARY KEY(job,seq)
);
ALTER TABLE private.job_steps ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.job_steps FROM PUBLIC;
GRANT SELECT,INSERT,UPDATE ON private.job_steps TO match_app;
CREATE POLICY steps ON private.job_steps TO match_app USING (
    (SELECT current_setting('match.internal',true))='on' OR
    EXISTS (SELECT FROM private.jobs j WHERE j.id=job AND j.owner::text=(SELECT current_setting('match.owner',true))));
CREATE INDEX job_owner_changed ON private.jobs(owner,changed);
CREATE INDEX job_result_ref ON private.jobs(result) WHERE result IS NOT NULL;
