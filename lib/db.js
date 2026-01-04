// lib/db.js
import { Redis } from '@upstash/redis';
import { nanoid } from 'nanoid';

// Initialize Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * Create a new short URL
 */
export async function createShortUrl(originalUrl, metadata = {}) {
  const hash = await generateUniqueHash();
  
  const entry = {
    originalUrl,
    clicks: 0,
    createdAt: Date.now(),
    lastAccessed: null,
    metadata: {
      source: 'modernpaciran.sch.id',
      ...metadata,
    },
  };
  
  // FIX: Menggunakan .set dengan option { ex: ... }
  // Data disimpan sebagai object JSON secara otomatis oleh SDK
  await redis.set(`url:${hash}`, entry, { ex: 90 * 24 * 60 * 60 });
  
  // Save mapping for deduplication
  await redis.set(`mapping:${originalUrl}`, hash, { ex: 90 * 24 * 60 * 60 });
  
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://dbpq.my.id';
  
  return {
    hash,
    shortUrl: `${baseUrl}/${hash}`,
    entry
  };
}

/**
 * Get URL entry by hash
 */
export async function getUrl(hash) {
  const data = await redis.get(`url:${hash}`);
  
  // FIX: Upstash SDK otomatis parse JSON.
  // Kita tambahkan pengecekan defensif:
  if (!data) return null;
  return typeof data === 'string' ? JSON.parse(data) : data;
}

/**
 * Get existing hash for a URL (deduplication)
 */
export async function getExistingHash(originalUrl) {
  return await redis.get(`mapping:${originalUrl}`);
}

/**
 * Increment click counter
 */
export async function incrementClicks(hash) {
  const data = await redis.get(`url:${hash}`);
  if (!data) return;
  
  const entry = typeof data === 'string' ? JSON.parse(data) : data;
  entry.clicks += 1;
  entry.lastAccessed = Date.now();
  
  // Update data dan reset expiry time ke 90 hari lagi (agar link aktif terus jika sering diklik)
  await redis.set(`url:${hash}`, entry, { ex: 90 * 24 * 60 * 60 });
}

/**
 * Get statistics for a hash
 */
export async function getStats(hash) {
  return await getUrl(hash); // Re-use function getUrl karena logikanya sama
}

/**
 * Generate unique 8-character hash
 */
async function generateUniqueHash() {
  let hash;
  let attempts = 0;
  
  do {
    hash = nanoid(8);
    attempts++;
    
    if (attempts > 10) {
      hash = Date.now().toString(36).slice(-8);
    }
    // redis.exists mengembalikan 1 jika ada, 0 jika tidak
  } while ((await redis.exists(`url:${hash}`)) === 1);
  
  return hash;
}
