# VALORANT Versioned Price Catalog v0.1.0

Research seed, not production-certified. All amounts are nominal in-match credits, not real-world currency. Weapon/armor coverage is reconstructed from 0.50 through 13.11 inclusive using a contemporary early price list and targeted Riot patch notes, cross-checked against Wiki and secondary current data. Baselines are marked reconstructed, and continuity between observed changes is inferred. 13.12 is a numeric exclusive boundary, not an assertion that a patch exists. No future extrapolation. Ability events are partial and must not be used as a complete historical ability catalog. The catalog excludes skins, ult points, refunds, free charges, economic rewards, and actual spending events.

## Lookup
Normalize major/minor into major*100+integer(minor), e.g. 6.02 -> 602. Use an independently established actual competitive match patch; do not infer from publication date alone. Unknown/missing or suffix patch: return unavailable rather than zero.

```sql
SELECT i.name,p.price,p.confidence,s.url
FROM price_interval p JOIN item i USING(item_id)
JOIN source s USING(source_id)
WHERE p.item_id = :item_id
AND p.valid_from_key <= :patch_key
AND :patch_key < p.valid_to_key_exclusive;
```

`price_event` contains official change observations and reconstructed baseline rows; `price_interval` includes only weapons/armor. `ability_observations` contains partial exact-patch data. `source` preserves provenance. CSV tables use identical schemas. No data from private providers. Before production, independently audit all official patch notes and undocumented changes, verify per-item histories, reconcile competition patches and provider IDs, check source terms, and track ability charge policies and shared pools. No external deployment was performed.
