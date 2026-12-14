const config = require('../../config');
const { findAlbumChildren } = require('../../src/lib/albumCache');
const { AIRich, generateWAMessageFromContent } = require('nakano');

const pluginConfig = {
  name: 'crm',
  alias: ['rawmsg'],
  category: 'owner',
  description: 'Menampilkan objek pesan mentah (raw) dari pesan yang di-reply (atau dari link pesan saluran), diambil dari store Baileys / newsletter API. Bisa juga relay ulang pesannya secara langsung.',
  usage: '.crm (reply pesan) | .crm <link_saluran> | .crm -snip | .crm -normal | .crm -relay',
  example: '.crm !https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w/273',
  isOwner: true,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

// Cocok buat: !https://whatsapp.com/channel/<inviteCode>/<serverId>
// Awalan "!" WAJIB — biar link saluran gak ketuker sama link biasa yang
// mungkin ikut nyangkut di args (misal dari quoted text lain).
// Boleh pakai/gak pakai www., http/https.
const CHANNEL_LINK_REGEX = /^!https?:\/\/(?:www\.)?whatsapp\.com\/channel\/([a-zA-Z0-9]+)(?:\/(\d+))?/i;

function parseChannelArg(args) {
  for (const a of args) {
    const match = a.match(CHANNEL_LINK_REGEX);
    if (match) {
      return {
        inviteCode: match[1],
        serverId: match[2] ? parseInt(match[2], 10) : null,
        raw: a,
      };
    }
  }
  return null;
}

// Item dari newsletterFetchMessages punya bentuk { server_id, message: { key, message, ... } }
// — ID-nya ada di `server_id` (snake_case), bukan di `message.key.id`.
// Pola ini dipastikan jalan dari upch.js (fetchMsgKeyId).
function resolveServerId(item) {
  if (!item) return null;
  if (item.server_id != null) return String(item.server_id);
  return null;
}

// Ambil 1 pesan spesifik dari channel/saluran berdasarkan invite code + server id
// (angka di akhir link https://whatsapp.com/channel/<code>/<id>).
async function fetchChannelMessage(sock, inviteCode, serverId) {
  if (
    typeof sock.newsletterMetadata !== 'function' ||
    typeof sock.newsletterFetchMessages !== 'function'
  ) {
    throw new Error('sock gak support newsletter API (newsletterMetadata/newsletterFetchMessages gak ada di versi ini).');
  }

  if (!serverId) {
    throw new Error('Link channel-nya gak punya ID pesan (format: .../channel/<code>/<id>).');
  }

  const meta = await sock.newsletterMetadata('invite', inviteCode).catch(() => null);
  if (!meta || !meta.id) {
    throw new Error('Gagal resolve channel dari invite code-nya, link-nya bener gak sih?');
  }

  const channelJid = meta.id;
  const target = String(serverId);

  // Cursor: minta 1 item tepat setelah (serverId - 1).
  let items = await sock
    .newsletterFetchMessages('jid', channelJid, 1, Math.max(serverId - 1, 0))
    .catch(() => []);

  let found = (items || []).find((item) => resolveServerId(item) === target);

  // Fallback: batch lebih lebar kalau strategi utama meleset.
  if (!found) {
    const after = Math.max(serverId - 25, 0);
    items = await sock
      .newsletterFetchMessages('jid', channelJid, 50, after)
      .catch(() => []);
    found = (items || []).find((item) => resolveServerId(item) === target);
  }

  if (!found || !found.message) {
    throw new Error(`Pesan dengan ID ${serverId} gak ketemu di channel ini (mungkin udah dihapus, atau API return urutan yang beda).`);
  }

  // `found.message` adalah WebMessageInfo asli: { key, message, messageTimestamp, ... }
  return { message: found.message, channelJid };
}

function toJsLiteral(value, indent = 4) {
  const pad = ' '.repeat(indent);
  const padIn = ' '.repeat(indent + 4);

  if (value === null) return 'null';
  if (value === undefined) return 'undefined';

  if (value && value.type === 'Buffer' && Array.isArray(value.data)) {
    const b64 = Buffer.from(value.data).toString('base64');
    return `Buffer.from('${b64}', 'base64')`;
  }

  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((v) => padIn + toJsLiteral(v, indent + 4));
    return `[\n${items.join(',\n')}\n${pad}]`;
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) return '{}';
    const lines = keys.map((k) => {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
      return `${padIn}${safeKey}: ${toJsLiteral(value[k], indent + 4)}`;
    });
    return `{\n${lines.join(',\n')}\n${pad}}`;
  }

  return String(value);
}

