const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'grouptimer.json');
const TICK_MS = 5000;
const RETRY_MS = 10000;
const MAX_TRIES = 60;

const UNIT_MS = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
const MAX_MS = 7 * UNIT_MS.d;
const CANCEL_WORDS = ['cancel', 'batal', 'off'];
const STATUS_WORDS = ['status', 'cek', 'sisa'];

const ACTIONS = {
    open: {
        setting: 'not_announcement',
        cmd: 'opentime',
        sc: 'ᴏᴘᴇɴᴛɪᴍᴇ',
        verb: 'buka',
        manual: '.open',
        isAlready: announce => !announce,
        alreadyLines:
            `> Grupnya udah \`terbuka\` dari tadi, ya~\n` +
            `> Semua member udah bisa kirim pesan 🌸`,
        doneTitle: `🔓 *ɢʀᴜᴘ ᴅɪʙᴜᴋᴀ~* 🎤✨`,
        doneBody: n => `Waktunya udah habis, いつき～なかの✨ buka grupnya sesuai timer @${n}, ya~`,
        doneAfter: `Sekarang kalian udah bisa chat lagi 💖`
    },
    close: {
        setting: 'announcement',
        cmd: 'closetime',
        sc: 'ᴄʟᴏsᴇᴛɪᴍᴇ',
        verb: 'tutup',
        manual: '.close',
        isAlready: announce => !!announce,
        alreadyLines:
            `> Grupnya udah \`tertutup\` dari tadi, ya~\n` +
            `> Cuma admin yang bisa kirim pesan 🌸`,
        doneTitle: `🔒 *ɢʀᴜᴘ ᴅɪᴛᴜᴛᴜᴘ~* 🎤✨`,
        doneBody: n => `Waktunya udah habis, いつき～なかの✨ tutup grupnya sesuai timer @${n}, ya~`,
        doneAfter: `Sekarang cuma admin yang bisa chat 💖`
    }
};

let store = {};
let lastSock = null;
let lastWarn = 0;
const running = new Set();

const keyOf = (chat, action) => `${action}|${chat}`;

function load() {
    try {
        if (fs.existsSync(FILE)) {
            store = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {};
        }
    } catch (e) {
        console.error('[groupTimer] gagal baca file:', e);
        store = {};
    }
}

function save() {
    try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true });
        const tmp = FILE + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
        fs.renameSync(tmp, FILE);
    } catch (e) {
        console.error('[groupTimer] gagal simpan file:', e);
    }
}

function formatDuration(ms) {
    const parts = [];
    let rest = ms;
    for (const [label, size] of [['hari', UNIT_MS.d], ['jam', UNIT_MS.h], ['menit', UNIT_MS.m], ['detik', UNIT_MS.s]]) {
        const v = Math.floor(rest / size);
        if (v > 0) {
            parts.push(`${v} ${label}`);
            rest -= v * size;
        }
    }
    return parts.join(' ') || '0 detik';
}

function setSock(sock) {
    if (sock && typeof sock.groupSettingUpdate === 'function') lastSock = sock;
}

function getSock() {
    const candidates = [global.sock, global.conn, global.client];
    for (const c of candidates) {
        if (c && typeof c.groupSettingUpdate === 'function') return c;
    }
    return lastSock;
}

function schedule(chat, action, ms, by) {
    const key = keyOf(chat, action);
    const replaced = !!store[key];
    store[key] = { chat, action, by, endAt: Date.now() + ms, createdAt: Date.now(), tries: 0 };
    save();
    return { endAt: store[key].endAt, replaced };
}

function cancel(chat, action) {
    const key = keyOf(chat, action);
    if (!store[key]) return false;
    delete store[key];
    save();
    return true;
}

function get(chat, action) {
    return store[keyOf(chat, action)] || null;
}

