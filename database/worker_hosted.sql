-- Apply only in the 017 transaction. Existing cron schedule stays in place.
DO $$
BEGIN
 IF NOT EXISTS (SELECT FROM private.preview_origin)
    OR NOT EXISTS (SELECT FROM cron.job WHERE jobname='dispatch-pending-analysis'
      AND command='SELECT private.dispatch_pending_jobs()' AND active)
 THEN RAISE EXCEPTION 'Check the existing installation and recovery schedule'; END IF;
END $$;

CREATE TABLE private.worker_routes(
 environment text PRIMARY KEY CHECK(environment IN ('preview','production')),
 origin text UNIQUE NOT NULL CHECK(origin ~ '^https://[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$'),
 enabled boolean NOT NULL DEFAULT false
);
INSERT INTO private.worker_routes(environment,origin) SELECT 'preview',origin FROM private.preview_origin;
CREATE TABLE private.worker_tickets(
 environment text PRIMARY KEY REFERENCES private.worker_routes,
 id uuid UNIQUE NOT NULL, stamped text NOT NULL, origin text NOT NULL,
 created timestamptz NOT NULL DEFAULT clock_timestamp(), forwarded boolean NOT NULL DEFAULT false
);
ALTER TABLE private.worker_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.worker_tickets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.worker_routes,private.worker_tickets FROM PUBLIC,anon,authenticated,match_app;
DROP FUNCTION private.consume_dispatch(uuid,text,text,text);

-- Separate relay and worker signatures. Reading pg_net never yields a usable worker credential.
CREATE FUNCTION private.send_worker(lane text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE
 stamp text := floor(extract(epoch FROM clock_timestamp()))::bigint::text;
 nonce uuid := gen_random_uuid();
 signing text;
 target text;
BEGIN
 SELECT origin INTO target FROM private.worker_routes WHERE environment=lane AND enabled;
 IF NOT FOUND OR NOT pg_try_advisory_xact_lock(420012,CASE lane WHEN 'preview' THEN 1 ELSE 2 END)
    THEN RETURN; END IF;
 DELETE FROM private.worker_tickets WHERE environment=lane AND created<clock_timestamp()-interval '60 seconds';
 IF EXISTS(SELECT FROM private.worker_tickets WHERE environment=lane)
    OR NOT EXISTS(SELECT FROM private.jobs j WHERE j.environment=lane
      AND ((j.state IN ('QUEUED','WAITING_RETRY','PAUSED_BUDGET') AND j.due<=now())
        OR (j.state='PROCESSING' AND j.lease<now()))
      AND private.worker_slot(j.owner)) THEN RETURN; END IF;
 SELECT decrypted_secret INTO STRICT signing FROM vault.decrypted_secrets WHERE name='match_dispatch_'||lane;
 IF signing IS NULL OR length(signing)<32 THEN RAISE EXCEPTION 'Signing unavailable'; END IF;
 INSERT INTO private.worker_tickets(environment,id,stamped,origin) VALUES(lane,nonce,stamp,target);
 PERFORM net.http_post(url:='https://vswghpcnggjehzbrrtgg.supabase.co/functions/v1/phase0-dispatch',
    headers:=jsonb_build_object('Content-Type','application/json','X-Dispatch-Id',nonce,
     'X-Dispatch-Time',stamp,'X-Dispatch-Environment',lane,
     'X-Dispatch-Signature',encode(extensions.hmac(
        'relay.v2.'||lane||'.'||target||'.'||stamp||'.'||nonce::text,signing,'sha256'),'hex')),
    body:='{}'::jsonb,timeout_milliseconds:=75000);
END $$;
REVOKE ALL ON FUNCTION private.send_worker(text) FROM PUBLIC,anon,authenticated,match_app;

-- Only the scheduler owner can scan both queues. App signals select their own route.
CREATE OR REPLACE FUNCTION private.dispatch_pending_jobs() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE lane text;
BEGIN
 IF session_user=current_user THEN
   FOR lane IN SELECT environment FROM private.worker_routes WHERE enabled ORDER BY environment LOOP
     BEGIN
       PERFORM private.send_worker(lane);
     EXCEPTION WHEN OTHERS THEN
       RAISE WARNING 'Worker delivery unavailable for %',lane;
     END;
   END LOOP;
 ELSIF private.worker_environment() IS NOT NULL AND current_setting('match.internal',true)='on' THEN
   PERFORM private.send_worker(private.worker_environment());
 ELSE
   RAISE EXCEPTION 'Missing worker identity';
 END IF;
END $$;
REVOKE ALL ON FUNCTION private.dispatch_pending_jobs() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.dispatch_pending_jobs() TO match_app;

-- Called only by the existing Edge Function's private connection.
CREATE FUNCTION private.forward_worker(ticket uuid,stamp text,signature text,lane text,target text)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE signing text; message text := lane||'.'||target||'.'||stamp||'.'||ticket::text;
BEGIN
 IF stamp !~ '^[0-9]{10}$' OR abs(extract(epoch FROM clock_timestamp())-stamp::bigint)>60
   OR NOT EXISTS(SELECT FROM private.worker_routes WHERE environment=lane AND origin=target AND enabled)
 THEN RETURN NULL; END IF;
 SELECT decrypted_secret INTO STRICT signing FROM vault.decrypted_secrets WHERE name='match_dispatch_'||lane;
 IF signature IS NULL OR signature IS DISTINCT FROM
    encode(extensions.hmac('relay.v2.'||message,signing,'sha256'),'hex') THEN RETURN NULL; END IF;
 UPDATE private.worker_tickets SET forwarded=true WHERE environment=lane AND id=ticket AND stamped=stamp
   AND origin=target AND NOT forwarded AND created>clock_timestamp()-interval '60 seconds';
 IF NOT FOUND THEN RETURN NULL; END IF;
 RETURN encode(extensions.hmac('worker.v2.'||message,signing,'sha256'),'hex');
END $$;
REVOKE ALL ON FUNCTION private.forward_worker(uuid,text,text,text,text) FROM PUBLIC,anon,authenticated,match_app;

-- Only a matching app session can redeem a forwarded grant. Delete and record nonce atomically.
CREATE FUNCTION private.redeem_worker(ticket uuid,stamp text,target text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 DELETE FROM private.worker_tickets t USING private.worker_routes r
   WHERE t.environment=private.worker_environment() AND t.forwarded AND t.id=ticket AND t.stamped=stamp
    AND t.origin=target AND t.created>clock_timestamp()-interval '60 seconds'
    AND r.environment=t.environment AND r.origin=target AND r.enabled
    AND current_setting('match.internal',true)='on';
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION private.redeem_worker(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION private.redeem_worker(uuid,text,text) TO match_app;
