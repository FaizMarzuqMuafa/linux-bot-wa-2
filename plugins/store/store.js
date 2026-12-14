import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "store":
{
    const menuText =
        \`🛍️ XERYUU DIGITAL STORE\\n\\n\` +
        \`Pilih kategori dari menu pilihan di bawah untuk membuka katalog.\\n\\n\` +
        \`📱 NOKOS • Nomor virtual & OTP\\n\` +
        \`🎮 TOP UP • Free Fire, Mobile Legends, Roblox\\n\` +
        \`🖥️ PANEL • Paket server Pterodactyl\\n\` +
        \`🤖 JADIBOT • Bot WhatsApp pribadi\\n\` +
        \`👥 SEWA BOT • Pilihan sewa bot\\n\` +
        \`📦 KATALOG • Semua produk dan stok\\n\` +
        \`💳 DEPOSIT • Isi saldo wallet\\n\\n\` +
        \`Harga dan stok mengikuti katalog/provider. Invoice baru dianggap lunas setelah pembayaran terverifikasi.\`

    return sendWaListMenu({
        text: menuText,
        title: 'Pilih layanan',
        artworkKey: 'store',
        footer: 'Xeryuu Store • Digital services',
        sections: [{ title: 'Layanan tersedia', rows: [
            { title: '📱 NOKOS / OTP', description: 'Nomor virtual dan layanan SMS', id: \`\${prefix}nokos\` },
            { title: '🎮 Top Up Game', description: 'Lihat harga dan pilih nominal', id: \`\${prefix}topup\` },
            { title: '🖥️ Panel Pterodactyl', description: 'RAM, paket, harga, dan stok', id: \`\${prefix}panelmenu\` },
            { title: '🤖 JadiBot', description: 'Pilih durasi paket Jadibot', id: \`\${prefix}jadibotmenu\` },
            { title: '👥 Sewa Bot', description: 'Pilih masa aktif sewa bot', id: \`\${prefix}sewabomenu\` },
            { title: '📦 Semua produk', description: 'Buka katalog dan stok produk', id: \`\${prefix}listproduk\` },
            { title: '💳 Deposit saldo', description: 'Isi saldo untuk transaksi', id: \`\${prefix}deposit\` }
        ] }],
        fallbackText: \`\${menuText}\\n\\n\${prefix}nokos • \${prefix}topup • \${prefix}panelmenu • \${prefix}jadibotmenu • \${prefix}sewabomenu • \${prefix}listproduk • \${prefix}deposit\`
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:store",
  commands: ["store"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
