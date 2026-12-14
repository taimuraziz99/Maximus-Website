// Cloudflare Pages Function: GET /api/rfq-file/<key>
// Serves an RFQ attachment from R2. Links are unguessable (UUID in the key)
// and always download rather than render, so the site cannot host web pages.

export async function onRequestGet({ params, env }) {
  if (!env.RFQ_FILES) return new Response('Not configured', { status: 503 });
  const parts = Array.isArray(params.key) ? params.key : [params.key || ''];
  const key = parts.map((p) => decodeURIComponent(p)).join('/');
  const obj = await env.RFQ_FILES.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  const name = (obj.customMetadata && obj.customMetadata.originalName) || key.split('/').pop();
  return new Response(obj.body, {
    headers: {
      'Content-Type': (obj.httpMetadata && obj.httpMetadata.contentType) || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name.replace(/"/g, '')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
