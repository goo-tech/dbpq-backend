// lib/middleware.js

/**
 * Helper untuk menangani preflight request (OPTIONS)
 */
export function cors(request) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

/**
 * Standard Headers untuk CORS
 */
export function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*', // Ubah ke domain spesifik jika ingin lebih ketat
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400', // Browser akan mengingat izin ini selama 24 jam
  };
}
