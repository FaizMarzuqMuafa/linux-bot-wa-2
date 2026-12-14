const hsAsset = require('../../src/lib/assets');
const { uploadVerified } = require('../../src/lib/uploader');
const crypto = require('crypto');
const config = require('../../config');
const { getDatabase } = require('../../src/lib/database');
const { generateWAMessageFromContent, generateWAMessage, jidNormalizedUser } = require('nakano');

const pluginConfig = {
    name: 'srt',
    alias: ['shufflereplythumb', 'shufflereply'],
    category: 'owner',
    description: 'Sistem Shuffle Reply Thumb (SRT) untuk reply random image di semua variant',
    usage: '.srt on',
    example: '.srt on',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true
};

if (!global.srtSession) {
    global.srtSession = {};
}

function countShuffleImages() {
    return hsAsset.shuffleList().length;
}

const retry = async (fn, tries = 3) => {
    for (let i = 0; i < tries; i++) {
        try {
            return await fn();
        } catch (e) {
            console.error(`SRT retry ${i + 1}/${tries}:`, e?.message || e);
            if (i === tries - 1) throw e;
            await new Promise(r => setTimeout(r, 1500 * (i + 1)));
        }
    }
};

async function handler(m, { sock, args = [] }) {
    try {
        const db = getDatabase();
        const action = args[0]?.toLowerCase();

        if (!action) {
            await m.reply(
                `╭┈┈⬡ *sɪsᴛᴇᴍ sʀᴛ* ⬡\n` +
                `┊ Kon-いつき～なかの✨~ Kak *${m.pushName}*! 🌸\n` +
                `┊ Sistem *Shuffle Reply Thumb* bikin balasan bot pakai thumbnail acak dari koleksi gambar yang kamu simpan sendiri.\n` +
                `┊\n` +
                `┊ *.srt on* — aktifin shuffle secara global\n` +
                `┊ *.srt off* — matiin, balik ke thumbnail default\n` +
                `┊ *.srt c* — mulai sesi capture gambar baru\n` +
                `┊ *.srt d* — tutup sesi capture\n` +
                `┊ *.srt list* — liat semua koleksi tersimpan\n` +
                `┊ *.srt clean* — buang gambar rusak/kosong\n` +
                `┊ *.srt del* — hapus gambar (reply salah satu dari list)\n` +
                `┊ *.srt replace <no/hash> <url>* — ganti URL gambar by nomor/hash\n` +
                `┊ *.srt replace <url>* — ganti URL gambar yang di-reply\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
            return;
        }

        if (action === 'on') {
            db.setting('srtEnabled', true);
            await m.reply(
                `╭┈┈⬡ *sʀᴛ ᴀᴋᴛɪғ* ⬡\n` +
                `┊ Yay~ fitur SRT sudah nyala global! ⭐\n` +
                `┊ Semua variant reply yang punya thumbnail sekarang bakal nampilin gambar acak dari koleksi shuffle ya Kak~\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else if (action === 'off') {
            db.setting('srtEnabled', false);
            await m.reply(
                `╭┈┈⬡ *sʀᴛ ɴᴏɴᴀᴋᴛɪғ* ⬡\n` +
                `┊ Oke~ shuffle thumbnail dimatiin. Balasan bot balik pakai gambar default bawaan いつき～なかの✨ lagi~ 🌙\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else if (action === 'c' || action === 'capture') {
            global.srtSession[m.chat] = { sender: m.sender, count: 0 };
            const totalImages = countShuffleImages();
            await m.reply(
                `╭┈┈⬡ *sᴇsɪ ᴄᴀᴘᴛᴜʀᴇ ᴅɪᴍᴜʟᴀɪ* ⬡\n` +
                `┊ Kirimin gambar satu-satu ke chat ini ya Kak, nanti いつき～なかの✨ simpen otomatis ke database shuffle~ 📸\n` +
                `┊\n` +
                `┊ Total gambar tersimpan saat ini: *${totalImages}*\n` +
                `┊ Udah selesai kirim? Ketik \`${m.prefix}srt d\` buat nutup sesinya~\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else if (action === 'd' || action === 'done') {
            if (!global.srtSession[m.chat] || global.srtSession[m.chat].sender !== m.sender) {
                return m.reply(
                    `╭┈┈⬡ *ᴋᴏɴ-ᴀɪ~* ⬡\n` +
                    `┊ Kamu gak lagi di dalam sesi capture aktif deh Kak~ 🌸\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }
            const count = global.srtSession[m.chat].count;
            delete global.srtSession[m.chat];
            const totalImages = countShuffleImages();
            await m.reply(
                `╭┈┈⬡ *sᴇsɪ ᴄᴀᴘᴛᴜʀᴇ sᴇʟᴇsᴀɪ* ⬡\n` +
                `┊ Sesinya udah いつき～なかの✨ tutup~ ✅\n` +
                `┊ Gambar baru ditambahin sesi ini: *${count}*\n` +
                `┊ Total keseluruhan di sistem: *${totalImages}*\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else if (action === 'list') {
            const files = hsAsset.shuffleList();
            if (files.length === 0) return m.reply(
                `╭┈┈⬡ *ᴋᴏsᴏɴɢ* ⬡\n` +
                `┊ Koleksi shuffle masih kosong nih Kak, isi URL di config.assets.shuffle atau capture dulu pakai \`${m.prefix}srt c\`~\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );

            await m.reply(
                `╭┈┈⬡ *ᴅᴀғᴛᴀʀ ɢᴀᴍʙᴀʀ sʀᴛ* ⬡\n` +
                `┊ いつき～なかの✨ nemu *${files.length}* gambar tersimpan, lagi nyusun album-nya dulu ya Kak, tunggu bentar~ 💕\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );

            try {
                const buffers = [];
                for (const url of files) {
                    try {
                        buffers.push(await hsAsset.urlBuffer(url));
                    } catch (e) {
                        console.error('SRT list skip (rusak):', url, '-', e?.message || e);
                    }
                }

                if (buffers.length === 0) {
                    return m.reply('❌ *Ara ara~* Semua gambar gagal di-download, cek URL-nya ya~ 🥺');
                }

                const opener = generateWAMessageFromContent(
                    m.chat,
                    {
                        messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                        albumMessage: {
                            expectedImageCount: buffers.length,
                            expectedVideoCount: 0,
                        },
                    },
                    {
                        userJid: jidNormalizedUser(sock.user.id),
                        quoted: m,
                        upload: sock.waUploadToServer,
                    }
                );

                await sock.relayMessage(opener.key.remoteJid, opener.message, {
                    messageId: opener.key.id,
                });

                for (const imgBuffer of buffers) {
                    const msg = await generateWAMessage(opener.key.remoteJid, { image: imgBuffer }, {
                        upload: sock.waUploadToServer,
                    });

                    msg.message.messageContextInfo = {
                        messageSecret: crypto.randomBytes(32),
                        messageAssociation: {
                            associationType: 1,
                            parentMessageKey: opener.key,
                        },
                    };

                    await sock.relayMessage(msg.key.remoteJid, msg.message, {
                        messageId: msg.key.id,
                    });
                }
            } catch (albumErr) {
                console.error('SRT Album Error:', albumErr);
                return m.reply(
                    `╭┈┈⬡ *ᴇʀʀᴏʀ* ⬡\n` +
                    `┊ Waduh, gagal bikin album gambarnya Kak~ 😢\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }
        }
        else if (action === 'clean') {
            const files = hsAsset.shuffleList();
            const bad = [];
            for (const u of files) {
                try { await hsAsset.urlBuffer(u); } catch { bad.push(u); }
            }
            const removed = hsAsset.pruneShuffle(bad);
            await m.reply(
                `╭┈┈⬡ *ʙᴇʀsɪʜ-ʙᴇʀsɪʜ* ⬡\n` +
                `┊ Dicek *${files.length}* gambar, *${bad.length}* rusak\n` +
                `┊ Dihapus dari database: *${removed}*\n` +
                `┊ (URL dari config.assets.shuffle gak ikut dihapus)\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else if (action === 'del' || action === 'delete') {
            const isImage = m.isImage || (m.quoted && m.quoted.isImage);
            if (!isImage) {
                return m.reply(
                    `╭┈┈⬡ *ᴄᴀʀᴀ ʜᴀᴘᴜs* ⬡\n` +
                    `┊ 1. Ketik \`${m.prefix}srt list\` buat liat koleksinya\n` +
                    `┊ 2. Reply salah satu gambar dari album itu pake \`${m.prefix}srt del\`\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }

            await m.react('🕕');
            let buffer;
            try {
                if (m.quoted && m.quoted.isImage) {
                    buffer = await m.quoted.download();
                } else if (m.isImage) {
                    buffer = await m.download();
                }
            } catch (e) {
                return m.reply(
                    `╭┈┈⬡ *ᴇʀʀᴏʀ* ⬡\n` +
                    `┊ Gagal download gambarnya buat dihapus, Kak~\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }

            if (buffer) {
                const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
                if (hsAsset.removeShuffle(hash)) {
                    await m.reply(
                        `╭┈┈⬡ *ʙᴇʀʜᴀsɪʟ* ⬡\n` +
                        `┊ Gambar udah dihapus dari database shuffle~ ✅\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                } else {
                    await m.reply(
                        `╭┈┈⬡ *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ* ⬡\n` +
                        `┊ Gambar ini gak cocok sama hasil capture di database (atau udah kehapus duluan). Kalau gambarnya dari config.assets.shuffle, hapus URL-nya langsung di config.js ya~\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
            }
            await m.react('✅');
        }
        else if (action === 'replace') {
            // ─── .srt replace <nomor> <url> ───────────────────────────────
            // ─── .srt replace <hash> <url> ────────────────────────────────
            // ─── .srt replace <url>  (reply gambar dari album) ───────────

            const param1 = args[1];  // nomor, hash, atau url langsung
            const param2 = args[2];  // url baru (kalau param1 adalah nomor/hash)
            const isQuotedImage = m.quoted && m.quoted.isImage;

            // Mode 1: reply gambar + .srt replace <url_baru>
            if (isQuotedImage && param1 && param1.startsWith('http')) {
                await m.react('🕕');
                let buffer;
                try {
                    buffer = await m.quoted.download();
                } catch (e) {
                    return m.reply(
                        `╭┈┈⬡ *ᴇʀʀᴏʀ* ⬡\n` +
                        `┊ Gagal download gambar yang di-reply~ 😢\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
                const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
                if (!hsAsset.hasShuffle(hash)) {
                    return m.reply(
                        `╭┈┈⬡ *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ* ⬡\n` +
                        `┊ Gambar yang di-reply gak ada di database capture~ Coba dari hasil \`.srt list\` ya Kak~\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
                hsAsset.replaceShuffle(hash, param1);
                await m.react('✅');
                return m.reply(
                    `╭┈┈⬡ *ʙᴇʀʜᴀsɪʟ ᴅɪɢᴀɴᴛɪ* ⬡\n` +
                    `┊ URL gambar berhasil diganti~ ✅\n` +
                    `┊ Hash : \`${hash}\`\n` +
                    `┊ URL baru : ${param1}\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }

            // Mode 2: .srt replace <nomor> <url_baru>
            if (param1 && param2 && /^\d+$/.test(param1)) {
                const idx = parseInt(param1) - 1;
                const list = hsAsset.shuffleList();
                if (idx < 0 || idx >= list.length) {
                    return m.reply(
                        `╭┈┈⬡ *ɴᴏᴍᴏʀ ɪɴᴠᴀʟɪᴅ* ⬡\n` +
                        `┊ Nomor *${param1}* gak ada~ Total gambar sekarang: *${list.length}*\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
                const targetUrl = list[idx];
                const replaced = hsAsset.replaceShuffleByUrl(targetUrl, param2);
                if (!replaced) {
                    return m.reply(
                        `╭┈┈⬡ *ɢᴀɢᴀʟ* ⬡\n` +
                        `┊ Gambar nomor *${param1}* ada di config.assets.shuffle (bukan hasil capture), ganti langsung di config.js ya Kak~\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
                return m.reply(
                    `╭┈┈⬡ *ʙᴇʀʜᴀsɪʟ ᴅɪɢᴀɴᴛɪ* ⬡\n` +
                    `┊ Gambar nomor *${param1}* berhasil diganti~ ✅\n` +
                    `┊ URL lama : ${targetUrl}\n` +
                    `┊ URL baru : ${param2}\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }

            // Mode 3: .srt replace <hash> <url_baru>
            if (param1 && param2 && !param1.startsWith('http')) {
                if (!hsAsset.hasShuffle(param1)) {
                    return m.reply(
                        `╭┈┈⬡ *ʜᴀsʜ ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ* ⬡\n` +
                        `┊ Hash \`${param1}\` gak ada di database~ Cek lagi ya Kak~\n` +
                        `╰┈┈┈┈┈┈┈┈⬡`
                    );
                }
                hsAsset.replaceShuffle(param1, param2);
                return m.reply(
                    `╭┈┈⬡ *ʙᴇʀʜᴀsɪʟ ᴅɪɢᴀɴᴛɪ* ⬡\n` +
                    `┊ URL gambar dengan hash \`${param1}\` berhasil diganti~ ✅\n` +
                    `┊ URL baru : ${param2}\n` +
                    `╰┈┈┈┈┈┈┈┈⬡`
                );
            }

            // Tidak ada parameter valid
            return m.reply(
                `╭┈┈⬡ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ ʀᴇᴘʟᴀᴄᴇ* ⬡\n` +
                `┊ Ada 3 cara:\n` +
                `┊\n` +
                `┊ *1. By nomor:*\n` +
                `┊ \`${m.prefix}srt replace 3 https://...\`\n` +
                `┊\n` +
                `┊ *2. By hash:*\n` +
                `┊ \`${m.prefix}srt replace abc123 https://...\`\n` +
                `┊\n` +
                `┊ *3. Reply gambar:*\n` +
                `┊ Reply gambar dari \`.srt list\`, lalu:\n` +
                `┊ \`${m.prefix}srt replace https://...\`\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        else {
            await m.reply(
                `╭┈┈⬡ *ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟ* ⬡\n` +
                `┊ Perintah lanjutan "${action}" gak いつき～なかの✨ kenal deh~\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }

    } catch (error) {
        console.error('SRT Error:', error);
        await m.reply('❌ *Ehh~* Terjadi kesalahan pada sistem SRT~ 🥺');
    }
}

async function srtAnswerHandler(m, sock) {
    if (!global.srtSession) return false;
    const session = global.srtSession[m.chat];
    if (!session || session.sender !== m.sender) return false;

    if (m.isCommand) return false;

    const isImage = m.isImage || (m.quoted && m.quoted.isImage);
    if (!isImage) return false;

    try {
        await m.react('🕕');
        const target = (m.quoted && m.quoted.isImage) ? m.quoted : m;
        const buffer = await retry(() => target.download());

        if (!buffer || !buffer.length) throw new Error('buffer download kosong');

        const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
        const filename = `srt_${hash}.jpg`;

        if (hsAsset.hasShuffle(hash)) {
            await m.reply('⚠️ Gambar yang sama udah ada di database~');
        } else {
            const hostedUrl = await retry(() => uploadVerified(buffer, filename));
            hsAsset.addShuffle(hostedUrl, hash);
            session.count++;
            await m.reply(
                `╭┈┈⬡ *ᴛᴇʀsɪᴍᴘᴀɴ* ⬡\n` +
                `┊ Gambar berhasil diamankan~ ✅\n` +
                `┊ Total ditambahin sesi ini: *${session.count}*\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            );
        }
        await m.react('✅');
        return true;
    } catch (e) {
        console.error('SRT Capture Error:', e);
        await m.react('❌');
        await m.reply('❌ *Gomen ne~* Gagal mengunduh dan menyimpan gambar~ 🥺');
        return true;
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    srtAnswerHandler
};