-- Extend the allowlist atomically. No changes to existing original records.
ALTER TABLE originals ADD CONSTRAINT originals_samples_check
 CHECK (asset IN ('tide','loam','reed','tulip','fish','lemon','owl','bird'));
ALTER TABLE originals DROP CONSTRAINT originals_asset_check;
