-- Only metadata cleared for shared public display belongs here.
-- Candidate history, object references and review data remain maintenance-only.
CREATE TABLE private.catalog_release (
  revision uuid PRIMARY KEY,
  predecessor uuid REFERENCES private.catalog_release,
  input_digest text NOT NULL CHECK (input_digest ~ '^[a-f0-9]{64}$'),
  importer text NOT NULL,
  policy_version text NOT NULL,
  checkpoint jsonb NOT NULL DEFAULT '{}',
  manifest_digest text CHECK (manifest_digest ~ '^[a-f0-9]{64}$'),
  audited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(input_digest, importer, policy_version),
  CHECK (audited_at IS NULL OR manifest_digest IS NOT NULL)
);
CREATE TABLE private.catalog_active (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  revision uuid NOT NULL REFERENCES private.catalog_release
);
CREATE TABLE private.catalog_team (
  revision uuid NOT NULL REFERENCES private.catalog_release,
  team uuid NOT NULL,
  organization text NOT NULL,
  roster_class text NOT NULL,
  circuit text NOT NULL,
  active daterange NOT NULL CHECK (NOT isempty(active)),
  PRIMARY KEY(revision,team)
);
CREATE TABLE private.catalog_fact (
  revision uuid NOT NULL,
  team uuid NOT NULL,
  field text NOT NULL CHECK (field IN ('name','alias','binding','region','logo')),
  namespace text NOT NULL,
  value text NOT NULL CHECK (length(value) BETWEEN 1 AND 256),
  valid daterange NOT NULL CHECK (NOT isempty(valid)),
  confidence text NOT NULL CHECK (confidence IN ('verified','high','medium','low','unresolved')),
  evidence jsonb NOT NULL CHECK (evidence ?& ARRAY['source','digest','observed','review','uses']),
  checked_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK (expires_at > checked_at),
  withdrawn_at timestamptz,
  display_allowed boolean NOT NULL DEFAULT false,
  PRIMARY KEY(revision,team,field,namespace,value,valid),
  FOREIGN KEY(revision,team) REFERENCES private.catalog_team
);
CREATE INDEX catalog_lookup ON private.catalog_fact(revision,field,namespace,value);
CREATE TABLE private.catalog_asset (
  revision uuid NOT NULL,
  team uuid NOT NULL,
  variant text NOT NULL,
  valid daterange NOT NULL CHECK (NOT isempty(valid)),
  digest text NOT NULL CHECK (digest ~ '^[a-f0-9]{64}$'),
  object_path text NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('image/png','image/webp')),
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  bytes integer NOT NULL CHECK (bytes > 0),
  rights jsonb NOT NULL CHECK (rights ?& ARRAY['origin','attribution','license','audience','uses']),
  expires_at timestamptz NOT NULL,
  withdrawn_at timestamptz,
  validated boolean NOT NULL DEFAULT false,
  PRIMARY KEY(revision,team,variant,valid),
  FOREIGN KEY(revision,team) REFERENCES private.catalog_team
);
ALTER TABLE private.catalog_release ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.catalog_active ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.catalog_team ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.catalog_fact ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.catalog_asset ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.catalog_release, private.catalog_active, private.catalog_team,
  private.catalog_fact, private.catalog_asset FROM PUBLIC, match_app;
GRANT SELECT ON private.catalog_active TO match_app;
GRANT SELECT(revision,team,field,namespace,value,valid,expires_at)
  ON private.catalog_fact TO match_app;
CREATE POLICY catalog_published ON private.catalog_active FOR SELECT TO match_app
  USING (nullif(current_setting('match.owner',true),'') IS NOT NULL);
CREATE POLICY catalog_display ON private.catalog_fact FOR SELECT TO match_app
  USING (revision = (SELECT revision FROM private.catalog_active)
    AND display_allowed AND withdrawn_at IS NULL AND expires_at > now()
    AND confidence IN ('verified','high') AND field <> 'logo');

CREATE FUNCTION private.catalog_validate() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT FROM private.catalog_release
                 WHERE revision = NEW.revision AND audited_at IS NOT NULL)
    OR EXISTS (
      SELECT FROM private.catalog_fact a JOIN private.catalog_fact b
      ON a.revision = b.revision AND a.field = b.field AND a.namespace = b.namespace
        AND a.valid && b.valid AND a.ctid <> b.ctid
      WHERE a.revision = NEW.revision AND a.withdrawn_at IS NULL AND b.withdrawn_at IS NULL
        AND a.display_allowed AND b.display_allowed AND (
          (a.field = 'binding' AND a.value = b.value AND a.team <> b.team)
          OR (a.field IN ('name','region','logo') AND a.team = b.team AND a.value <> b.value))
    ) THEN
    RAISE EXCEPTION 'Catalog revision is unaudited or ambiguous';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.catalog_validate() FROM PUBLIC;
CREATE TRIGGER validate_catalog BEFORE INSERT OR UPDATE ON private.catalog_active
  FOR EACH ROW EXECUTE FUNCTION private.catalog_validate();
