DROP INDEX private.job_scope_ref;
DROP POLICY save_result ON private.results;
ALTER POLICY owned_result ON private.results USING (
 EXISTS (SELECT FROM private.jobs j WHERE j.result=results.digest
   AND j.owner::text=(SELECT current_setting('match.owner',true))));
CREATE POLICY backend ON private.results TO match_app USING ((SELECT current_setting('match.internal',true))='on');
