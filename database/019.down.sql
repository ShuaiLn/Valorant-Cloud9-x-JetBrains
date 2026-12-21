DROP TRIGGER validate_catalog_assets ON private.catalog_active;
DROP FUNCTION private.catalog_check_assets();
DROP POLICY catalog_display_asset ON private.catalog_asset;
REVOKE SELECT(revision,team,variant,valid,digest,media_type,width,height,bytes,expires_at)
  ON private.catalog_asset FROM match_app;
