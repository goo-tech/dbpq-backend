// api/stats/route.js
import { getStats } from '../../lib/db.js';
import { cors, corsHeaders } from '../../lib/middleware.js';

export const config = {
  runtime: 'edge',
};

export default async function handler(request) {
  // 1. Handle CORS Preflight
  if (request.method === 'OPTIONS') {
    return cors(request);
  }

  try {
    // FIX: Parsing URL lebih aman
    const url = new URL(request.url);
    // Hapus trailing slash jika ada, lalu ambil segmen terakhir
    const pathParts = url.pathname.replace(/\/$/, '').split('/');
    const hash = pathParts[pathParts.length - 1];
    
    // Validate hash
    if (!hash || hash.length !== 8) {
      return new Response(
        JSON.stringify({ error: 'Hash harus 8 karakter' }),
        { 
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders(),
          }
        }
      );
    }
    
    const stats = await getStats(hash);
    
    if (!stats) {
      return new Response(
        JSON.stringify({ error: 'URL tidak ditemukan' }),
        { 
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders(),
          }
        }
      );
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        hash,
        originalUrl: stats.originalUrl,
        clicks: stats.clicks,
        createdAt: stats.createdAt,
        lastAccessed: stats.lastAccessed,
        metadata: stats.metadata
      }),
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders(),
        }
      }
    );
    
  } catch (error) {
    console.error('Error getting stats:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders(),
        }
      }
    );
  }
}
