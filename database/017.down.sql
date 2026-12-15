-- An unpartitioned worker must never run Production data. Use forward recovery once hosted.
DO $$
BEGIN
 IF to_regclass('private.worker_routes') IS NOT NULL OR to_regclass('private.preview_origin') IS NOT NULL
   OR EXISTS(SELECT FROM private.jobs WHERE environment<>'local')
   OR EXISTS(SELECT FROM private.ai_requests WHERE environment<>'local')
   OR EXISTS(SELECT FROM private.ai_settings WHERE environment<>'local')
   OR EXISTS(SELECT FROM private.ai_audit WHERE environment<>'local')
   OR EXISTS(SELECT FROM private.sync_records WHERE environment<>'local')
   OR EXISTS(SELECT FROM private.sync_outbox WHERE destination<>'preview')
 THEN RAISE EXCEPTION 'Unsafe downgrade. Retain 017 and disable affected routes.'; END IF;
END $$;
DROP FUNCTION private.wake_budget(),private.worker_slot(uuid);
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['jobs','ai_settings','ai_audit','sync_records','job_steps','notifications',
    'export_receipts','usage','ai_interpretations'] LOOP
   EXECUTE format('DROP POLICY routed ON private.%I',t);
 END LOOP;
 FOREACH t IN ARRAY ARRAY['sync_errors','sync_outbox'] LOOP
   EXECUTE format('DROP POLICY local_only ON private.%I',t);
 END LOOP;
 FOREACH t IN ARRAY ARRAY['reservations','ai_requests'] LOOP
   EXECUTE format('DROP POLICY routed_update ON private.%I',t);
   EXECUTE format('DROP POLICY routed_insert ON private.%I',t);
 END LOOP;
END $$;
DROP POLICY routed_delete ON private.reservations;
DROP POLICY routed_insert ON private.ai_reservations;
DROP POLICY routed_insert ON private.ai_usage;
ALTER TABLE private.sync_errors DROP COLUMN destination;
ALTER TABLE private.sync_outbox DROP COLUMN destination, ADD PRIMARY KEY(key);
ALTER TABLE private.sync_errors ADD PRIMARY KEY(key),
 ADD FOREIGN KEY(key) REFERENCES private.sync_outbox ON DELETE CASCADE;
ALTER TABLE private.sync_records DROP COLUMN environment, ADD PRIMARY KEY(key);
ALTER TABLE private.ai_settings DROP COLUMN environment, ADD PRIMARY KEY(singleton);
ALTER TABLE private.ai_audit DROP COLUMN environment, ADD PRIMARY KEY(revision);
ALTER TABLE private.ai_requests DROP COLUMN environment;
CREATE UNIQUE INDEX active_request ON private.ai_requests(owner,fingerprint)
 WHERE state NOT IN ('released','rejected');
ALTER TABLE private.jobs DROP COLUMN environment, ADD UNIQUE(owner,request_key);
DROP FUNCTION private.worker_environment();
