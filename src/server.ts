const root = new URL('../', import.meta.url);
const files = new Map<string, { path: URL; type: string }>([
  ['/index.html', { path: new URL('index.html', root), type: 'text/html; charset=utf-8' }],
  ['/styles.css', { path: new URL('styles.css', root), type: 'text/css; charset=utf-8' }],
  ['/browser.js', { path: new URL('../dist/browser.js', import.meta.url), type: 'text/javascript; charset=utf-8' }],
]);

const server = Bun.serve({
  port: 3000,
  async fetch(request) {
    const url = new URL(request.url);
    const file = files.get(url.pathname === '/' ? '/index.html' : url.pathname);
    if (!file) return new Response('Not found', { status: 404 });

    const content = Bun.file(file.path);
    if (!(await content.exists())) return new Response('Not found', { status: 404 });

    return new Response(content, { headers: { 'Content-Type': file.type } });
  },
});

console.log(`Browser game running at http://localhost:${server.port}`);