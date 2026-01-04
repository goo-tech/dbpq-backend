# DBPQ Backend - URL Shortener

Backend service for URL Shortener using Vercel Edge Functions and Upstash Redis.

## Tech Stack
- Vercel Edge Functions
- Upstash Redis
- Nanoid

## API Endpoints
- `POST /api/shorten` - Create short link
- `GET /api/stats/:hash` - Get link statistics
- `GET /:hash` - Redirect to original URL

## Setup
1. Clone repo
2. `npm install`
3. Set environment variables in `.env.local`:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `NEXT_PUBLIC_BASE_URL`
4. Run `vercel dev`
