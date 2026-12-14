import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
switch (String(command || '').toLowerCase()) {
case "ttfoto": {
    const inputUrl = String(args[0] || '').trim();
    if (!inputUrl) return replyV1('🎵 *' + tiktokSpacedBold('TIKTOK - PHOTO') + '*\\n\\nContoh: .ttfoto https://vt.tiktok.com/xxxxx');

    let parsed;
    try { parsed = new URL(inputUrl); }
    catch { return replyV1('❌ Link TikTok tidak valid.'); }
    const host = String(parsed.hostname || '').toLowerCase().replace(/^www\\./, '');
    if (!['http:', 'https:'].includes(parsed.protocol) || !(host === 'tiktok.com' || host.endsWith('.tiktok.com'))) {
        return replyV1('❌ Gunakan tautan dari TikTok, misalnya https://vt.tiktok.com/...');
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
    try {
        let result = null;
        try { result = await tiktok2x(inputUrl); } catch (providerError) {
            console.warn('[TTFOTO PRIMARY PROVIDER]', providerError?.message || providerError);
        }
        let photoUrls = Array.isArray(result?.images) ? result.images : [];
        let title = String(result?.title || 'TikTok Photo');
        let author = '';
        let audioUrl = String(result?.music || '').trim();

        if (!photoUrls.length) {
            const scraprResult = await extractScrapr(inputUrl, 'tiktok');
            title = String(scraprResult?.title || title);
            const downloads = Array.isArray(scraprResult?.downloads) ? scraprResult.downloads : [];
            const items = Array.isArray(scraprResult?.items) ? scraprResult.items : [];
            const imageDownloads = downloads.filter(item => {
                const url = String(item?.url || '');
                const hint = [item?.type, item?.filename, item?.quality, url].map(value => String(value || '')).join(' ').toLowerCase();
                return url.startsWith('https://') && /image|photo|slide|picture|\\.(?:png|jpe?g|webp)(?:$|[?#])/.test(hint);
            }).map(item => item.url);
            const imageItems = items.filter(item => {
                const url = String(item?.url || '');
                return url.startsWith('https://') && /image|photo|slide|picture/i.test(String(item?.type || ''));
            }).map(item => item.url);
            photoUrls = [...imageDownloads, ...imageItems];
            author = String(scraprResult?.raw?.author?.nickname || scraprResult?.raw?.author?.name || '');
            if (!audioUrl) {
                const audioItem = downloads.find(item => /audio|\\.mp3(?:$|[?#])|\\.m4a(?:$|[?#])|\\.aac(?:$|[?#])/.test([item?.type, item?.filename, item?.quality, item?.url].map(value => String(value || '')).join(' ').toLowerCase()));
                audioUrl = String(audioItem?.url || '').trim();
            }
        }

        photoUrls = [...new Set(photoUrls.map(value => String(value || '').trim()).filter(value => /^https:\\/\\//i.test(value)))];
        if (!photoUrls.length) throw new Error('Postingan ini tidak mengembalikan daftar foto publik. Pastikan link mengarah ke postingan foto dan dapat diakses.');
        title = title.replace(/[\\r\\n\\u0000-\\u001f]/g, ' ').trim().slice(0, 120) || 'TikTok Photo';
        const photoInfo = (result && !result.error) ? result : { title, author };

        const interactive = proto?.Message?.InteractiveMessage;
        const carouselType = interactive?.CarouselMessage;
        const canCarousel = Boolean(interactive?.fromObject && carouselType?.fromObject &&
            typeof generateWAMessageFromContent === 'function' &&
            typeof prepareWAMessageMedia === 'function' && typeof conn?.waUploadToServer === 'function');
        const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

        // Kirim satu foto biasa, ulangi sampai 3x. true kalau berhasil terkirim.
        const sendSinglePhoto = async (imageUrl, number) => {
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    await conn.sendMessage(m.chat, {
                        image: { url: imageUrl },
                        caption: '📸 Foto ' + number + ' dari ' + photoUrls.length
                    }, { quoted: m });
                    return true;
                } catch (singleError) {
                    console.warn('[TTFOTO FOTO ' + number + ' PERCOBAAN ' + attempt + ']', singleError?.message || singleError);
                    await pause(700 * attempt);
                }
            }
            return false;
        };

        // Satu carousel (maks 10 kartu). Kartu yang gagal diunggah dikembalikan di leftover untuk dikirim sebagai foto biasa.
        const sendPhotoCarousel = async (batch, offset) => {
            const built = [];
            const leftover = [];
            for (let index = 0; index < batch.length; index++) {
                const imageUrl = batch[index];
                const number = offset + index + 1;
                let uploaded = null;
                for (let attempt = 1; attempt <= 2 && !uploaded?.imageMessage; attempt++) {
                    try { uploaded = await prepareWAMessageMedia({ image: { url: imageUrl } }, { upload: conn.waUploadToServer }); }
                    catch (uploadError) { console.warn('[TTFOTO UPLOAD ' + number + ' PERCOBAAN ' + attempt + ']', uploadError?.message || uploadError); }
                }
                if (!uploaded?.imageMessage) { leftover.push({ imageUrl, number }); continue; }
                built.push({
                    imageUrl, number,
                    card: {
                        header: interactive.Header.fromObject({ title: 'Foto ' + number, hasMediaAttachment: true, ...uploaded }),
                        body: interactive.Body.fromObject({ text: 'Foto ' + number + ' dari ' + photoUrls.length }),
                        footer: interactive.Footer.fromObject({ text: 'TikTok Photo • Xeryuu-MD' }),
                        nativeFlowMessage: interactive.NativeFlowMessage.fromObject({
                            buttons: [{ name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: 'Buka Foto', url: imageUrl, merchant_url: imageUrl }) }],
                            messageParamsJson: ''
                        })
                    }
                });
            }
            if (built.length < 2) return { sent: 0, leftover: [...built.map(item => ({ imageUrl: item.imageUrl, number: item.number })), ...leftover].sort((a, b) => a.number - b.number) };
            const botJid = conn?.user?.id || conn?.user?.jid || m.sender;
            const waMessage = await generateWAMessageFromContent(m.chat, {
                viewOnceMessageV2Extension: {
                    message: {
                        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                        interactiveMessage: interactive.fromObject({
                            body: interactive.Body.fromObject({ text: '📸 ' + built.length + ' foto • Geser kartu untuk melihat foto berikutnya.' }),
                            footer: interactive.Footer.fromObject({ text: 'Xeryuu-MD V18 × Sendrich' }),
                            header: interactive.Header.fromObject({ hasMediaAttachment: false }),
                            carouselMessage: carouselType.fromObject({ cards: built.map(item => item.card) })
                        })
                    }
                }
            }, { userJid: botJid, quoted: m });
            if (!waMessage?.message || !waMessage?.key?.id) throw new Error('Payload carousel tidak valid.');
            // Node biz/interactive ditambahkan otomatis oleh relayMessage di baileys vendor.
            // Jangan kirim additionalNodes biz sendiri: node biz ganda membuat klien WhatsApp membuang carousel.
            const relay = await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id });
            if (relay?.tag === 'error' || relay?.attrs?.type === 'error') throw new Error('WhatsApp menolak carousel foto.');
            return { sent: built.length, leftover };
        };

        // Semua foto wajib terkirim. Dibagi rata ke beberapa carousel (maks 10 kartu per carousel),
        // contoh 11 foto jadi 6+5 supaya tidak ada satu foto yang tertinggal sendirian.
        const totalPhotos = photoUrls.length;
        const chunkCount = Math.ceil(totalPhotos / 10);
        const chunkSize = Math.ceil(totalPhotos / chunkCount);
        let delivered = 0;
        const failedNumbers = [];
        for (let offset = 0; offset < totalPhotos; offset += chunkSize) {
            const batch = photoUrls.slice(offset, offset + chunkSize);
            let pending = batch.map((imageUrl, index) => ({ imageUrl, number: offset + index + 1 }));
            if (canCarousel && batch.length >= 2) {
                try {
                    const outcome = await sendPhotoCarousel(batch, offset);
                    delivered += outcome.sent;
                    pending = outcome.leftover;
                } catch (carouselError) { console.warn('[TTFOTO CAROUSEL FALLBACK]', carouselError?.message || carouselError); }
            }
            for (const item of pending) {
                if (await sendSinglePhoto(item.imageUrl, item.number)) delivered++;
                else failedNumbers.push(item.number);
            }
            if (offset + chunkSize < totalPhotos) await pause(600);
        }
        if (!delivered) throw new Error('Foto ditemukan, tetapi gagal dikirim ke WhatsApp.');
        if (failedNumbers.length) {
            await replyV1('⚠️ ' + failedNumbers.length + ' foto gagal terkirim setelah 3x percobaan: nomor ' + failedNumbers.join(', ') + '.');
        }

        // Urutan kirim: 1) foto/carousel, 2) caption/info postingan, 3) audio.
        // Caption dikirim setelah semua foto (gagal kirim caption tidak membatalkan audio).
        try {
            await conn.sendMessage(m.chat, { text: formatTikTokInfo(photoInfo, 'TIKTOK - PHOTO') }, { quoted: m });
        } catch (captionError) {
            console.warn('[TTFOTO CAPTION]', captionError?.message || captionError);
        }

        // Lagu/suara dari postingan foto dikirim paling akhir, setelah caption (gagal kirim audio tidak membatalkan foto).
        try {
            if (!audioUrl) {
                const audioProbe = await extractScrapr(inputUrl, 'tiktok').catch(() => null);
                const audioItem = (Array.isArray(audioProbe?.downloads) ? audioProbe.downloads : []).find(item => /audio|\\.mp3(?:$|[?#])|\\.m4a(?:$|[?#])|\\.aac(?:$|[?#])/.test([item?.type, item?.filename, item?.quality, item?.url].map(value => String(value || '')).join(' ').toLowerCase()));
                audioUrl = String(audioItem?.url || '').trim();
            }
            if (audioUrl) {
                const audioFile = await downloadTikTokAsset(audioUrl, 'audio');
                await conn.sendMessage(m.chat, {
                    audio: audioFile.buffer,
                    fileName: 'tiktok-audio.mp3',
                    mimetype: audioFile.mime || 'audio/mpeg',
                    ptt: false
                }, { quoted: m });
            }
        } catch (audioError) {
            console.warn('[TTFOTO AUDIO]', audioError?.message || audioError);
        }
        await conn.sendMessage(m.chat, { react: { text: failedNumbers.length ? '⚠️' : '✅', key: m.key } }).catch(() => {});
        return replyV1(failedNumbers.length
            ? '⚠️ Terkirim ' + delivered + ' dari ' + photoUrls.length + ' foto TikTok.'
            : '✅ Berhasil menyiapkan ' + delivered + ' foto TikTok.');
    } catch (error) {
        console.error('[TTFOTO ERROR]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1('❌ Gagal mengunduh foto TikTok: ' + String(error?.message || error).slice(0, 220));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: 'command:ttfoto',
  commands: ['ttfoto'],
  source: legacySource,
  fallbackIfUnmatched: false
});
