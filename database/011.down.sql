DROP TABLE private.job_steps;
DROP INDEX private.job_owner_changed,private.job_result_ref;
ALTER TABLE private.jobs DROP COLUMN scope_id, DROP COLUMN restricted, DROP COLUMN tries, DROP COLUMN retries,
 DROP CONSTRAINT jobs_state_check, ADD CONSTRAINT jobs_state_check CHECK(state IN ('QUEUED','PROCESSING','COMPLETED','FAILED','WAITING_RETRY'));
