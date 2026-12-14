CREATE TABLE private.resource_month (
 period date PRIMARY KEY,
 cpu double precision NOT NULL DEFAULT 0, elapsed double precision NOT NULL DEFAULT 0,
 peak bigint NOT NULL DEFAULT 0, invocations bigint NOT NULL DEFAULT 0,
 downloaded bigint NOT NULL DEFAULT 0, payload bigint NOT NULL DEFAULT 0,
 reused bigint NOT NULL DEFAULT 0, processed bigint NOT NULL DEFAULT 0,
 database_start bigint NOT NULL DEFAULT pg_database_size(current_database()),
 tokens bigint NOT NULL DEFAULT 0, cost numeric(12,6) NOT NULL DEFAULT 0,
 reported_cpu double precision, reported_at timestamptz, baseline double precision NOT NULL DEFAULT 0,
 cpu_limit double precision NOT NULL DEFAULT 10080 CHECK(cpu_limit BETWEEN 0 AND 10080)
);
CREATE TABLE private.reservations (
 job uuid PRIMARY KEY REFERENCES private.jobs ON DELETE CASCADE,
 period date NOT NULL REFERENCES private.resource_month, cpu double precision NOT NULL CHECK(cpu>0),
 calls integer NOT NULL, expires timestamptz NOT NULL
);
CREATE INDEX reservation_period ON private.reservations(period,expires);
CREATE INDEX paused_jobs ON private.jobs(due) WHERE state='PAUSED_BUDGET';
ALTER TABLE private.resource_month ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.resource_month,private.reservations FROM PUBLIC;
GRANT SELECT,INSERT,UPDATE,DELETE ON private.resource_month,private.reservations TO match_app;
CREATE POLICY ledger ON private.resource_month TO match_app USING ((SELECT current_setting('match.internal',true))='on');
CREATE POLICY holds ON private.reservations TO match_app USING ((SELECT current_setting('match.internal',true))='on');

-- A paused job is eligible again at the next UTC period or on a capacity change.
CREATE OR REPLACE FUNCTION private.analysis_ready() RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT (SELECT count(*) FROM private.jobs WHERE state='PROCESSING' AND lease>=now())<2
    AND EXISTS(
        SELECT FROM private.jobs j
        WHERE ((j.state IN ('QUEUED','WAITING_RETRY','PAUSED_BUDGET') AND j.due<=now())
            OR (j.state='PROCESSING' AND j.lease<now()))
          AND NOT EXISTS(SELECT FROM private.jobs active
             WHERE active.owner=j.owner AND active.state='PROCESSING' AND active.lease>=now()))
$$;
