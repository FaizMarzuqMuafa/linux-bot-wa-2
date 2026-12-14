/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const CR = require('../../lib/carousel')

module.exports = {
  name: 'carousel', alias: ['cards', 'slidecard', 'carouselbtn'], category: 'main',
  desc: 'Carousel interaktif: kartu foto/video geser + tombol (menu / showcase)',
  run: async ({ sock, m, reply, args, prefix, isCreator, isDev }) => {
    const sub = String(args[0] || '').toLowerCase()
    if (sub === 'cek') {
      const st = CR.status()
      if (!st) return reply('❌ assets/carousel/cards.json tidak terbaca / formatnya salah.')
      return reply(['*CAROUSEL — status media*', ...st.map(s => `${s.no}. ${s.kind === 'video' ? '🎬' : '🖼️'} ${s.file} — ${s.ada ? '✅ ada' : '⚠️ belum ada (pakai kartu art / media bawaan)'}`), '', 'Taruh file di: assets/carousel/'].join('\n'))
    }
    try {
      if (['menu', 'kategori', 'fitur'].includes(sub)) {
        return await CR.send(sock, m, prefix, { cards: CR.categoryCards({ isOwner: !!isCreator, isDev: !!isDev }), title: '𓂀 XERYUU', body: 'Geser untuk lihat semua kategori fitur ➜', footer: 'Tap tombol di bawah kartu' })
      }
      await CR.send(sock, m, prefix)
    } catch (e) {
      console.log('[carousel]', e.stack || e.message)
      reply('❌ Gagal kirim carousel: ' + e.message + '\nCek: ' + prefix + 'carousel cek')
    }
  },
}
