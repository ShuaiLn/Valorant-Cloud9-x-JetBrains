DROP TRIGGER job_revision ON private.jobs;
DROP TRIGGER job_notice ON private.jobs;
DROP FUNCTION private.bump_owner(uuid),private.job_revision(),private.job_notice();
DROP TABLE private.notifications,private.change_clock;
ALTER TABLE private.jobs DROP COLUMN revision;
