const crypto = require('crypto');
const { downloadContentFromMessage } = require('nakano');
const { proto, generateWAMessageFromContent, jidNormalizedUser } = require('nakano');
const { findAlbumChildren } = require('../../src/lib/albumCache');
const { buildRelaySnippet } = require('./crm');
const config = require('../../config');

// Baileys resmi + fork-fork lain yang keinstall — dipake khusus buat kasus
// proto yang belum/gak didukung fork nakano (misal poll+image). Cuma buat
// BIKIN message object-nya; pengirimannya tetep lewat `sock` (sesi nakano)
// yang lagi aktif, gak bikin koneksi/sesi WA baru.
function tryRequire(name) {
  try {
    return require(name);
  } catch (e) {
    return null;
  }
}

const baileysLibs = {
  baileys: tryRequire('baileys'),
  whiskeysockets: tryRequire('@whiskeysockets/baileys'),
  vreden: tryRequire('@vreden/baileys'),
};

let officialBaileys = baileysLibs.baileys; // default, biar kode lama gak rusak

const pluginConfig = {
  name: 'relaymsg',
  alias: ['rlm'],
  category: 'owner',
  description: 'Relay ulang sebuah raw message JSON (hasil .crm/.cat) ATAU snippet kode relay (auto-detect) ke chat saat ini. -back buat cuma minta raw + snippet eval-nya aja.',
  usage: '.relaymsg (reply hasil .crm/.cat, atau snippet kode relayMessage) | .relaymsg -back (reply pesan apapun)',
  example: '.relaymsg -back',
  isOwner: true,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

// Nyoba parse langsung dulu, baru fallback ke fence code block.
// Fence-nya di-anchor ke awal & akhir teks (^...$) biar gak ke-trigger
// backtick liar yang ada di TENGAH konten (misal quoted text WA yang
// pake format monospace ```). Language tag di fence dibikin generik
// (bukan cuma "json") biar nerima ```js, ```html, ```txt, ```md, dll.
function extractJson(text) {
  if (!text) return null;
  const trimmed = text.trim();

  try {
    return JSON.parse(trimmed);
  } catch {}

  const fenceMatch = trimmed.match(/^```[a-zA-Z0-9]*\s*\n?([\s\S]*?)\n?```$/i);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1]);
    } catch {}
  }

  return null;
}

