// Cloudflare Pages Function: POST /api/rfq-upload
// Stores RFQ attachments in an R2 bucket bound as RFQ_FILES and returns
// unguessable links that go into the RFQ email. Set-up steps are in README.md.

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = /\.(png|jpe?g|webp|heic|gif|pdf|xlsx?|csv|docx?)$/i;
// Browsers send these (or nothing) for the extensions above; anything else is refused.
const ALLOWED_TYPES = new Set([
  '',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/gif',
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'application/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream',
]);
// Whole request cap: five files at the per-file limit plus form overhead.
const MAX_REQUEST_BYTES = MAX_FILES * MAX_BYTES + 64 * 1024;

/** Only accept uploads posted by this site's own pages (same origin as the function). */
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Uploads are only accepted from this website.' }, 403);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_REQUEST_BYTES) return json({ error: 'Upload is too large.' }, 413);
  if (!env.RFQ_FILES) return json({ error: 'Uploads are not configured yet.' }, 503);

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Expected a multipart form.' }, 400);
  }

  const ref = String(form.get('ref') || 'MX').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20) || 'MX';
  const files = form.getAll('files').filter((f) => typeof f === 'object' && f && 'arrayBuffer' in f);
  if (!files.length) return json({ error: 'No files.' }, 400);
  if (files.length > MAX_FILES) return json({ error: `Up to ${MAX_FILES} files.` }, 400);

  const out = [];
  const day = new Date().toISOString().slice(0, 10);
  // Check every file before storing any, so a bad file never leaves orphans behind.
  for (const file of files) {
    if (file.size > MAX_BYTES) return json({ error: `${file.name} is over 10 MB.` }, 400);
    if (!ALLOWED.test(file.name)) return json({ error: `${file.name} is not an allowed file type.` }, 400);
    if (!ALLOWED_TYPES.has((file.type || '').toLowerCase())) return json({ error: `${file.name} is not an allowed file type.` }, 400);
  }
  for (const file of files) {
    const safe = file.name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-80);
    const key = `${day}/${ref}/${crypto.randomUUID()}-${safe}`;
    await env.RFQ_FILES.put(key, file.stream(), {
      httpMetadata: { contentType: file.type || 'application/octet-stream' },
      customMetadata: { originalName: file.name, ref },
    });
    out.push({ name: file.name, url: `/api/rfq-file/${key.split('/').map(encodeURIComponent).join('/')}` });
  }
  return json({ files: out });
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
