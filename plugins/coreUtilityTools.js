
export default {
  name: 'core-utility-tools',
  commands: ['listonline', 'scanme'],

  async execute({ command, conn, m, replyV1, reply }) {
    const send = typeof replyV1 === 'function' ? replyV1 : reply;
    if (typeof send !== 'function') return false;

    if (command === 'listonline') {
      if (!m?.isGroup) {
        await send('Perintah ini hanya dapat digunakan di grup.');
        return true;
      }
      try {
        const metadata = await conn.groupMetadata(m.chat);
        const participants = metadata.participants || [];
        await send(`🔍 Memindai status online ${participants.length} anggota grup...\nProses 2 putaran supaya hasilnya akurat, tunggu sebentar ya.`);

        // Privasi akun bot menentukan apa yang bisa dilihat: WhatsApp menyembunyikan status online orang lain
        // dari akun yang menyembunyikan status dirinya sendiri.
        let privacyNote = '';
        try {
          const privacy = await conn.fetchPrivacySettings?.(true);
          const lastSeen = String(privacy?.last || '').toLowerCase();
          const onlineSetting = String(privacy?.online || '').toLowerCase();
          if (lastSeen && lastSeen !== 'all') {
            privacyNote = '⚠️ "Terakhir dilihat & online" di nomor bot belum diset ke *Semua orang*, jadi WhatsApp menyembunyikan status online orang lain dari bot. Ubah dulu di WhatsApp nomor bot supaya hasilnya lengkap.\n\n';
          } else if (onlineSetting && onlineSetting !== 'all' && onlineSetting !== 'match_last_seen') {
            privacyNote = '⚠️ Pengaturan "Siapa yang dapat melihat saya online" di nomor bot bukan *Sama seperti terakhir dilihat*; hasil bisa tidak lengkap.\n\n';
          }
        } catch {}

        const scan = await globalThis.sharedServices.scanGroupPresence(conn, m.chat, participants);
        if (!scan.online.length) {
          await send(
            '😴 Tidak ada anggota yang terdeteksi online saat ini.\n\n' +
            privacyNote +
            (scan.rateLimited ? '⚠️ WhatsApp sedang membatasi permintaan; coba lagi sekitar 2 menit.\n' : '') +
            'Anggota yang menyembunyikan "terakhir dilihat & online" tidak bisa dideteksi.'
          );
          return true;
        }

        const nameOf = async member => {
          const jid = member.id || member.jid || member.phoneNumber;
          const number = String(member.phoneNumber || member.jid || jid || '').split('@')[0].split(':')[0];
          let name = '';
          try { name = await conn.getName(jid); } catch {}
          name = String(name || member.notify || member.name || '').trim();
          // Nama kosong atau berupa angka LID → tampilkan nomor tanpa @ agar tidak men-tag orang.
          if (!name || /^\d{10,}$/.test(name)) {
            return /^\d{5,15}$/.test(number) ? `+${number}` : 'Anggota';
          }
          return name.replace(/[\r\n]/g, ' ').slice(0, 40);
        };
        const label = { available: '🟢 online', paused: '🟢 online', composing: '✍️ mengetik', recording: '🎙️ merekam' };
        const shown = scan.online.slice(0, 200);
        const rows = [];
        for (let i = 0; i < shown.length; i++) {
          rows.push(`${i + 1}. ${await nameOf(shown[i].member)} — ${label[shown[i].state] || 'online'}`);
        }
        await send(
          `🟢 ANGGOTA ONLINE (${scan.online.length}/${scan.total})\n\n${rows.join('\n')}` +
          (scan.online.length > shown.length ? `\n… dan ${scan.online.length - shown.length} lainnya` : '') +
          (scan.truncated ? `\n\nℹ️ Hanya ${scan.checked} anggota pertama yang dipindai.` : '') +
          (scan.timedOut ? '\n\n⚠️ Waktu pemindaian habis sebelum semua anggota terperiksa; jalankan lagi untuk melengkapi.' : '') +
          (scan.rateLimited ? '\n\n⚠️ Sebagian anggota belum terpindai karena WhatsApp membatasi permintaan; coba lagi sekitar 2 menit.' : '') +
          (scan.unreadable ? `\n\nℹ️ ${scan.unreadable} anggota tidak terbaca statusnya (menyembunyikan \"terakhir dilihat & online\" atau tidak membalas).` : '') +
          (privacyNote ? `\n\n${privacyNote.trim()}` : '')
        );
        return true;
      } catch (error) {
        await send(`❌ Gagal membaca status online: ${String(error?.message || error).slice(0, 180)}`);
        return true;
      }
    }

    if (command === 'scanme') {
      const target = m?.mentionedJid?.[0] || m?.quoted?.sender || m?.sender;
      let targetName = 'Pengguna';
      try { targetName = await conn.getName(target) || targetName; } catch {}
      const pick = array => array[Math.floor(Math.random() * array.length)];
      const progress = value => `${'█'.repeat(Math.floor(value / 10))}${'░'.repeat(10 - Math.floor(value / 10))} ${value}%`;
      await send(
        `🧪 SCANME — MODE HIBURAN\n\n` +
        `Target: ${String(targetName).replace(/[\r\n`]/g, ' ').slice(0, 60)}\n` +
        `Vibe hari ini: ${pick(['Santai', 'Kocak', 'Kreatif', 'Kalem', 'Misterius', 'Ramah', 'Penuh ide'])}\n` +
        `Energi: ${progress(Math.floor(Math.random() * 101))}\n` +
        `Keberuntungan: ${progress(Math.floor(Math.random() * 101))}\n\n` +
        `⚠️ Hasil acak untuk hiburan, bukan hasil pemindaian atau penilaian kepribadian yang nyata.`
      );
      return true;
    }

    return false;
  }
};
