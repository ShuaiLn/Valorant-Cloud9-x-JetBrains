-- Isolated Supabase Free project only. Enable Vault, pg_cron, pg_net and pgcrypto first.
-- Set the dedicated HTTPS origin once below before execution. Keep signing material in Vault.
BEGIN;
CREATE TABLE IF NOT EXISTS private.preview_origin(
    singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
    origin text NOT NULL CHECK(origin ~ '^https://[a-z0-9.-]+$')
);
REVOKE ALL ON private.preview_origin FROM PUBLIC,anon,authenticated,match_app;
INSERT INTO private.preview_origin(origin) VALUES ('REPLACE_WITH_HTTPS_PREVIEW_ORIGIN')
ON CONFLICT(singleton) DO UPDATE SET origin=excluded.origin;

CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  stamp text := floor(extract(epoch FROM clock_timestamp()))::bigint::text;
  nonce text := gen_random_uuid()::text;
  signing text;
  destination text;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM private.jobs WHERE
        ((state IN ('QUEUED','WAITING_RETRY') AND due<=now()) OR
         (state='PROCESSING' AND lease<now()))) THEN RETURN; END IF;
  SELECT origin INTO STRICT destination FROM private.preview_origin;
  SELECT decrypted_secret INTO STRICT signing FROM vault.decrypted_secrets WHERE name='match_dispatch';
  PERFORM net.http_post(url:=destination||'/api/v1/internal/jobs/dispatch',
    headers:=jsonb_build_object('Content-Type','application/json','X-Dispatch-Id',nonce,'X-Dispatch-Time',stamp,
      'X-Dispatch-Signature',encode(extensions.hmac(stamp||'.'||nonce,signing,'sha256'),'hex')),
    body:='{}'::jsonb,timeout_milliseconds:=75000);
END $$;
REVOKE ALL ON FUNCTION private.dispatch_pending_jobs() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.dispatch_pending_jobs() TO match_app;
SELECT cron.schedule('dispatch-pending-analysis','* * * * *','SELECT private.dispatch_pending_jobs()');
COMMIT;
