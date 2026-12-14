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

-- A one-time ticket prevents a readable pg_net queue from exposing a reusable access credential.
CREATE TABLE IF NOT EXISTS private.relay_tickets(
    id uuid PRIMARY KEY, stamped text NOT NULL, created timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.relay_tickets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.relay_tickets FROM PUBLIC,anon,authenticated,match_app;
CREATE OR REPLACE FUNCTION private.consume_dispatch(ticket uuid, stamp text, signature text, origin_url text)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE signing text;
BEGIN
  IF stamp !~ '^[0-9]{10}$' OR abs(extract(epoch FROM clock_timestamp())-stamp::bigint)>60
     OR NOT EXISTS(SELECT FROM private.preview_origin WHERE origin=origin_url) THEN RETURN NULL; END IF;
  SELECT decrypted_secret INTO STRICT signing FROM vault.decrypted_secrets WHERE name='match_dispatch';
  IF signature IS DISTINCT FROM encode(extensions.hmac(stamp||'.'||ticket::text,signing,'sha256'),'hex')
     THEN RETURN NULL; END IF;
  DELETE FROM private.relay_tickets WHERE id=ticket AND stamped=stamp AND created>now()-interval '60 seconds';
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN left(encode(extensions.hmac('preview-protection-v1:vswghpcnggjehzbrrtgg',signing,'sha256'),'hex'),32);
END $$;
REVOKE ALL ON FUNCTION private.consume_dispatch(uuid,text,text,text) FROM PUBLIC,anon,authenticated,match_app;

CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  stamp text := floor(extract(epoch FROM clock_timestamp()))::bigint::text;
  nonce text := gen_random_uuid()::text;
  signing text;
  destination text := 'https://vswghpcnggjehzbrrtgg.supabase.co/functions/v1/phase0-dispatch';
BEGIN
  IF NOT EXISTS(SELECT 1 FROM private.jobs WHERE
        ((state IN ('QUEUED','WAITING_RETRY') AND due<=now()) OR
         (state='PROCESSING' AND lease<now()))) THEN RETURN; END IF;
  DELETE FROM private.relay_tickets WHERE created<now()-interval '2 minutes';
  INSERT INTO private.relay_tickets(id,stamped) VALUES(nonce::uuid,stamp);
  SELECT decrypted_secret INTO STRICT signing FROM vault.decrypted_secrets WHERE name='match_dispatch';
  PERFORM net.http_post(url:=destination,
    headers:=jsonb_build_object('Content-Type','application/json','X-Dispatch-Id',nonce,'X-Dispatch-Time',stamp,
      'X-Dispatch-Signature',encode(extensions.hmac(stamp||'.'||nonce,signing,'sha256'),'hex')),
    body:='{}'::jsonb,timeout_milliseconds:=75000);
END $$;
REVOKE ALL ON FUNCTION private.dispatch_pending_jobs() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.dispatch_pending_jobs() TO match_app;
SELECT cron.schedule('dispatch-pending-analysis','* * * * *','SELECT private.dispatch_pending_jobs()');
COMMIT;
