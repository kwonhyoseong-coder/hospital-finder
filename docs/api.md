# Browser data contract

This static export has no Next.js API routes. The browser uses the public Supabase client with an
anonymous key and relies on Row Level Security and explicitly exposed read contracts.

## Search

The search screen calls the `search_hospitals` RPC through `@supabase/supabase-js`. It sends the
user's in-memory latitude/longitude, a 5 km radius, a result limit, optional pediatric/moonlight
filters, and the opaque distance/UUID cursor for subsequent pages. Location is not placed in the
page URL, Web Storage, cookies, or application logs.

The client validates every returned row before rendering it. Results include public hospital
identity and contact fields, source attribution, operating-status evidence, capability evidence,
distance, and cursor data. Database errors and malformed responses become a generic safe UI error;
raw backend messages are not displayed.

## Detail

`/hospital?id=<uuid>` is a static client route. It reads one public hospital record, bounded regular
and special-hour rows, and the `hospital_operating_status_at` RPC. Invalid, absent, denied, or
malformed data renders the same safe not-found state. A visible return link restores an eligible
search snapshot without persisting GPS coordinates.

## Configuration and security

Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are supported. The repository
contains no server API, service-role key, provider key, database password, or map-provider runtime.
The anonymous key is public by design and never replaces RLS. Deployment must independently verify
the exact Supabase project and anonymous read policy before publishing.
