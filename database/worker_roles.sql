-- Stage once as postgres. Use a secure password prompt to enable the logins separately.
DO $$
DECLARE principal text;
BEGIN
 IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='match_app' AND NOT
   (rolsuper OR rolcreatedb OR rolcreaterole OR rolbypassrls OR rolreplication))
 THEN RAISE EXCEPTION 'Check the existing app role'; END IF;
 FOREACH principal IN ARRAY ARRAY['match_app_preview','match_app_production'] LOOP
   EXECUTE format('CREATE ROLE %I NOLOGIN INHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE
      NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 6',principal);
   EXECUTE format('GRANT match_app TO %I',principal);
   EXECUTE format('ALTER ROLE %I SET search_path = pg_catalog',principal);
   EXECUTE format('ALTER ROLE %I SET statement_timeout = ''12s''',principal);
   EXECUTE format('ALTER ROLE %I SET idle_in_transaction_session_timeout = ''20s''',principal);
 END LOOP;
END $$;
