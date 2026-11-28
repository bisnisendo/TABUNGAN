// Selalu ambil versi terbaru; cache hanya dipakai saat offline. Data Supabase tidak disimpan.
const CACHE = 'satu-tujuan-v4';
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salin = r.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || Response.error())));
});
