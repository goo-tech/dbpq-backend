// api/[hash]/route.js
import { getUrl, incrementClicks } from '../../lib/db.js';

export const config = {
  runtime: 'edge',
};

export default async function handler(request, context) {
  try {
    // FIX: Ambil hash manual dari URL agar robust di Vercel Edge
    const url = new URL(request.url);
    const hash = url.pathname.split('/').pop();
    
    // Get URL from database
    const urlEntry = await getUrl(hash);
    
    if (!urlEntry) {
      // Return 404 page (Isi HTML sama seperti sebelumnya)
      return new Response(
        `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Link Tidak Ditemukan - DBPQ</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                   text-align: center; padding: 50px; background: #f8fafc; }
            .container { max-width: 500px; margin: 0 auto; }
            h1 { color: #dc2626; }
            .link { background: #e2e8f0; padding: 10px; border-radius: 5px; 
                    font-family: monospace; margin: 20px 0; }
            .btn { display: inline-block; background: #3b82f6; color: white; 
                   padding: 10px 20px; text-decoration: none; border-radius: 5px; 
                   margin-top: 20px; }
          </style>
          <meta http-equiv="refresh" content="5;url=https://www.modernpaciran.sch.id">
        </head>
        <body>
          <div class="container">
            <h1>🔗 Link Tidak Ditemukan</h1>
            <p>Short link <span class="link">${hash}</span> tidak ditemukan atau sudah kadaluarsa.</p>
            <p>Anda akan dialihkan ke <a href="https://www.modernpaciran.sch.id">modernpaciran.sch.id</a> dalam 5 detik.</p>
            <a href="https://www.modernpaciran.sch.id" class="btn">Kembali ke Beranda</a>
          </div>
        </body>
        </html>
        `,
        { 
          status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        }
      );
    }
    
    // FIX: Gunakan context.waitUntil agar redirect terjadi instan
    // User tidak perlu menunggu proses increment ke database selesai.
    if (context && context.waitUntil) {
      context.waitUntil(incrementClicks(hash));
    } else {
      // Fallback jika waitUntil tidak tersedia
      incrementClicks(hash).catch(console.error);
    }
    
    // Redirect to original URL
    return Response.redirect(urlEntry.originalUrl, 301);
    
  } catch (error) {
    console.error('Error redirecting:', error);
    return Response.redirect('https://www.modernpaciran.sch.id', 302);
  }
}
