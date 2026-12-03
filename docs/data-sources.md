# Data sources shown by the public app

Hospital rows carry their own `source_name`, `source_url`, and optional `source_updated_at` values.
The UI displays only data returned by the configured Supabase public read contracts and does not
fetch provider APIs directly.

Current source attribution may identify the Health Insurance Review & Assessment Service (HIRA)
through the Korean Public Data Portal. Provider attribution does not by itself prove current
hours, pediatric availability, moonlight designation, or coordinate accuracy. The UI preserves
`UNKNOWN`/null states instead of inferring those facts.

No provider key, source archive, ingestion tool, ETL workflow, or database credential is included
in this public artifact.
