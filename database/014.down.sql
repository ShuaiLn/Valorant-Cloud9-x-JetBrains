-- Both schedulers observe the same concurrency and eligibility constraints.
CREATE OR REPLACE FUNCTION private.analysis_ready() RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT (SELECT count(*) FROM private.jobs WHERE state='PROCESSING' AND lease>=now())<2
    AND EXISTS(
        SELECT FROM private.jobs j
        WHERE ((j.state IN ('QUEUED','WAITING_RETRY') AND j.due<=now())
            OR (j.state='PROCESSING' AND j.lease<now()))
          AND NOT EXISTS(SELECT FROM private.jobs active
             WHERE active.owner=j.owner AND active.state='PROCESSING' AND active.lease>=now()))
$$;
DROP INDEX private.paused_jobs;
DROP TABLE private.reservations,private.resource_month;
