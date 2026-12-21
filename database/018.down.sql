-- Refuse destructive reversal after the first staged import.
DO $$
BEGIN
  IF EXISTS (SELECT FROM private.catalog_release) THEN
    RAISE EXCEPTION 'Catalog history exists. Roll back the active pointer instead.';
  END IF;
END $$;
DROP TABLE private.catalog_asset, private.catalog_fact, private.catalog_team,
  private.catalog_active, private.catalog_release;
DROP FUNCTION private.catalog_validate();
