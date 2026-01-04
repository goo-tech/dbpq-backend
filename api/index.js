// api/index.js - Root endpoint
export const config = {
  runtime: 'edge',
};

export default async function handler() {
  return new Response(
    JSON.stringify({
      service: 'DBPQ URL Shortener',
      version: '1.0.0',
      endpoints: {
        shorten: 'POST /api/shorten',
        redirect: 'GET /:hash (8 characters)',
        stats: 'GET /api/stats/:hash'
      },
      documentation: 'https://github.com/your-repo/dbpq-backend'
    }),
    { 
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    }
  );
}