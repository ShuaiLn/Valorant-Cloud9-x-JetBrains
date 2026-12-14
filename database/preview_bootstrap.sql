-- Apply only to the designated Supabase development database, before 001.
-- Grant login after the owner-local provisioning script binds its password verifier.
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE ROLE match_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 12;
ALTER ROLE match_app SET statement_timeout = '12s';
ALTER ROLE match_app SET idle_in_transaction_session_timeout = '20s';
ALTER ROLE match_app SET search_path = pg_catalog;
GRANT CONNECT ON DATABASE postgres TO match_app;
