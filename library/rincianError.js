

export function rincianError(error, konteks = '') {
  const baris = [];
  if (konteks) baris.push(konteks, '');
  baris.push(`${error?.name || 'Error'}: ${error?.message || String(error)}`);
  if (error?.code) baris.push(`Kode: ${error.code}`);
  if (error?.status || error?.statusCode) baris.push(`Status: ${error.status || error.statusCode}`);
  const stack = String(error?.stack || '').split('\n').slice(1, 8).map(isi => isi.trim()).filter(Boolean);
  if (stack.length) baris.push('', 'Stack:', ...stack);
  const keluaran = String(error?.stderr || '').trim();
  if (keluaran) baris.push('', 'Keluaran proses:', keluaran.slice(-800));
  return baris.join('\n').slice(0, 2800);
}
