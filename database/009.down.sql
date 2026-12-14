DROP TABLE private.admin_sessions;
DROP INDEX private.sessions_owner;
ALTER TABLE private.codes DROP COLUMN label, DROP COLUMN created, DROP COLUMN last_used, DROP COLUMN sign_ins;
