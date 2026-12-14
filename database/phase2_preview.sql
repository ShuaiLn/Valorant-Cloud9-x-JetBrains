-- Apply after 012 only on the approved Supabase development project.
DO $$
BEGIN
 IF (SELECT origin FROM private.preview_origin) IS DISTINCT FROM 'https://match-room-0d-vswghpcn-ning17.vercel.app'
    OR NOT EXISTS(SELECT FROM vault.secrets WHERE name='match_dispatch') THEN
    RAISE EXCEPTION 'Preview not configured';
 END IF;
END $$;
CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  stamp text := floor(extract(epoch FROM clock_timestamp()))::bigint::text;
  nonce text := gen_random_uuid()::text;
  signing text;
  destination text := 'https://vswghpcnggjehzbrrtgg.supabase.co/functions/v1/phase0-dispatch';
BEGIN
  IF NOT pg_try_advisory_xact_lock(420012) OR NOT private.analysis_ready() THEN RETURN; END IF;
  DELETE FROM private.relay_tickets WHERE created<now()-interval '60 seconds';
  IF EXISTS(SELECT FROM private.relay_tickets) THEN RETURN; END IF;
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
