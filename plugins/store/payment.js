import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "payment":
{
    const settings = {
        dana: global.dana,
        ovo: global.ovo,
        gopay: global.gopay,
        shopeepay: global.shopeepay,
        linkaja: global.linkaja
    }
    const paymentResult = await sendXeryuuPaymentCarousel(conn, m, settings, {
        qrisPath: projectPath('qris.jpg'),
        brandPath: projectPath('media', 'XeryuMd-thumbnail.jpg')
    })
    if (paymentResult.mode !== 'carousel') {
        console.warn('[XERYUU PAYMENT] Carousel tidak berhasil; metode fallback sudah dikirim.')
    }

    const paymentAudio = readProjectAsset('media/menu3.mp3')
    if (paymentAudio?.length) {
        await new Promise(resolve => setTimeout(resolve, 500))
        await conn.sendMessage(m.chat, {
            audio: paymentAudio,
            mimetype: 'audio/mpeg',
            ptt: true
        }, { quoted: m })
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:payment",
  commands: ["payment"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
