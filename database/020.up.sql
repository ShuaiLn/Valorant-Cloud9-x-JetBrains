-- Only review counts for the audited active release. No values or candidate identifiers.
CREATE VIEW private.catalog_maintenance WITH (security_barrier=true) AS
 SELECT r.audited_at, f.field,
   CASE WHEN f.withdrawn_at IS NOT NULL THEN 'withdrawn'
        WHEN f.expires_at <= now() THEN 'expired'
        WHEN f.confidence IN ('medium','low','unresolved') THEN f.confidence
        WHEN NOT f.display_allowed THEN 'withheld'
        ELSE 'cleared' END AS disposition,
   count(f.team) AS facts
 FROM private.catalog_active a JOIN private.catalog_release r USING(revision)
 LEFT JOIN private.catalog_fact f USING(revision)
 WHERE current_setting('match.internal',true)='on' AND r.audited_at IS NOT NULL
 GROUP BY 1,2,3;
REVOKE ALL ON private.catalog_maintenance FROM PUBLIC;
GRANT SELECT ON private.catalog_maintenance TO match_app;
