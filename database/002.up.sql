CREATE TABLE private.codes(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    digest text UNIQUE NOT NULL,
    expires timestamptz NOT NULL,
    revoked boolean NOT NULL DEFAULT false
);
CREATE TABLE private.sessions(
    digest text PRIMARY KEY,
    owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
    issued timestamptz NOT NULL DEFAULT now(),
    touched timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.failures(
    fingerprint text PRIMARY KEY,
    since timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL DEFAULT 1
);
CREATE TABLE private.jobs(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
    request_key uuid NOT NULL,
    state text NOT NULL DEFAULT 'QUEUED' CHECK(state IN ('QUEUED','PROCESSING','COMPLETED','FAILED','WAITING_RETRY')),
    attempts int NOT NULL DEFAULT 0,
    checkpoint jsonb,
    token uuid,
    lease timestamptz,
    due timestamptz NOT NULL DEFAULT now(),
    result text,
    created timestamptz NOT NULL DEFAULT now(),
    changed timestamptz NOT NULL DEFAULT clock_timestamp(),
    UNIQUE(owner, request_key)
);
CREATE INDEX runnable ON private.jobs (due,lease) WHERE state IN ('QUEUED','PROCESSING','WAITING_RETRY');
CREATE TABLE private.results(
    digest text PRIMARY KEY,
    payload jsonb NOT NULL CHECK(pg_column_size(payload)<524288),
    created timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.dispatches(id uuid PRIMARY KEY, received timestamptz NOT NULL DEFAULT now());
CREATE TABLE private.usage(
    job uuid NOT NULL REFERENCES private.jobs ON DELETE CASCADE,
    attempt int NOT NULL, cpu double precision NOT NULL, elapsed double precision NOT NULL,
    peak bigint NOT NULL, downloaded bigint NOT NULL, PRIMARY KEY(job,attempt)
);
DO $$
DECLARE t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['codes','sessions','failures','jobs','results','dispatches','usage'] LOOP
        EXECUTE format('ALTER TABLE private.%I ENABLE ROW LEVEL SECURITY',t);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON private.%I TO match_app',t);
        IF t IN ('jobs','sessions') THEN
            EXECUTE format($sql$CREATE POLICY scoped ON private.%I FOR ALL TO match_app
                USING (owner::text=current_setting('match.owner',true)
                    OR current_setting('match.internal',true)='on')$sql$,t);
        ELSE
            EXECUTE format('CREATE POLICY backend ON private.%I FOR ALL TO match_app USING (true)',t);
        END IF;
    END LOOP;
END $$;

-- In preview the dedicated Supabase migration replaces this function.
CREATE FUNCTION private.dispatch_pending_jobs() RETURNS void LANGUAGE plpgsql
SET search_path='' AS $$
BEGIN
    IF EXISTS(SELECT 1 FROM private.jobs WHERE
        ((state IN ('QUEUED','WAITING_RETRY') AND due<=now()) OR
         (state='PROCESSING' AND lease<now()))) THEN
        PERFORM pg_notify('match_pending','');
    END IF;
END $$;
REVOKE ALL ON FUNCTION private.dispatch_pending_jobs() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.dispatch_pending_jobs() TO match_app;
