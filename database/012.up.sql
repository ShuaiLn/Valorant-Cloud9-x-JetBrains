-- Both schedulers observe the same concurrency and eligibility constraints.
CREATE FUNCTION private.analysis_ready() RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT (SELECT count(*) FROM private.jobs WHERE state='PROCESSING' AND lease>=now())<2
    AND EXISTS(
        SELECT FROM private.jobs j
        WHERE ((j.state IN ('QUEUED','WAITING_RETRY') AND j.due<=now())
            OR (j.state='PROCESSING' AND j.lease<now()))
          AND NOT EXISTS(SELECT FROM private.jobs active
             WHERE active.owner=j.owner AND active.state='PROCESSING' AND active.lease>=now()))
$$;
REVOKE ALL ON FUNCTION private.analysis_ready() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.analysis_ready() TO match_app;
DO $$
BEGIN
 IF to_regclass('private.preview_origin') IS NULL THEN
   EXECUTE $fn$
   CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void
   LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $body$
   BEGIN
     IF private.analysis_ready() THEN PERFORM pg_notify('match_pending',''); END IF;
   END $body$;
   $fn$;
 END IF;
END $$;
