-- One policy per operation on immutable shared results.
DROP POLICY backend ON private.results;
ALTER POLICY owned_result ON private.results USING (
 (SELECT current_setting('match.internal',true))='on' OR
 EXISTS (SELECT FROM private.jobs j WHERE j.result=results.digest
   AND j.owner::text=(SELECT current_setting('match.owner',true))));
CREATE POLICY save_result ON private.results FOR INSERT TO match_app
 WITH CHECK ((SELECT current_setting('match.internal',true))='on');
CREATE INDEX job_scope_ref ON private.jobs(scope_id) WHERE scope_id IS NOT NULL;
