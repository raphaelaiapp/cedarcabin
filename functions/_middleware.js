// _middleware.js — 未到期 slug 404、退役 slug 410，附 noindex/no-store 头；ads.txt 与 /api 直通
import { SCHEDULE } from './schedule.js';

function guardedResponse(status, message) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  // 直通：ads.txt 与 API
  if (path === '/ads.txt' || path.startsWith('/api/')) {
    return next();
  }

  // 仅拦截一级 slug 页：/<slug>/
  const m = path.match(/^\/([a-z0-9-]+)\/?$/);
  if (m && !['', 'index.html'].includes(path)) {
    const slug = m[1];
    const entry = SCHEDULE[slug];
    if (entry) {
      const now = Date.now();
      const due = new Date(entry.publishAt.replace('Z', '+00:00')).getTime() <= now;
      if (entry.retired) {
        return guardedResponse(410, 'This generator has been retired.');
      }
      if (!due) {
        return guardedResponse(404, 'This generator has not been published yet.');
      }
    }
  }

  const res = await next();
  // 正常页面不带 X-Robots-Tag
  if (res && res.headers.has('X-Robots-Tag')) {
    const h = new Headers(res.headers);
    h.delete('X-Robots-Tag');
    return new Response(res.body, { status: res.status, headers: h });
  }
  return res;
}
