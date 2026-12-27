/* The site's Worker. Every page and file is served straight from ./dist as static assets;
   this script only runs for /api/* (see run_worker_first in wrangler.jsonc).

   Keep the daily country counts in KV. Never return visitor data to the browser. */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/hello') return hello(request, env);
    return env.ASSETS.fetch(request);
  },
};

async function hello(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const headers = { 'cache-control': 'no-store' };
  const seen = /(?:^|;\s*)hf=1(?:;|$)/.test(request.headers.get('cookie') || '');
  const cc = request.cf?.country || '';
  if (!seen && /^[A-Z]{2}$/.test(cc) && cc !== 'XX') {
    const data = (await env.VISITS.get('countries', 'json')) || { total: 0, c: {} };
    data.c[cc] = (data.c[cc] || 0) + 1;
    data.total += 1;
    await env.VISITS.put('countries', JSON.stringify(data));
    headers['set-cookie'] = 'hf=1; Max-Age=86400; Path=/; Secure; HttpOnly; SameSite=Lax';
  }
  return new Response(null, {status: 204, headers});
}
