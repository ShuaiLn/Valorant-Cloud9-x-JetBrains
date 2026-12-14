-- Serialize each owner's changes so an uncommitted revision cannot be skipped.
ALTER TABLE private.jobs ADD COLUMN revision bigint;
WITH existing AS (
 SELECT id,row_number() OVER(PARTITION BY owner ORDER BY changed,id) AS n FROM private.jobs
) UPDATE private.jobs SET revision=existing.n FROM existing WHERE jobs.id=existing.id;
ALTER TABLE private.jobs ALTER COLUMN revision SET NOT NULL;
CREATE UNIQUE INDEX job_revision ON private.jobs(owner,revision);
CREATE TABLE private.change_clock (
 owner uuid PRIMARY KEY REFERENCES private.codes ON DELETE CASCADE, revision bigint NOT NULL
);
INSERT INTO private.change_clock SELECT owner,max(revision) FROM private.jobs GROUP BY owner;
CREATE TABLE private.notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner uuid NOT NULL REFERENCES private.codes ON DELETE CASCADE,
 job uuid NOT NULL REFERENCES private.jobs ON DELETE CASCADE, state text NOT NULL, created timestamptz NOT NULL DEFAULT clock_timestamp(),
 revision bigint NOT NULL, issued bigint NOT NULL, seen boolean NOT NULL DEFAULT false,
 announced boolean NOT NULL DEFAULT false, UNIQUE(owner,issued), UNIQUE(owner,revision)
);
CREATE INDEX notification_job ON private.notifications(job);
ALTER TABLE private.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.change_clock ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.change_clock,private.notifications FROM PUBLIC;
GRANT SELECT,INSERT,UPDATE ON private.change_clock,private.notifications TO match_app;
CREATE POLICY scoped ON private.change_clock TO match_app USING (
 owner::text=(SELECT current_setting('match.owner',true)) OR (SELECT current_setting('match.internal',true))='on');
CREATE POLICY scoped ON private.notifications TO match_app USING (
 owner::text=(SELECT current_setting('match.owner',true)) OR (SELECT current_setting('match.internal',true))='on');
CREATE FUNCTION private.bump_owner(subject uuid) RETURNS bigint
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 INSERT INTO private.change_clock AS c VALUES(subject,1)
 ON CONFLICT(owner) DO UPDATE SET revision=c.revision+1 RETURNING revision
$$;
CREATE FUNCTION private.job_revision() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 NEW.revision:=private.bump_owner(NEW.owner);
 RETURN NEW;
END $$;
CREATE FUNCTION private.job_notice() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.state IN ('COMPLETED','PARTIALLY_COMPLETED','FAILED','CANCELLED') AND NEW.state<>OLD.state THEN
   INSERT INTO private.notifications(owner,job,state,revision,issued)
   VALUES(NEW.owner,NEW.id,NEW.state,NEW.revision,NEW.revision);
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.bump_owner(uuid),private.job_revision(),private.job_notice() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.bump_owner(uuid),private.job_revision(),private.job_notice() TO match_app;
CREATE TRIGGER job_revision BEFORE INSERT OR UPDATE OF changed ON private.jobs
 FOR EACH ROW EXECUTE FUNCTION private.job_revision();
CREATE TRIGGER job_notice AFTER UPDATE OF state ON private.jobs
 FOR EACH ROW EXECUTE FUNCTION private.job_notice();
