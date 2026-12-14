-- Restore the appropriate previous dispatcher before dropping its helper.
DO $$
BEGIN
 IF to_regclass('private.preview_origin') IS NOT NULL THEN
    RAISE EXCEPTION 'Restore the protected Preview dispatcher separately';
 END IF;
END $$;
CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void LANGUAGE plpgsql
SET search_path='' AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM private.jobs WHERE
    ((state IN ('QUEUED','WAITING_RETRY') AND due<=now()) OR (state='PROCESSING' AND lease<now())))
 THEN PERFORM pg_notify('match_pending',''); END IF;
END $$;
DROP FUNCTION private.analysis_ready();
