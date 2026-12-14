const sharp = require('sharp')
const { prepareWAMessageMedia, proto } = require('nakano')
const hsAsset = require('./assets')


const CACHE_TTL = 6 * 60 * 60 * 1000 // 6 jam, media WA bisa kedaluwarsa
const CACHE_MAX = 40 // batas jumlah stiker di cache biar RAM aman

const cache = new Map() // key: "<idBot>|<url>" -> { promise, time }

function botKey(sock) {
    return String(sock.user?.id || 'main').split(':')[0].split('@')[0]
}

async function buildSticker(sock, url) {
    const buf = await hsAsset.urlBuffer(url)
    const webp = await sharp(buf)
        .resize(512, 512, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer()
    const media = await prepareWAMessageMedia({ sticker: webp }, { upload: sock.waUploadToServer })
    return media.stickerMessage
}

function getSticker(sock, url) {
    const key = `${botKey(sock)}|${url}`
    const hit = cache.get(key)
    if (hit && Date.now() - hit.time < CACHE_TTL) return { key, promise: hit.promise }

    const promise = buildSticker(sock, url)
    cache.set(key, { promise, time: Date.now() })
    promise.catch(() => cache.delete(key))

    // buang yang paling lama kalau kebanyakan
    while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value)

    return { key, promise }
}

async function reactSticker(m, sock, db) {
    try {
        if (!m?.key?.id || m.isChannel) return

        // saklar global (owner)
        if (db.setting('stikerReact') === false) return

        // saklar per grup (admin) + premium per grup (owner)
        let premium = false
        if (m.isGroup) {
            const g = db.getGroup(m.chat) || {}
            if (g.reactcmd === 'off') return
            premium = g.reactcmdPrem === 'on'
        }

        const list = hsAsset.shuffleList()
        if (!list.length) return // koleksi SRT kosong, skip

        // coba sampai 2 gambar acak (kalau yang pertama rusak/gagal)
        let stickerMessage = null
        for (let i = 0; i < 2 && !stickerMessage; i++) {
            const url = list[Math.floor(Math.random() * list.length)]
            const { key, promise } = getSticker(sock, url)
            try {
                stickerMessage = await promise
            } catch (e) {
                cache.delete(key)
                console.error('[cmdReactSticker] gambar gagal:', url, '-', e.message)
            }
        }
        if (!stickerMessage) return

        // mode premium: salin stiker dari cache lalu tambah flag premium
        if (premium) {
            stickerMessage = proto.Message.StickerMessage.fromObject({
                ...stickerMessage,
                isAvatar: false,
                isAiSticker: true,
                premium: 1,
                isLottie: false,
                stickerSentTs: Date.now()
            })
        }

        await sock.relayMessage(
            m.chat,
            {
                stickerMessage,
                messageContextInfo: {
                    messageAssociation: {
                        associationType: 11,
                        parentMessageKey: {
                            remoteJid: m.chat,
                            fromMe: !!m.key.fromMe,
                            id: m.key.id,
                            ...(m.isGroup ? { participant: m.key.participant || m.sender } : {})
                        }
                    }
                }
            },
            {}
        )
    } catch (e) {
        console.error('[cmdReactSticker]', e.message)
    }
}

module.exports = { reactSticker }