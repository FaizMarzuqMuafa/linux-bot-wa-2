import { createLegacyCommandPlugin } from './commandPluginRuntime.js';

const COMMAND_TEXT = {
  panelsell: 'Perintah penjualan panel ini diarahkan ke katalog order resmi agar pembayaran, stok, dan status pesanan tercatat.',
  createadmin2: 'Permintaan panel server 2 diarahkan ke katalog order resmi Xeryuu; akun tidak dibuat sebelum transaksi diproses.',
  cadmin2: 'Permintaan admin panel server 2 diarahkan ke katalog order resmi Xeryuu; akun tidak dibuat sebelum transaksi diproses.'
};

export function createPanelStoreCommand(command) {
  const normalized = String(command || '').trim().toLowerCase();
  const description = COMMAND_TEXT[normalized];
  if (!description) throw new TypeError(`Command panel store tidak dikenal: ${normalized}`);
  const source = `
 switch (String(command || '').toLowerCase()) {
 case ${JSON.stringify(normalized)}: {
   if (typeof sendStoreProductSelectionMenu === 'function') return sendStoreProductSelectionMenu('panel', args[0] || 1);
   return true;
 }
 break
 }`;
  return createLegacyCommandPlugin({
    name: `command:${normalized}-xeryuu-store`,
    commands: [normalized],
    delegates: [],
    source,
    fallbackIfUnmatched: false
  });
}
