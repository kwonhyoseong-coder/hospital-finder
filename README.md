# Hospital Finder public static app

This directory is the reviewed static web-source artifact. It is intentionally smaller than the
private development repository.

## Local verification

1. Run `npm ci`.
2. Run `npm run format:check`, `npm test`, `npm run typecheck`, `npm run lint`, and
   `npm run build`. These offline source/build checks need no credentials.
3. Run `npm start` to serve the generated `out/` directory on loopback.

To exercise search/detail against an explicitly approved development Supabase project, copy
`.env.example` to `.env.local` and supply only its public URL and anonymous key. This is not needed
for the offline verification commands and must not point at Production.

Never add service-role keys, provider keys, database passwords, private environment files, ETL
tools, database migrations, or deployment credentials. A successful local build does not approve
or execute publication.

## Copyright and reuse policy

Hospital Finder's original source code remains copyrighted by its applicable rights holder. Public
repository visibility does not, by itself, grant an MIT, Apache, GPL, or other open-source license.
The exact legal name to use for the rights holder remains a PO confirmation item and is not guessed
here. GitHub-hosted viewing and forking remain subject to the permissions in the
[GitHub Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service),
which are separate from a software license granted by the rights holder.

Third-party libraries and other third-party materials remain governed by their own licenses and
required notices. Public-data reuse terms, including source-attribution duties, apply separately
from the copyright policy for this source code. See [the publication policy](docs/publication-policy.md)
and the separately reviewed third-party notices before any public push. No provider archive or
actual hospital dataset is included in this artifact.
