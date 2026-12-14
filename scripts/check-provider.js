const TIMEOUT_MS = Math.max(2000, Math.min(30000, Number(process.env.XERYUU_PROVIDER_CHECK_TIMEOUT_MS) || 10000));
const samples = [
  ['Nexray Text2Image', 'https://api.nexray.eu.cc/ai/v1/text2image?prompt=A%20simple%20blue%20circle%20on%20a%20plain%20background'],
  ['Nexray Flux v1', 'https://api.nexray.eu.cc/ai/v1/flux?prompt=A%20simple%20blue%20circle%20on%20a%20plain%20background'],
  ['Nexray AI Sologo', 'https://api.nexray.eu.cc/ai/sologo?prompt=A%20simple%20blue%20brand%20logo'],
  ['Nexray Balogo primary (web.id, source script)', 'https://api.nexray.web.id/maker/balogo?text=Xeryuu%20Provider%20Check'],
  ['Nexray Balogo fallback (eu.cc)', 'https://api.nexray.eu.cc/maker/balogo?text=Xeryuu%20Provider%20Check'],
  ['Fast Flux legacy fallback', 'https://fast-flux-demo.replicate.workers.dev/api/generate-image?text=A%20simple%20blue%20circle%20on%20a%20plain%20background'],
  ['FAA API root (connectivity only)', 'https://api-faa.my.id/']
];
function looksLikeImage(bytes) {
  return (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) ||
    (bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
    (bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP');
}
console.log('Xeryuu-MD image/logo provider smoke test');
console.log('Prompt tes bersifat umum; tidak memakai file atau data pribadi.\n');
for (const [name, url] of samples) {
  const started = Date.now();
  try {
    const response = await fetch(url, { headers: { Accept: 'image/png,image/jpeg,image/webp,application/json,*/*' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = response.headers.get('content-type') || 'unknown';
    const bytes = Buffer.from(await response.arrayBuffer());
    let details = `HTTP ${response.status}; type=${type}; bytes=${bytes.length}`;
    if (response.ok && (type.startsWith('image/') || looksLikeImage(bytes))) details += '; image=valid';
    else if (response.ok && type.includes('json')) {
      try { details += `; jsonKeys=${Object.keys(JSON.parse(bytes.toString('utf8'))).slice(0, 8).join(',')}`; }
      catch { details += '; json=invalid'; }
    } else if (bytes.length) details += `; body=${bytes.toString('utf8', 0, Math.min(90, bytes.length)).replace(/\s+/g, ' ')}`;
    console.log(`[${response.ok ? 'HTTP-OK' : 'HTTP-FAIL'}] ${name}: ${details}; ${Date.now() - started}ms`);
  } catch (error) {
    console.log(`[NETWORK-FAIL] ${name}: ${error?.cause?.code || error?.name || 'Error'} — ${String(error?.message || error).slice(0, 180)}; ${Date.now() - started}ms`);
  }
}
console.log('\nHTTP 200 is not sufficient alone: verify that a real image or an image URL is returned.');
