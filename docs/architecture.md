# Public static application architecture

The public artifact is a Next.js App Router static export (`output: "export"`). It contains only
the browser application, its public data contracts, a bounded local static server, and offline
verification tests. It contains no API routes, server-only Supabase client, maps, ETL, SQL,
migrations, workflow, database tooling, or operational scripts.

## Runtime boundaries

- `/`, `/search`, and `/hospital?id=<uuid>` are static routes.
- Browser interaction is isolated in client components. Search and detail repositories validate
  all Supabase responses with strict schemas before the UI consumes them.
- The browser Supabase client accepts only the two documented `NEXT_PUBLIC_` values. RLS and public
  RPC/table grants remain the actual authorization boundary.
- Geolocation remains in component/reducer memory. The search-return snapshot is short-lived,
  same-tab state and is cleared after consumption or expiry.
- Map code and dormant server/OpenAPI modules are intentionally absent from this artifact.

## Build and serving

`npm run build` writes `out/`. `npm start` serves only ordinary files under that directory on
loopback, rejects traversal and linked-path escapes, supports static route fallbacks, and applies
`X-Content-Type-Options: nosniff`. A hosting platform may serve `out/` directly instead.

This source artifact does not include database schema or deployment automation. A successful build
does not prove that a hosted Supabase project has the required RLS, RPC, or data.
