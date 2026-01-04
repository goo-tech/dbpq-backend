// api/shorten/route.js
import { createShortUrl, getExistingHash, getUrl } from '../../lib/db.js';
import { cors, corsHeaders } from '../../lib/middleware.js';

export const config = {
  runtime: 'edge',
};

export default async function handler(request) {
  // 1. Handle CORS Preflight
  if (request.method === 'OPTIONS') {
    return cors(request);
  }

  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders()
        }
      }
    );
  }

  try {
    const { url, metadata = {} } = await request.json();
    
    // Validate URL
    if (!isValidUrl(url)) {
      return new Response(
        JSON.stringify({ error: 'URL tidak valid' }),
        { 
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders()
          }
        }
      );
    }
    
    // Check duplication
    const existingHash = await getExistingHash(url);
    if (existingHash) {
      const existingEntry = await getUrl(existingHash);
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://dbpq.my.id';
      
      return new Response(
        JSON.stringify({
          success: true,
          hash: existingHash,
          shortUrl: `${baseUrl}/${existingHash}`,
          originalUrl: url,
          clicks: existingEntry?.clicks || 0,
          createdAt: existingEntry?.createdAt,
          cached: true
        }),
        { 
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders()
          }
        }
      );
    }
    
    // Add metadata
    const fullMetadata = {
      ...metadata,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent'),
      timestamp: new Date().toISOString()
    };
    
    // Create new
    const { hash, shortUrl } = await createShortUrl(url, fullMetadata);
    
    return new Response(
      JSON.stringify({
        success: true,
        hash,
        shortUrl,
        originalUrl: url,
        clicks: 0,
        createdAt: Date.now()
      }),
      { 
        status: 201,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders()
        }
      }
    );
    
  } catch (error) {
    console.error('Error shortening URL:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders()
        }
      }
    );
  }
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
