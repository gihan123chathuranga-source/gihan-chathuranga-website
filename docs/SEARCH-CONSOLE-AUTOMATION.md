# Sitemap and Search Console automation

This development change adds a Vercel Cron route that runs once per day (`0 0 * * *`), compatible with the Vercel Hobby plan.

## What it does

1. Expires the cached WordPress posts and categories used by the dynamic sitemap.
2. Revalidates `/sitemap.xml`.
3. Fetches the public sitemap and checks that it returns sitemap XML on the canonical frontend origin (`https://gihanchathuranga.com`).
4. If Google OAuth credentials are configured, refreshes the OAuth access token and submits the sitemap URL using the official Search Console Sitemaps API.

The cron route is protected by `Authorization: Bearer <CRON_SECRET>`. Vercel automatically supplies this header for scheduled invocations when the `CRON_SECRET` environment variable is configured.

## Environment variables

Configure these only in the deployment environment after the development changes have been reviewed and explicitly approved:

- `CRON_SECRET`: random secret with at least 32 characters.
- `GOOGLE_CLIENT_ID`: Google OAuth client ID.
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret.
- `GOOGLE_REFRESH_TOKEN`: refresh token authorized for the Search Console property with the `https://www.googleapis.com/auth/webmasters` scope.
- `GSC_SITE_URL`: Search Console property identifier. For the verified Domain property use `sc-domain:gihanchathuranga.com`. For a URL-prefix property, use its exact registered URL including the trailing slash.

The OAuth user must have permission to manage the selected Search Console property. Do not commit secrets to the repository.

## Important limitations

- Sitemap submission is a discovery/crawl hint, not an indexing guarantee.
- This automation does not use the Google Indexing API.
- URL Inspection can monitor indexing status separately; it is not a general-purpose request-indexing API.
- The daily schedule becomes active only on a Production deployment to the connected Vercel project, after the required environment variables are configured. Preview deployments do not activate Vercel Cron Jobs.
- Until deployment is separately authorized, this remains development code and makes no live requests to Google or the production website.
