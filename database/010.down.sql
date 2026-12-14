DROP POLICY owned_result ON private.results;
DO $$
DECLARE t text;
BEGIN
FOREACH t IN ARRAY ARRAY['codes','failures','results','usage','dispatches'] LOOP
  EXECUTE format('ALTER POLICY backend ON private.%I USING (true)',t);
END LOOP;
END $$;
