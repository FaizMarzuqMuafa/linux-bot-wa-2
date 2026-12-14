import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "binary":
{
  const teks = args.join(' ').trim();
  if (!teks) {
    return conn.sendMessage(m.chat, {
      text: \`- Contoh penggunaan:\\n\${prefix}binary --teks "01001000"\\n\${prefix}binary --binarycode "Hello"\`,
    }, { quoted: m });
  }

  try {
    const bintoteks = teks.startsWith('--teks');
    const tekstobin = teks.startsWith('--binarycode');
    if (!bintoteks && !tekstobin) {
      return conn.sendMessage(m.chat, {
        text: \`- Tentukan mode konversi:\\n--teks (binary ke text)\\n--binarycode (text ke binary)\`,
      }, { quoted: m });
    }
    const input = teks.split(' ').slice(1).join(' ').trim();
    if (!input) {
      return conn.sendMessage(m.chat, { text: 'Masukkan teks/binary yang valid' }, { quoted: m });
    }
    let hsil;
    if (bintoteks) {
      const cb = input.replace(/[^01 ]/g, '');
      if (!cb) throw new Error('Binary code tidak valid');
      const res = await fetch('https://www.magictool.ai/functions/BINARY-TEXT.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0'
        },
        body: \`input=\${encodeURIComponent(cb)}\`
      });
      hsil = await res.text();
      if (!res.ok || !hsil || hsil.includes('error')) {
        throw new Error('API gagal memproses');
      }
    } else {
      const res = await fetch('https://www.magictool.ai/functions/TEXT-BINARY.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0'
        },
        body: \`input=\${encodeURIComponent(input)}\`
      });
      hsil = await res.text();
      if (!res.ok || !hsil || hsil.includes('error')) {
        throw new Error('API gagal memproses');
      }
    }
    await conn.sendMessage(m.chat, { text: hsil }, { quoted: m });
  } catch (error) {
    console.error('Error:', error);
    conn.sendMessage(m.chat, {
      text: \`Gagal mengkonversi: \${error.message}\`,
    }, { quoted: m });
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:binary",
  commands: ["binary"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
