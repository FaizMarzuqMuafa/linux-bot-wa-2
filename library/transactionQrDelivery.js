
'use strict'

async function sendQrImageMessage({
    conn,
    chat,
    quoted,
    imageBuffer,
    caption,
    contextInfo: ignoredContextInfo = undefined,
    onError = undefined
} = {}) {
    if (!conn || typeof conn.sendMessage !== 'function') {
        return { sent: false, message: null, error: new Error('Koneksi WhatsApp belum tersedia.') }
    }
    if (!chat) {
        return { sent: false, message: null, error: new Error('Chat tujuan QRIS tidak tersedia.') }
    }
    if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
        return { sent: false, message: null, error: new Error('Data gambar QRIS kosong atau tidak tersedia.') }
    }

    const captionText = String(caption || '📲 QRIS pembayaran')
    const attempts = [
        { payload: { image: imageBuffer, caption: captionText }, options: quoted ? { quoted } : undefined, label: 'caption + quoted' },
        { payload: { image: imageBuffer, caption: captionText }, options: undefined, label: 'caption tanpa quoted' },
        { payload: { image: imageBuffer }, options: quoted ? { quoted } : undefined, label: 'gambar tanpa caption + quoted' },
        { payload: { image: imageBuffer }, options: undefined, label: 'gambar minimal' }
    ]
    const errors = []

    for (const attempt of attempts) {
        try {
            const message = await conn.sendMessage(chat, attempt.payload, attempt.options)
            if (!message?.key?.id && typeof onError === 'function') {
                try { onError(new Error(`QRIS terkirim dengan metode ${attempt.label}, tetapi socket tidak mengembalikan message key untuk pencatatan penghapusan.`)) } catch {}
            }
            if (errors.length && typeof onError === 'function') {
                try { onError(new Error(`Pengiriman QRIS memakai fallback ${attempt.label}. Percobaan sebelumnya: ${errors.map(item => item.message).join(' | ')}`)) } catch {}
            }
            return { sent: true, message: message || null, error: null, attempt: attempt.label }
        } catch (error) {
            errors.push(error instanceof Error ? error : new Error(String(error)))
        }
    }

    const combinedError = new Error(`Semua cara pengiriman gambar QRIS gagal: ${errors.map((item, index) => `percobaan ${index + 1}: ${item.message}`).join(' || ')}`)
    combinedError.causes = errors
    if (typeof onError === 'function') {
        try { onError(combinedError) } catch {}
    }
    return { sent: false, message: null, error: combinedError }
}

export default { sendQrImageMessage }
