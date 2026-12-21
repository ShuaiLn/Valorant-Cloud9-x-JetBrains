-- Participant projection only. Storage object paths and grants remain private.
GRANT SELECT(revision,team,variant,valid,digest,media_type,width,height,bytes,expires_at)
  ON private.catalog_asset TO match_app;
CREATE POLICY catalog_display_asset ON private.catalog_asset FOR SELECT TO match_app
  USING (
    revision = (SELECT revision FROM private.catalog_active)
    AND validated AND withdrawn_at IS NULL AND expires_at > now()
    AND bytes <= 1048576 AND width <= 2048 AND height <= 2048
    AND rights->>'audience' = 'signed-in'
    AND rights->>'attribution' = 'not-required'
    AND jsonb_typeof(rights->'uses') = 'array' AND (rights->'uses') ? 'display'
    AND length(trim(rights->>'origin')) > 0 AND length(trim(rights->>'license')) > 0
    AND variant = 'neutral'
    AND object_path = 'teams/' || team::text || '/' || revision::text || '/neutral/' ||
        digest || CASE media_type WHEN 'image/png' THEN '.png' ELSE '.webp' END
  );

CREATE FUNCTION private.catalog_check_assets() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF EXISTS (
    SELECT FROM private.catalog_asset a JOIN private.catalog_asset b
      USING (revision,team,variant)
    WHERE a.revision=NEW.revision AND a.valid <> b.valid AND a.valid && b.valid
      AND a.withdrawn_at IS NULL AND b.withdrawn_at IS NULL AND a.validated AND b.validated
  ) THEN
    RAISE EXCEPTION 'Ambiguous catalog branding';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.catalog_check_assets() FROM PUBLIC;
CREATE TRIGGER validate_catalog_assets BEFORE INSERT OR UPDATE ON private.catalog_active
  FOR EACH ROW EXECUTE FUNCTION private.catalog_check_assets();
