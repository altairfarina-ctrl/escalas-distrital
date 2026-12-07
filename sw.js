/* ==========================================================================
   Service Worker — Agenda Distrital (PWA)
   --------------------------------------------------------------------------
   Regra de ouro: o index.html é atualizado a CADA git push (Vercel), então
   ele é sempre pedido à REDE primeiro; o cache só entra como fallback sem
   conexão. Assim ninguém fica preso na versão antiga.
   Os demais arquivos estáticos (ícones, manifest) usam cache-first, pois
   praticamente não mudam.
   As chamadas ao Supabase (API) NUNCA passam por aqui: sempre rede.
   ========================================================================== */

const VERSAO = 'escalas-v1';
const CACHE = `${VERSAO}`;
const SHELL = [
  './',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'favicon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                 // POST/PUT/DELETE: sempre rede

  const url = new URL(req.url);

  // API do Supabase (banco, auth, Edge Function): sempre rede, nada de cache
  if (url.hostname.endsWith('.supabase.co')) return;

  // Navegação (index.html): REDE primeiro, cache só como fallback offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put('./', copia)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./').then((r) => r || Response.error()))
    );
    return;
  }

  // Arquivos estáticos (ícones, manifest): cache primeiro, rede em segundo
  e.respondWith(
    caches.match(req).then((cachado) => {
      if (cachado) return cachado;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
        }
        return res;
      });
    }).catch(() => caches.match(req))
  );
});