async function execute(key, t) {
    const A = ACTIONS[t.action];
    if (!A) {
        delete store[key];
        save();
        return;
    }

    const sock = getSock();
    if (!sock) {
        if (Date.now() - lastWarn > 60000) {
            lastWarn = Date.now();
            console.warn('[groupTimer] sock belum tersedia, nunggu bot connect...');
        }
        return;
    }

    try {
        await sock.groupSettingUpdate(t.chat, A.setting);
    } catch (err) {
        const msg = String(err?.message || err);
        const code = err?.output?.statusCode || err?.data;
        const gone = code === 404 || /item-not-found/i.test(msg);
        const denied = code === 403 || /forbidden|not-authorized/i.test(msg);

        t.tries = (t.tries || 0) + 1;
        console.error(`[groupTimer] gagal ${A.verb} grup ${t.chat} (percobaan ${t.tries}):`, msg);

        if (gone || denied || t.tries >= MAX_TRIES) {
            delete store[key];
            save();
            if (!gone) {
                try {
                    await sock.sendMessage(t.chat, {
                        text:
                            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n` +
                            `> いつき～なかの✨ gagal ${A.verb} grup otomatis.\n` +
                            `> _${msg}_\n\n` +
                            `Gomen ne~ ${A.verb} manual pakai \`${A.manual}\` dulu ya 🌸`
                    });
                } catch (e) {
                    console.error('[groupTimer] gagal kirim pesan error:', e);
                }
            }
            return;
        }

        t.nextTry = Date.now() + RETRY_MS;
        save();
        return;
    }

    const late = Date.now() - t.endAt;
    delete store[key];
    save();
    console.log(`[groupTimer] grup berhasil di-${A.verb}:`, t.chat);

    try {
        const senderNum = String(t.by || '').split('@')[0];
        await sock.sendMessage(t.chat, {
            text:
                `${A.doneTitle}\n\n` +
                `> ${A.doneBody(senderNum)}\n` +
                `> ${A.doneAfter}` +
                (late > 60000 ? `\n\n> _Telat ${formatDuration(late)} karena いつき～なかの✨ sempet offline, gomen ne~_` : ``),
            mentions: t.by ? [t.by] : []
        });
    } catch (e) {
        console.error('[groupTimer] grup udah berubah tapi notif gagal dikirim:', e);
    }
}

async function tick() {
    const now = Date.now();
    for (const [key, t] of Object.entries(store)) {
        if (t.endAt > now) continue;
        if (t.nextTry && t.nextTry > now) continue;
        if (running.has(key)) continue;

        running.add(key);
        try {
            await execute(key, t);
        } catch (e) {
            console.error('[groupTimer] execute error:', e);
        } finally {
            running.delete(key);
        }
    }
}