function buildRelaySnippet(chatId, messageContent, stanzaId) {
  const msgLiteral = toJsLiteral(messageContent, 4);
  return (
    `.eval // Auto-generated relay snippet — nakano (Baileys)\n` +
    `// Chat   : ${chatId}\n` +
    `// Target : ${stanzaId}\n\n` +
    `await sock.relayMessage(\n` +
    `    ${JSON.stringify(chatId)},\n` +
    `    ${msgLiteral},\n` +
    `    {\n` +
    `        messageId: ${JSON.stringify(stanzaId)}\n` +
    `    }\n` +
    `);`
  );
}

function findQuotedMessage(value, path = 'message') {
  if (!value || typeof value !== 'object') return null;

  if (
    value.contextInfo &&
    typeof value.contextInfo === 'object' &&
    value.contextInfo.quotedMessage
  ) {
    return {
      path: `${path}.contextInfo`,
      contextInfo: value.contextInfo,
      quotedMessage: value.contextInfo.quotedMessage,
    };
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = findQuotedMessage(value[i], `${path}[${i}]`);
      if (found) return found;
    }
    return null;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === 'contextInfo') continue;

    const found = findQuotedMessage(child, `${path}.${key}`);
    if (found) return found;
  }

  return null;
}

// ── Diadaptasi dari versi "orang lain": buka bungkus wrapper (ephemeral/
// viewOnce/documentWithCaption) supaya yang di-relay adalah isi pesan
// aslinya, bukan wrapper-nya.
function unwrapMessageContent(content) {
  if (!content || typeof content !== 'object') return content;

  if (content.ephemeralMessage?.message) return unwrapMessageContent(content.ephemeralMessage.message);
  if (content.viewOnceMessage?.message) return unwrapMessageContent(content.viewOnceMessage.message);
  if (content.viewOnceMessageV2?.message) return unwrapMessageContent(content.viewOnceMessageV2.message);
  if (content.viewOnceMessageV2Extension?.message) return unwrapMessageContent(content.viewOnceMessageV2Extension.message);
  if (content.documentWithCaptionMessage?.message) return unwrapMessageContent(content.documentWithCaptionMessage.message);

  return content;
}

// `conversation` (teks polos) gak selalu diterima mulus lewat
// generateWAMessageFromContent, jadi dinormalisasi ke extendedTextMessage
// dulu — sama kayak pola versi "orang lain".
function normalizeForRelay(rawContent) {
  const content = unwrapMessageContent(rawContent);

  if (typeof content?.conversation === 'string') {
    const { conversation, ...rest } = content;
    return { ...rest, extendedTextMessage: { text: conversation } };
  }

  return content;
}

async function relayQuotedMessage(sock, m, raw) {
  const relayContent = normalizeForRelay(raw.message);

  if (!relayContent || typeof relayContent !== 'object' || Object.keys(relayContent).length === 0) {
    throw new Error('Jenis pesan ini belum didukung untuk di-relay.');
  }

  const relayMsg = generateWAMessageFromContent(m.chat, relayContent, {
    userJid: sock.user.id,
    quoted: m,
  });

  await sock.relayMessage(relayMsg.key.remoteJid, relayMsg.message, {
    messageId: relayMsg.key.id,
  });

  return relayMsg;
}