// ── Smart detection: kalau extractJson() gagal, cek apakah teksnya
// "kelihatan" seperti kode JS (bukan JSON) yang manggil relayMessage(...).
// Ini nangkep kasus snippet hasil generate poll/album yang mestinya
// dijalanin kayak .eval, bukan di-parse sebagai JSON.
//
// FIX: sebelumnya syaratnya HARUS ada salah satu dari const/let/var/await/
// return DI SAMPING relayMessage(...). Itu bikin snippet yang cuma manggil
// langsung `sock.relayMessage(...)` / `conn.relayMessage(...)` sebagai
// statement polos (tanpa assignment/await/return di depannya) gagal
// kedetect, padahal itu jelas-jelas kode relay yang valid. Sekarang
// ditambahin jalur kedua: kalau ada pola `sock.relayMessage(` atau
// `conn.relayMessage(` langsung, itu juga dianggap kode.
function looksLikeRelayCode(text) {
  const relayCall = /\brelayMessage\s*\(/.test(text);
  const explicitDeclare = /\b(const|let|var|await|return)\b/.test(text);
  const directSockCall = /\b(sock|conn)\.relayMessage\s*\(/.test(text);

  // Pola umum kode owner-eval: manggil method sock/conn apapun,
  // atau pake helper Baileys yang di-inject (prepareWAMessageMedia,
  // downloadContentFromMessage, generateWAMessageFromContent), atau
  // akses m.quoted/m.reply — ini semua ciri khas snippet kode, bukan
  // data JSON, meski gak selalu ada kata relayMessage di dalamnya.
  const looksLikeJsCode =
    /\b(sock|conn)\.\w+\s*\(/.test(text) ||
    /\b(prepareWAMessageMedia|downloadContentFromMessage|generateWAMessageFromContent)\s*\(/.test(text) ||
    (/\bm\.(quoted|reply|chat)\b/.test(text) && explicitDeclare);

  return relayCall || directSockCall || looksLikeJsCode;
}

// Eksekusi snippet sebagai kode async, dengan `conn` di-alias ke `sock`
// otomatis — biar snippet dari base bot manapun (yang variabelnya conn
// ATAU sock) sama-sama jalan tanpa perlu diedit manual dulu.
async function runAsRelayCode(rawText, m, sock) {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  const fenceMatch = rawText.trim().match(/^```[a-zA-Z0-9]*\s*\n?([\s\S]*?)\n?```$/i);
  const code = fenceMatch ? fenceMatch[1] : rawText;

  const { prepareWAMessageMedia } = require('nakano');

  const fn = new AsyncFunction(
    'm', 'sock', 'conn',
    'generateWAMessageFromContent', 'jidNormalizedUser', 'proto', 'crypto',
    'prepareWAMessageMedia', 'downloadContentFromMessage',
    'baileys', 'libs',
    code
  );
  return fn(
    m, sock, sock,
    generateWAMessageFromContent, jidNormalizedUser, proto, crypto,
    prepareWAMessageMedia, downloadContentFromMessage,
    officialBaileys, baileysLibs
  );
}

// Agnostic soal mimetype — dokumen apapun (application/json, text/javascript,
// text/html, text/plain, text/markdown, dll) didownload & dibaca sebagai
// UTF-8 string apa adanya. Validasi "ini JSON valid atau bukan" baru
// dicek belakangan lewat extractJson().
async function getRawTextFromQuoted(quoted) {
  if (!quoted) return null;

  if (quoted.text) return quoted.text;

  const docMsg =
    (quoted.message && quoted.message.documentMessage) ||
    quoted.documentMessage ||
    null;

  if (docMsg) {
    try {
      const stream = await downloadContentFromMessage(docMsg, 'document');
      let buffer = Buffer.from([]);
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk]);
      }
      return buffer.toString('utf-8');
    } catch (e) {
      console.error('[relaymsg.js] gagal download dokumen quoted', e);
      return null;
    }
  }

  return null;
}

function toContent(rawContent) {
  try {
    return proto.Message.fromObject(rawContent);
  } catch {
    return rawContent;
  }
}

async function relayOne(sock, chat, rawContent) {
  const content = toContent(rawContent);
  const messageId = crypto.randomBytes(8).toString('hex').toUpperCase();
  await sock.relayMessage(chat, content, { messageId });
}

async function relayAlbum(sock, chat, rawContents) {
  const imageCount = rawContents.filter((c) => c.imageMessage).length;
  const videoCount = rawContents.filter((c) => c.videoMessage).length;

  const opener = generateWAMessageFromContent(
    chat,
    {
      messageContextInfo: { messageSecret: crypto.randomBytes(32) },
      albumMessage: {
        expectedImageCount: imageCount,
        expectedVideoCount: videoCount
      }
    },
    {
      userJid: jidNormalizedUser(sock.user.id),
      upload: sock.waUploadToServer
    }
  );

  await sock.relayMessage(opener.key.remoteJid, opener.message, {
    messageId: opener.key.id
  });

  let sentCount = 0;

  for (const rawContent of rawContents) {
    try {
      const content = toContent(rawContent);
      content.messageContextInfo = {
        messageSecret: crypto.randomBytes(32),
        messageAssociation: {
          associationType: 1,
          parentMessageKey: opener.key
        }
      };
      const messageId = crypto.randomBytes(8).toString('hex').toUpperCase();
      await sock.relayMessage(opener.key.remoteJid, content, { messageId });
      sentCount++;
    } catch (e) {
      console.error('[relaymsg.js] gagal relay salah satu item album', e);
    }
  }

  return sentCount;
}

function isAllMedia(items) {
  return items.length > 1 && items.every((item) => {
    const c = item && item.message && typeof item.message === 'object' ? item.message : item;
    return c && (c.imageMessage || c.videoMessage);
  });
}

// Load raw message object dari store (fallback ke contextInfo quoted),
// sama pola kayak crm.js. Dipakai khusus buat mode -back.
async function loadRawFromQuoted(sock, m, quoted) {
  const hasStore = !!(sock.store && typeof sock.store.loadMessage === 'function');

  let raw = null;
  let source = 'none';

  if (hasStore) {
    raw = await sock.store.loadMessage(m.chat, quoted.id).catch(() => null);
    if (raw) source = 'store';
  }

  if (!raw || !raw.message || Object.keys(raw.message).length === 0) {
    if (quoted.message && Object.keys(quoted.message).length > 0) {
      raw = {
        key: {
          remoteJid: m.chat,
          fromMe: quoted.key?.fromMe ?? false,
          id: quoted.id,
          participant: quoted.key?.participant || quoted.sender,
        },
        message: quoted.message,
      };
      source = 'contextInfo';
    }
  }

  return { raw, source };
}

// Mode -back: reply pesan APAPUN (bukan hasil .crm/.cat), lalu balikin
// raw JSON-nya + kode eval snippet buat relay ulang. Beda sama -relay
// di crm.js yang langsung eksekusi — ini cuma nampilin, gak ngirim apa2.
async function handleBack(m, sock) {
  const quoted = m.quoted;

  if (!quoted) {
    return m.reply(
      `╭┈┈⬡「 ʀᴜɴ 」\n` +
      `│ Reply pesan yang mau diambil raw + snippet-nya dulu ya~\n` +
      `│ Usage: .relaymsg -back\n` +
      `╰┈┈⬡`
    );
  }

  await m.react('🕕');

  const { raw, source } = await loadRawFromQuoted(sock, m, quoted);

  if (!raw || !raw.message || Object.keys(raw.message).length === 0) {
    await m.react('❌');
    return m.reply(
      `╭┈┈⬡「 ʀᴜɴ 」\n` +
      `│ いつき～なかの✨ nggak nemu isi pesannya di store nih 😣\n` +
      `│ (biasanya kejadian kalau reply ke Status/pesan lama\n` +
      `│  sebelum bot terakhir restart)\n` +
      `╰┈┈⬡`
    );
  }

  const rawJson = JSON.stringify(raw.message, null, 2);
  const snippet = buildRelaySnippet(raw.key.remoteJid, raw.message, raw.key.id);

  const header =
    `╭┈┈⬡「 ʀᴜɴ 」\n` +
    `│ Source : ${source}\n` +
    `│ Chat   : ${raw.key.remoteJid}\n` +
    `│ ID     : ${raw.key.id}\n` +
    `╰┈┈⬡\n\n`;

  const bodyJson = '```json\n' + rawJson + '\n```\n\n';
  const bodyCode = '```javascript\n' + snippet + '\n```';
  const fullText = header + bodyJson + bodyCode;

  // Kalau kepanjangan buat teks biasa, raw-nya dikirim sbg dokumen json,
  // snippet-nya tetep di caption/teks.
  if (fullText.length > 60000) {
    const buffer = Buffer.from(rawJson, 'utf-8');
    await sock.sendMessage(
      m.chat,
      {
        document: buffer,
        mimetype: 'application/json',
        fileName: `rlm_${raw.key.id}.json`,
        caption: header + bodyCode,
      },
      { quoted: m }
    );
  } else {
    await m.reply(fullText);
  }

  await m.react('✅');
}

async function handler(m, { sock, args }) {
  try {
    if (args.includes('-back')) {
      return handleBack(m, sock);
    }

    const quoted = m.quoted;

    if (quoted && quoted.type === 'albumMessage') {
      const chatId = quoted.key?.remoteJid || m.chat;
      const parentId = quoted.id;
      const parentSender = quoted.key?.fromMe ? 'me' : (quoted.key?.participant || quoted.sender);

      const albumChildren = findAlbumChildren(chatId, parentId, parentSender);

      if (albumChildren.length > 0) {
        await m.react('🕕');

        const rawContents = albumChildren.map((item) => item.message);
        let sentCount;

        if (isAllMedia(rawContents.map((c) => ({ message: c })))) {
          sentCount = await relayAlbum(sock, m.chat, rawContents);
        } else {
          sentCount = 0;
          for (const content of rawContents) {
            try {
              await relayOne(sock, m.chat, content);
              sentCount++;
            } catch (e) {
              console.error('[relaymsg.js] gagal relay salah satu item album', e);
            }
          }
        }

        if (sentCount > 0) {
          await m.react('✅');
        } else {
          await m.react('❌');
          await m.reply(
            `╭┈┈⬡「 ʀᴜɴ 」\n` +
            `│ Ketemu ${albumChildren.length} item di album, tapi semuanya gagal direlay 😖\n` +
            `╰┈┈⬡`
          );
        }
        return;
      } else {
        await m.react('❌');
        return m.reply(
          `╭┈┈⬡「 ʀᴜɴ 」\n` +
          `│ Ini card album, tapi belum ke-cache di img2sp 😣\n` +
          `│ (album cuma ketangkep kalau masuk SELAGI bot lagi nyala)\n` +
          `╰┈┈⬡`
        );
      }
    }

    const rawText = (await getRawTextFromQuoted(quoted)) || m.text;

    if (!rawText) {
      return m.reply(
        `╭┈┈⬡「 ʀᴜɴ 」\n` +
        `│ Reply hasil .crm/.cat, atau snippet kode relay, dulu ya~\n` +
        `│ Usage: ${pluginConfig.usage}\n` +
        `╰┈┈⬡`
      );
    }

    const parsed = extractJson(rawText);

    // ── Bukan JSON valid → cek apakah ini snippet kode (relayMessage(...))
    // yang mestinya dieksekusi langsung, bukan diparse sebagai data.
    if (!parsed || typeof parsed !== 'object') {
      if (looksLikeRelayCode(rawText)) {
        await m.react('🕕');
        try {
          const result = await runAsRelayCode(rawText, m, sock);
          await m.react('✅');
          return m.reply(
            `╭┈┈⬡「 ʀᴜɴ 」\n` +
            `│ Kedetect sebagai kode (bukan JSON), dijalanin langsung~\n` +
            (result !== undefined ? `│ Return: ${JSON.stringify(result)}\n` : ``) +
            `╰┈┈⬡`
          );
        } catch (codeErr) {
          console.error('[relaymsg.js] gagal eksekusi sebagai kode', codeErr);
          await m.react('❌');
          return m.reply(
            `╭┈┈⬡「 ʀᴜɴ 」\n` +
            `│ Kedetect sebagai kode, tapi gagal dieksekusi 😖\n` +
            `│ ${codeErr?.message || 'error gak jelas'}\n` +
            `╰┈┈⬡`
          );
        }
      }

      return m.reply(
        `╭┈┈⬡「 ʀᴜɴ 」\n` +
        `│ いつき～なかの✨ nggak bisa parse ini nih 😣\n` +
        `│ Bukan JSON valid, dan bukan kode relayMessage(...) juga\n` +
        `╰┈┈⬡`
      );
    }

    await m.react('🕕');

    if (Array.isArray(parsed)) {
      const rawContents = parsed.map((item) =>
        item && item.message && typeof item.message === 'object' ? item.message : item
      );

      let sentCount;

      if (isAllMedia(rawContents.map((c) => ({ message: c })))) {
        sentCount = await relayAlbum(sock, m.chat, rawContents);
      } else {
        sentCount = 0;
        for (const rawContent of rawContents) {
          try {
            await relayOne(sock, m.chat, rawContent);
            sentCount++;
          } catch (e) {
            console.error('[relaymsg.js] gagal relay salah satu item array', e);
          }
        }
      }

      if (sentCount > 0) {
        await m.react('✅');
      } else {
        await m.react('❌');
        await m.reply(
          `╭┈┈⬡「 ʀᴜɴ 」\n` +
          `│ Ketemu ${parsed.length} item, tapi semuanya gagal direlay 😖\n` +
          `╰┈┈⬡`
        );
      }
      return;
    }

    const rawContent = parsed.message && typeof parsed.message === 'object'
      ? parsed.message
      : parsed;

    if (rawContent.albumMessage && !rawContent.imageMessage && !rawContent.videoMessage) {
      await m.react('❌');
      return m.reply(
        `╭┈┈⬡「 ʀᴜɴ 」\n` +
        `│ Ini header album (${rawContent.albumMessage.expectedImageCount || 0} foto, ${rawContent.albumMessage.expectedVideoCount || 0} video), gak ada media buat direlay 😣\n` +
        `│ Album-nya belum tercache — cek dulu bagian populate cache-nya\n` +
        `╰┈┈⬡`
      );
    }

    await relayOne(sock, m.chat, rawContent);

    await m.react('✅');
  } catch (err) {
    console.error('[relaymsg.js]', err);
    await m.react('❌');
    return m.reply(
      `╭┈┈⬡「 ʀᴜɴ 」\n` +
      `│ Gagal relay pesannya 😖\n` +
      `│ Bisa jadi payload-nya udah expired (link media)\n` +
      `│ atau format-nya nggak didukung relayMessage\n` +
      `╰┈┈⬡`
    );
  }
}

module.exports = { config: pluginConfig, handler };