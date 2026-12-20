-- Installation is atomic. Use the hosted companion in the same transaction on Supabase.
-- Pooler connections cannot select another lane by changing a request setting.
CREATE FUNCTION private.worker_environment() RETURNS text
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT CASE
   WHEN session_user='match_app_preview' AND current_setting('match.environment',true)='preview' THEN 'preview'
   WHEN session_user='match_app_production' AND current_setting('match.environment',true)='production' THEN 'production'
   WHEN current_database()='match_room' AND session_user IN ('match_app','match_admin')
     AND coalesce(nullif(current_setting('match.environment',true),''),'local')='local' THEN 'local'
 END
$$;
REVOKE ALL ON FUNCTION private.worker_environment() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.worker_environment() TO match_app;

-- Constant defaults tag existing data without rewriting rows or firing job/notification triggers.
DO $$
DECLARE legacy text; t text;
BEGIN
 IF to_regclass('private.preview_origin') IS NOT NULL THEN
   legacy := 'preview';
 ELSIF current_database()='match_room' THEN
   legacy := 'local';
 ELSE
   RAISE EXCEPTION 'Unknown legacy queue. Identify its origin before upgrading.';
 END IF;
 FOREACH t IN ARRAY ARRAY['jobs','ai_requests','ai_settings','ai_audit','sync_records'] LOOP
   EXECUTE format('ALTER TABLE private.%I ADD COLUMN environment text NOT NULL DEFAULT %L
      CHECK(environment IN (''local'',''preview'',''production''))',t,legacy);
   EXECUTE format('ALTER TABLE private.%I ALTER COLUMN environment SET DEFAULT private.worker_environment()',t);
 END LOOP;
END $$;

ALTER TABLE private.jobs DROP CONSTRAINT jobs_owner_request_key_key,
 ADD UNIQUE(environment,owner,request_key);
CREATE INDEX routed_due ON private.jobs(environment,due,lease)
 WHERE state IN ('QUEUED','WAITING_RETRY','PAUSED_BUDGET','PROCESSING');
ALTER TABLE private.sync_records DROP CONSTRAINT sync_records_pkey, ADD PRIMARY KEY(key,environment);
ALTER TABLE private.sync_outbox ADD COLUMN destination text NOT NULL DEFAULT 'preview'
 CHECK(destination IN ('preview','production'));
ALTER TABLE private.sync_errors ADD COLUMN destination text NOT NULL DEFAULT 'preview',
 DROP CONSTRAINT sync_errors_key_fkey, DROP CONSTRAINT sync_errors_pkey;
ALTER TABLE private.sync_outbox DROP CONSTRAINT sync_outbox_pkey, ADD PRIMARY KEY(key,destination),
 ALTER COLUMN destination SET DEFAULT current_setting('match.sync_destination',true);
ALTER TABLE private.sync_errors ADD PRIMARY KEY(key,destination),
 ADD FOREIGN KEY(key,destination) REFERENCES private.sync_outbox(key,destination) ON DELETE CASCADE,
 ALTER COLUMN destination SET DEFAULT current_setting('match.sync_destination',true);
ALTER TABLE private.ai_settings DROP CONSTRAINT ai_settings_pkey, ADD PRIMARY KEY(environment);
ALTER TABLE private.ai_audit DROP CONSTRAINT ai_audit_pkey, ADD PRIMARY KEY(environment,revision);
INSERT INTO private.ai_settings(environment) SELECT 'production'
 WHERE EXISTS(SELECT FROM private.ai_settings WHERE environment='preview');
DROP INDEX private.active_request;
CREATE UNIQUE INDEX active_request ON private.ai_requests(environment,owner,fingerprint)
 WHERE state NOT IN ('released','rejected');

-- Restrictive policies intersect the original owner/internal policies, including on retries.
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['jobs','ai_settings','ai_audit','sync_records'] LOOP
   EXECUTE format('CREATE POLICY routed ON private.%I AS RESTRICTIVE TO match_app
     USING (environment=(SELECT private.worker_environment()))
     WITH CHECK (environment=(SELECT private.worker_environment()))',t);
 END LOOP;
 FOREACH t IN ARRAY ARRAY['job_steps','notifications','export_receipts','usage'] LOOP
   EXECUTE format('CREATE POLICY routed ON private.%I AS RESTRICTIVE TO match_app
      USING (EXISTS(SELECT FROM private.jobs j WHERE j.id=job))',t);
 END LOOP;
 FOREACH t IN ARRAY ARRAY['sync_outbox','sync_errors'] LOOP
   EXECUTE format('CREATE POLICY local_only ON private.%I AS RESTRICTIVE TO match_app
      USING ((SELECT private.worker_environment())=''local''
       AND destination=(SELECT current_setting(''match.sync_destination'',true)))',t);
 END LOOP;
END $$;

-- Account-wide sums still see both environments. Only the owning lane writes a hold.
CREATE POLICY routed_insert ON private.reservations AS RESTRICTIVE FOR INSERT TO match_app
 WITH CHECK (EXISTS(SELECT FROM private.jobs j WHERE j.id=job));
CREATE POLICY routed_update ON private.reservations AS RESTRICTIVE FOR UPDATE TO match_app
 USING (EXISTS(SELECT FROM private.jobs j WHERE j.id=job));
CREATE POLICY routed_delete ON private.reservations AS RESTRICTIVE FOR DELETE TO match_app
 USING (expires<=now() OR period<date_trunc('month',now() AT TIME ZONE 'UTC')::date
        OR EXISTS(SELECT FROM private.jobs j WHERE j.id=job));
CREATE POLICY routed_insert ON private.ai_requests AS RESTRICTIVE FOR INSERT TO match_app
 WITH CHECK(environment=(SELECT private.worker_environment()));
CREATE POLICY routed_update ON private.ai_requests AS RESTRICTIVE FOR UPDATE TO match_app
 USING(environment=(SELECT private.worker_environment()));
CREATE POLICY routed_insert ON private.ai_reservations AS RESTRICTIVE FOR INSERT TO match_app
 WITH CHECK(EXISTS(SELECT FROM private.ai_requests a WHERE a.id=request AND a.environment=private.worker_environment()));
CREATE POLICY routed_insert ON private.ai_usage AS RESTRICTIVE FOR INSERT TO match_app
 WITH CHECK(EXISTS(SELECT FROM private.ai_requests a WHERE a.id=request AND a.environment=private.worker_environment()));
CREATE POLICY routed ON private.ai_interpretations AS RESTRICTIVE TO match_app
 USING(EXISTS(SELECT FROM private.ai_requests a WHERE a.id=request AND a.environment=private.worker_environment()));

-- Return only capacity, never another worker's jobs. Called under the existing claim lock.
CREATE FUNCTION private.worker_slot(subject uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT count(*)<2 AND count(*) FILTER(WHERE owner=subject)=0
 FROM private.jobs WHERE state='PROCESSING' AND lease>=now()
$$;
-- A freed account-wide hold wakes paused work in both lanes without claiming it.
CREATE FUNCTION private.wake_budget() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 UPDATE private.jobs SET due=now() WHERE id IN
   (SELECT id FROM private.jobs WHERE state='PAUSED_BUDGET' AND due>now()
     AND private.worker_environment() IS NOT NULL AND current_setting('match.internal',true)='on'
     ORDER BY created LIMIT 20 FOR UPDATE SKIP LOCKED)
$$;
REVOKE ALL ON FUNCTION private.worker_slot(uuid),private.wake_budget() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.worker_slot(uuid),private.wake_budget() TO match_app;