async function runCommand(action, m, ctx) {
    const A = ACTIONS[action];
    const sock = ctx.sock;
    setSock(sock);
    const prefix = m.prefix || '.';

    try {
        let tokens = [];
        if (Array.isArray(ctx.args)) tokens = ctx.args;
        else if (Array.isArray(m.args)) tokens = m.args;
        else tokens = String(ctx.text ?? m.text ?? '').trim().split(/\s+/);

        const input = tokens
            .map(t => String(t).toLowerCase())
            .find(t => /^\d+[smhd]$/.test(t) || CANCEL_WORDS.includes(t) || STATUS_WORDS.includes(t));

        if (input && CANCEL_WORDS.includes(input)) {
            if (!cancel(m.chat, action)) {
                await m.reply(
                    `⚠️ *ᴀɪ ʙɪɴɢᴜɴɢ ɴɪʜ~* 🎤\n\n` +
                    `> Gak ada timer ${A.verb} grup yang lagi jalan, ya~\n` +
                    `> いつき～なかの✨ gak nemu apa-apa yang perlu dibatalin 🌸`
                );
                return;
            }
            await m.react('✅');
            await m.reply(
                `✅ *ʙᴇʀʜᴀsɪʟ~* 🎤✨\n\n` +
                `> Timer ${A.verb} grup udah いつき～なかの✨ batalin, ya~ 💖`
            );
            return;
        }

        if (input && STATUS_WORDS.includes(input)) {
            const t = get(m.chat, action);
            if (!t) {
                await m.reply(
                    `⚠️ *ᴀɪ ʙɪɴɢᴜɴɢ ɴɪʜ~* 🎤\n\n` +
                    `> Gak ada timer ${A.verb} grup yang lagi jalan, ya~ 🌸`
                );
                return;
            }
            const rem = Math.max(0, t.endAt - Date.now());
            await m.reply(
                `⏳ *sᴛᴀᴛᴜs ᴛɪᴍᴇʀ* 🎤\n\n` +
                `> Grup bakal いつき～なかの✨ ${A.verb} dalam *${formatDuration(Math.ceil(rem / 1000) * 1000)}* lagi, ya~ 💖`
            );
            return;
        }

        if (!input) {
            await m.reply(
                `⏳ *${A.sc}* 🎤\n\n` +
                `> ${A.verb.charAt(0).toUpperCase() + A.verb.slice(1)} grup otomatis sesuai waktu yang kamu mau~\n` +
                `> Contoh: \`${prefix}${A.cmd} 1m\`\n` +
                `> Satuan: \`s\` detik, \`m\` menit, \`h\` jam, \`d\` hari\n` +
                `> Cek sisa waktu: \`${prefix}${A.cmd} status\`\n` +
                `> Batalin: \`${prefix}${A.cmd} cancel\``
            );
            return;
        }

        const match = input.match(/^(\d+)([smhd])$/);
        const amount = parseInt(match[1], 10);
        const ms = amount * UNIT_MS[match[2]];

        if (amount <= 0) {
            await m.reply(
                `⚠️ *ᴀɪ ʙɪɴɢᴜɴɢ ɴɪʜ~* 🎤\n\n` +
                `> Waktunya harus lebih dari 0 dong, ya~ 🌸`
            );
            return;
        }

        if (ms > MAX_MS) {
            await m.reply(
                `⚠️ *ᴀɪ ʙɪɴɢᴜɴɢ ɴɪʜ~* 🎤\n\n` +
                `> Maksimal \`7 hari\` aja ya, kelamaan nanti いつき～なかの✨ lupa~ 🌸`
            );
            return;
        }

        if (A.isAlready(!!m.groupMetadata.announce)) {
            await m.reply(
                `⚠️ *ᴀɪ ʙɪɴɢᴜɴɢ ɴɪʜ~* 🎤\n\n` +
                A.alreadyLines
            );
            return;
        }

        await m.react('🕕');

        const senderJid = m.sender;
        const senderNum = senderJid.split('@')[0];
        const { replaced } = schedule(m.chat, action, ms, senderJid);
        console.log(`[groupTimer] timer ${action} dipasang:`, m.chat, 'selama', ms, 'ms');

        await m.react('✅');
        await m.reply(
            `✅ *ʙᴇʀʜᴀsɪʟ~* 🎤✨\n\n` +
            `> @${senderNum} nyetel timer, grup bakal いつき～なかの✨ ${A.verb} dalam *${formatDuration(ms)}* ya~ 💖` +
            (replaced ? `\n> _Timer sebelumnya いつき～なかの✨ ganti_` : ``) +
            `\n\n╭┈┈⬡「 🎀 ᴘᴇsᴀɴ ᴅᴀʀɪ ᴀɪ 」\n` +
            `┊ Timer tetap jalan walau bot restart~\n` +
            `┊ Cek sisa: \`${prefix}${A.cmd} status\`\n` +
            `┊ Batalin: \`${prefix}${A.cmd} cancel\`\n` +
            `╰┈┈┈┈┈┈┈┈⬡`,
            { mentions: [senderJid] }
        );

    } catch (error) {
        console.error(`[${A.cmd}]`, error);
        await m.react('❌');
        await m.reply(
            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n` +
            `> Gagal nyetel timer ${A.verb} grup.\n` +
            `> _${error.message}_\n\n` +
            `Gomen ne~ coba lagi ya, いつき～なかの✨ tungguin 🌸`
        );
    }
}

// Start scheduler (aman dari hot reload: interval lama dibersihin dulu)
load();
if (global.__groupTimerInterval) clearInterval(global.__groupTimerInterval);
global.__groupTimerInterval = setInterval(() => {
    tick().catch(e => console.error('[groupTimer] tick error:', e));
}, TICK_MS);

module.exports = { runCommand, schedule, cancel, get, setSock, formatDuration };