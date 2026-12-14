DO $$
DECLARE t text;
BEGIN
FOREACH t IN ARRAY ARRAY['codes','failures','results','usage','dispatches'] LOOP
  EXECUTE format('ALTER POLICY backend ON private.%I USING ((SELECT current_setting(''match.internal'',true))=''on'')',t);
END LOOP;
END $$;
CREATE POLICY owned_result ON private.results FOR SELECT TO match_app USING (
  EXISTS(SELECT 1 FROM private.jobs j WHERE j.result=results.digest AND
    j.owner::text=(SELECT current_setting('match.owner',true))));
REVOKE ALL ON ALL TABLES IN SCHEMA private FROM PUBLIC;
ALTER TABLE private.migrations ENABLE ROW LEVEL SECURITY;
