import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
// ===== DEPS =====
var _axios = (await import('axios')).default;
var _crypto = (await import('node:crypto')).default || (await import('node:crypto'));

var sleep = function(ms) { return new Promise(function(r) { setTimeout(r, ms); }); };

// Fungsi generate UUID v4 (Device ID palsu)
function generateUUID() {
  if (_crypto.randomUUID) return _crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Fungsi nembak API NGL
async function sendNGL(username, message) {
  try {
    var payload = {
      username: username,
      question: message,
      deviceId: generateUUID(),
      gameSlug: "",
      referrer: ""
    };

    // Header browser lengkap biar gak di-flag Cloudflare
    var res = await _axios.post('https://ngl.link/api/submit', payload, {
      headers: {
        'Host': 'ngl.link',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9,id;q=0.8',
        'Content-Type': 'application/json',
        'Origin': 'https://ngl.link',
        'Referer': 'https://ngl.link/' + username,
        'Sec-Ch-Ua': '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin'
      },
      timeout: 10000,
      validateStatus: function (status) {
        return status >= 200 && status < 300; // Terima 2xx aja
      }
    });

    return res.data && res.data.success === true;
  } catch (e) {
    // Log error buat debug (kalau misal kena 429 / 403)
    if (e.response) {
      console.log('NGL Error Status:', e.response.status, e.response.data);
    }
    return false;
  }
}

// ===== ROUTER =====
switch (String(command || '').toLowerCase()) {
case 'nglspam': {
  if (!isCreator) {
    await Reply(mess.owner);
    return true;
  }

  // Format: .nglspam <username> <jumlah> <pesan>
  var args = String(q || '').trim().split(' ');
  var targetUser = args[0];
  var count = parseInt(args[1]);
  var message = args.slice(2).join(' ');

  if (!targetUser || isNaN(count) || !message) {
    await Reply('❌ *Format Salah*\\n\\nGunakan:\\n' + prefix + 'nglspam <username> <jumlah> <pesan>\\n\\nContoh:\\n' + prefix + 'nglspam xnalz 10 Halo bang');
    return true;
  }

  if (count > 100) {
    await Reply('❌ Maksimal 100 per command biar IP VPS lo gak langsung di-banned NGL. Kalau mau lebih, ulangi command-nya.');
    return true;
  }

  await Reply('🚀 *NGL SPAM DIMULAI*\\n\\n🎯 Target: ngl.link/' + targetUser + '\\n🔢 Jumlah: ' + count + 'x\\n💬 Pesan: ' + message + '\\n\\n_Proses berjalan di background..._');

  (async function() {
    var success = 0;
    var failed = 0;

    for (var i = 0; i < count; i++) {
      // JEDA RANDOM 2-5 DETIK (PENTING BANGET BIAR GAK KENA SPAM FILTER)
      var delay = Math.floor(Math.random() * 3000) + 2000;
      await sleep(delay);

      var isSent = await sendNGL(targetUser, message);
      
      if (isSent) {
        success++;
      } else {
        failed++;
      }
    }

    var report = '✅ *NGL SPAM SELESAI* ✅\\n\\n';
    report += '🎯 Target: ' + targetUser + '\\n';
    report += '✔️ Sukses: ' + success + '\\n';
    report += '❌ Gagal (Limit/Filter): ' + failed + '\\n\\n';
    
    if (failed > 0) {
      report += '_Catatan: Kalau gagal, berarti IP VPS lo lagi di-rate-limit sama NGL. Tunggu 10 menit atau pakai Proxy._';
    }

    await conn.sendMessage(m.chat, { text: report }, { quoted: m });
  })();

  return true;
}
default:
  return false;
}
`;

export default createLegacyCommandPlugin({
  name: 'command:nglspam',
  commands: ['nglspam'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});