async function handler(m, { sock, args }) {
  try {
    const quoted = m.quoted;
    const channelArg = parseChannelArg(args);

    if (!quoted && !channelArg) {
      return m.reply(
        `╭┈┈⬡「 ᴄʀᴍ 」\n` +
        `│ Reply pesan yang mau dicek, atau kasih link pesan saluran ya~\n` +
        `│ Usage: ${pluginConfig.usage}\n` +
        `│ Contoh: ${pluginConfig.example}\n` +
        `╰┈┈⬡`
      );
    }

    const isSnip = args.includes('-snip');
    const isNormal = args.includes('-normal');
    const isRelay = args.includes('-relay');

    await m.react('🕕');

    let raw = null;
    let source = 'none';

    if (channelArg) {
      // ── Mode saluran: ambil pesannya langsung dari newsletter API,
      // gak butuh reply sama sekali.
      try {
        const { message: chMsg, channelJid } = await fetchChannelMessage(
          sock,
          channelArg.inviteCode,
          channelArg.serverId
        );

        raw = {
          key: chMsg.key || {
            remoteJid: channelJid,
            fromMe: false,
            id: String(channelArg.serverId),
          },
          message: chMsg.message,
          messageTimestamp: chMsg.messageTimestamp,
        };
        source = 'channel';
      } catch (chErr) {
        console.error('[crm.js channel]', chErr);
        await m.react('❌');
        return m.reply(
          `╭┈┈⬡「 ᴄʀᴍ 」\n` +
          `│ Gagal ambil pesan saluran: ${chErr?.message || 'error gak jelas'} 😖\n` +
          `╰┈┈⬡`
        );
      }
    } else {
      const hasStore = !!(sock.store && typeof sock.store.loadMessage === 'function');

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
    }

    if (!raw || !raw.message || Object.keys(raw.message).length === 0) {
      await m.react('❌');
      return m.reply(
        `╭┈┈⬡「 ᴄʀᴍ 」\n` +
        `│ いつき～なかの✨ nggak nemu isi pesannya di store nih 😣\n` +
        `│ (biasanya kejadian kalau reply ke Status/pesan lama\n` +
        `│  sebelum bot terakhir restart)\n` +
        `╰┈┈⬡`
      );
    }

    // ── Mode -relay: relay ulang pesannya secara langsung (bukan cuma
    // generate kode/snippet kayak -snip). Diadaptasi dari versi "orang
    // lain", tapi tetap lewat sock (nakano) & tetap ada fallback store
    // yang udah ada di atas. Berlaku juga buat pesan saluran.
    if (isRelay) {
      try {
        await relayQuotedMessage(sock, m, raw);
        await m.react('✅');
        return m.reply(
          `╭┈┈⬡「 ᴄʀᴍ 」\n` +
          `│ Pesannya udah di-relay ulang~\n` +
          `╰┈┈⬡`
        );
      } catch (relayErr) {
        console.error('[crm.js relay]', relayErr);
        await m.react('❌');
        return m.reply(
          `╭┈┈⬡「 ᴄʀᴍ 」\n` +
          `│ Gagal relay: ${relayErr?.message || 'error gak jelas'} 😖\n` +
          `╰┈┈⬡`
        );
      }
    }

    const metadataKeys = ['senderKeyDistributionMessage', 'messageContextInfo'];

    const type =
      Object.keys(raw.message).find((k) => !metadataKeys.includes(k)) ||
      Object.keys(raw.message)[0];

    const inner = raw.message[type];

    const quotedRaw = findQuotedMessage(raw.message);

    const children = quotedRaw ? 1 : 0;

    let dumpTarget = raw.message;
    let albumInfo = null;

    if (quotedRaw) {
      dumpTarget = {
        message: raw.message,
        quotedMessage: {
          path: quotedRaw.path,
          stanzaId: quotedRaw.contextInfo.stanzaId || null,
          participant: quotedRaw.contextInfo.participant || null,
          remoteJid: quotedRaw.contextInfo.remoteJid || null,
          message: quotedRaw.quotedMessage,
        },
      };
    }

    if (type === 'albumMessage') {
      const chatId = raw.key.remoteJid;
      const parentId = raw.key.id;
      const parentSender = raw.key.fromMe ? 'me' : (raw.key.participant || raw.key.remoteJid);

      const albumChildren = findAlbumChildren(chatId, parentId, parentSender);
      const expectedTotal = (inner.expectedImageCount || 0) + (inner.expectedVideoCount || 0);

      if (albumChildren.length > 0) {
        dumpTarget = albumChildren.map((c) => c.message);
        albumInfo = `${albumChildren.length}/${expectedTotal} media tercache`;
      } else {
        albumInfo = `0/${expectedTotal} media tercache (belum ke-cache / cache miss)`;
      }
    }

    if (isSnip) {
      const snippet = buildRelaySnippet(raw.key.remoteJid, raw.message, raw.key.id);

      const rich = new AIRich(sock)
        .addText(
          `⚡ *Relay Snippet*\n\n` +
          `• Type    : ${type}\n` +
          `• Source  : ${source}\n` +
          `• Chat    : ${raw.key.remoteJid}\n` +
          `• ID      : ${raw.key.id}\n` +
          `• Sender  : ${raw.key.participant || raw.key.remoteJid}\n` +
          `• Children: ${children}` +
          (albumInfo ? `\n• Album   : ${albumInfo}` : ``)
        )
        .addCode('javascript', snippet);

      await rich.send(m.chat, { quoted: m });
      await m.react('✅');
      return;
    }

    if (isNormal) {
      const rawText = JSON.stringify(dumpTarget, null, 2);

      const header =
        `╭┈┈⬡「 ᴄʀᴍ 」\n` +
        `│ Type      : ${type}\n` +
        `│ Source    : ${source}\n` +
        `│ Chat      : ${raw.key.remoteJid}\n` +
        `│ ID        : ${raw.key.id}\n` +
        `│ Sender    : ${raw.key.participant || raw.key.remoteJid}\n` +
        (albumInfo ? `│ Album     : ${albumInfo}\n` : ``) +
        `╰┈┈⬡\n\n`;

      const fullText = header + '```' + rawText + '```';

      if (fullText.length > 60000) {
        await m.react('❌');
        return m.reply(
          `╭┈┈⬡「 ᴄʀᴍ 」\n` +
          `│ Isinya kepanjangan buat teks biasa (${rawText.length} karakter) 😣\n` +
          `│ Pakai mode file (tanpa flag) atau -snip aja ya~\n` +
          `╰┈┈⬡`
        );
      }

      await m.reply(fullText);
      await m.react('✅');
      return;
    }

    const info =
      `╭┈┈⬡「 ɪɴғᴏ 」\n` +
      `│ Type      : ${type}\n` +
      `│ Source    : ${source}\n` +
      `│ Chat      : ${raw.key.remoteJid}\n` +
      `│ ID        : ${raw.key.id}\n` +
      `│ Sender    : ${raw.key.participant || raw.key.remoteJid}\n` +
      `│ Timestamp : ${raw.messageTimestamp || 'N/A'}\n` +
      `│ Children  : ${children}\n` +
      (albumInfo ? `│ Album     : ${albumInfo}\n` : ``) +
      `╰┈┈⬡`;

    const rawText = JSON.stringify(dumpTarget, null, 2);
    const buffer = Buffer.from(rawText, 'utf-8');

    await sock.sendMessage(
      m.chat,
      {
        document: buffer,
        mimetype: 'application/json',
        fileName: `crm_${raw.key.id}.json`,
        caption: info,
      },
      { quoted: m }
    );

    await m.react('✅');
  } catch (err) {
    console.error('[crm.js]', err);
    await m.react('❌');
    return m.reply(
      `╭┈┈⬡「 ᴄʀᴍ 」\n` +
      `│ Aduh, いつき～なかの✨ gagal ambil raw-nya 😖\n` +
      `│ Coba reply pesan lain / cek lagi link-nya deh~\n` +
      `╰┈┈⬡`
    );
  }
}

module.exports = { config: pluginConfig, handler, buildRelaySnippet, toJsLiteral, parseChannelArg };