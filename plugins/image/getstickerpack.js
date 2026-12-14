import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "getstickerpack":
{
     if (!text) return replyV1(\`\\\`masukan link/url nya\\\`\`)

     if (String(command || '').toLowerCase() === 'spotify') {
       const spotifyInput = String(text || '').trim()
       if (validSpotifyTrackUrl(spotifyInput)) {
         try {
           await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
           const media = await downloadSpotifyAudio(spotifyInput)
           const safeTitle = String(media.title || 'Spotify-Audio').replace(/[\\\\/:*?"<>|\\r\\n]/g, '_').slice(0, 160)
           await conn.sendMessage(m.chat, {
             audio: media.buffer,
             mimetype: media.mimetype || 'audio/mpeg',
             fileName: \`\${safeTitle}.\${media.ext || 'mp3'}\`,
             ptt: false
           }, { quoted: m })
           await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
         } catch (spotifyError) {
           console.error('[SPOTIFY LINK DOWNLOAD]', spotifyError?.stack || spotifyError)
           await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
           return replyV1(\`❌ Gagal mengunduh track Spotify. \${spotifyError?.message || 'Coba gunakan .spdl atau coba lagi nanti.'}\`)
         }
         return
       }
       if (/^https?:\\/\\//i.test(spotifyInput)) {
         return replyV1('❌ Link Spotify yang didukung untuk download langsung saat ini adalah link track. Buka satu lagu lalu gunakan .spdl <link track>.');
       }
       if (!/^https?:\\/\\//i.test(spotifyInput)) {
         try {
           const tracks = await searchSpotifyTracks(spotifyInput, 8)
           if (!Array.isArray(tracks) || !tracks.length) return replyV1('❌ Tidak ada track Spotify yang cocok dengan kata kunci tersebut.');
           const rows = tracks.map(track => ({
             title: \`🎵 \${String(track.title || 'Track').replace(/[\\r\\n]/g, ' ').slice(0, 55)}\`,
             description: \`\${String(track.artist || 'Unknown Artist').slice(0, 40)} • \${track.duration || '-'}\`.slice(0, 72),
             id: \`\${prefix}spdl \${track.url}\`
           }))
           const waMessage = generateWAMessageFromContent(m.chat, {
             viewOnceMessage: {
               message: {
                 messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                 interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                   body: proto.Message.InteractiveMessage.Body.fromObject({ text: \`🎧 *Hasil Spotify untuk:* \${spotifyInput.slice(0, 120)}\\n\\nPilih track yang ingin diunduh.\` }),
                   footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Spotify Downloader' }),
                   header: proto.Message.InteractiveMessage.Header.fromObject({ title: '🎶 Pilih Track', hasMediaAttachment: false }),
                   nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons: [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: 'Pilih track', sections: [{ title: 'Hasil Spotify', rows }] }) }], messageParamsJson: '{}' })
                 })
               }
             }
           }, { quoted: m, userJid: m.sender })
           await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
         } catch (spotifySearchError) {
           console.error('[SPOTIFY QUERY]', spotifySearchError?.stack || spotifySearchError)
           return replyV1(\`❌ Pencarian Spotify gagal. \${spotifySearchError?.message || 'Coba .spsearch atau ulangi nanti.'}\`)
         }
         return
       }
     }

   const scraprCommandName = String(command || '').toLowerCase();
   const scraprInputUrl = String(text || '').trim().split(/\\s+/)[0];
   let scraprPlatform = null;
   if (scraprCommandName !== 'spotify') {
     try { scraprPlatform = resolveScraprPlatform(scaprCommandName, scraprInputUrl); } catch {}
   }
   if (['scrapr', 'scrapeurl', 'resolver'].includes(scraprCommandName) && scraprPlatform === 'spotify') {
     return replyV1('ℹ️ Spotify tetap memakai downloader Xeryuu yang sudah ada. Gunakan .spotify atau .spdl.');
   }
   if (['scrapr', 'scrapeurl', 'resolver'].includes(scraprCommandName) && scraprPlatform === 'mediafire') {
     return replyV1('ℹ️ MediaFire tetap memakai downloader Xeryuu yang sudah ada. Gunakan .mediafire.');
   }
   if (scraprPlatform && !['spotify', 'mediafire'].includes(scraprPlatform)) {
     try {
       await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
       const scraprResult = await extractScrapr(scaprInputUrl, scraprPlatform);
       await sendScraprToWhatsApp(conn, m, scraprResult);
       await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
       return;
     } catch (scraprError) {
       console.warn(\`[SCRAPR \${scraprCommandName.toUpperCase()} FALLBACK]\`, scraprError?.message || scraprError);

     }
   }

   try {
    async function fetchInitialPage(initialUrl) {
      try {
        const axios = (axiosModule.default ?? axiosModule)
        const cheerio = (cheerioModule.default ?? cheerioModule)
        const headers = {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; RMX2185 Build/QP1A.190711.020) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.7103.60 Mobile Safari/537.36',
          'Referer': initialUrl,
        }
        const response = await axios.get(initialUrl, { headers, timeout: 15000, maxContentLength: 5 * 1024 * 1024 })
        const $ = cheerio.load(response.data)
        const csrfToken = $('meta[name="csrf-token"]').attr('content')
        if (!csrfToken) throw new Error('Gagal nemu token keamanan, coba lagi!')
        let cookies = ''
        if (response.headers['set-cookie']) {
          cookies = response.headers['set-cookie'].map(cookie => String(cookie).split(';', 1)[0]).filter(Boolean).join('; ')
        }
        return { csrfToken, cookies }
      } catch (error) {
        throw new Error(\`Gagal ambil halaman awal: \${error.message}\`)
      }
    }
    async function postDownloadRequest(downloadUrl, userUrl, csrfToken, cookies) {
      try {
        const axios = (axiosModule.default ?? axiosModule)
        const headers = {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; RMX2185 Build/QP1A.190711.020) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.7103.60 Mobile Safari/537.36',
          'Referer': 'https://on4t.com/online-video-downloader',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Accept': '*/*',
          'X-Requested-With': 'XMLHttpRequest',
          'Cookie': cookies
        }
        const postData = new URLSearchParams()
        postData.append('_token', csrfToken)
        postData.append('link[]', userUrl)
        const response = await axios.post(downloadUrl, postData.toString(), { headers, timeout: 20000, maxContentLength: 5 * 1024 * 1024 })
        if (response.data?.result?.length) {
          const results = response.data.result.map(item => ({
            title: String(item?.title || 'Downloader Media').replace(/[\\r\\n\\t]+/g, ' ').trim().slice(0, 140),
            thumb: item?.image || '',
            url: String(item?.video_file_url || item?.videoimg_file_url || '').trim()
          })).filter(item => /^https?:\\/\\//i.test(item.url));
          if (results.length) return results;
        }
        throw new Error('Respons provider tidak berisi tautan media yang valid.');
      } catch (error) {
        throw new Error(\`Gagal proses permintaan download: \${error.message}\`)
      }
    }
    async function sendMediaAutoType(url, title) {
      try {
        const axios = (axiosModule.default ?? axiosModule)
        const { fromBuffer } = (fileTypeModule.default ?? fileTypeModule)
        const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 45000, maxContentLength: 64 * 1024 * 1024 })
        const buff = Buffer.from(res.data)
        const fileInfo = await fromBuffer(buff)
        if (!fileInfo) throw new Error(\`Tipe file tidak dikenali: \${title}\`)
        let mime = fileInfo.mime
        let ext = fileInfo.ext
        if (mime.startsWith('video/')) {
          await conn.sendMessage(m.chat, { video: buff, caption: title }, { quoted: m })
        } else if (mime.startsWith('audio/')) {
          await conn.sendMessage(m.chat, { audio: buff, mimetype: mime }, { quoted: m })
        } else if (mime.startsWith('image/')) {
          await conn.sendMessage(m.chat, { image: buff, caption: title }, { quoted: m })
        } else {
          await conn.sendMessage(m.chat, {
            document: buff,
            fileName: \`\${title}.\${ext}\`,
            mimetype: mime
          }, { quoted: m })
        }
        return true;
      } catch (err) {
        console.warn('[UNIVERSAL DOWNLOADER SEND ERROR]', err?.message || err)
        return false;
      }
    }
    const initialUrl = 'https://on4t.com/online-video-downloader'
    const downloadUrl = 'https://on4t.com/all-video-download'
    const { csrfToken, cookies } = await fetchInitialPage(initialUrl)
    const results = await postDownloadRequest(downloadUrl, scraprInputUrl, csrfToken, cookies)
    let sentCount = 0;
    for (const result of results) {
      if (await sendMediaAutoType(result.url, result.title)) sentCount++;
    }
    if (!sentCount) throw new Error('Provider menemukan respons, tetapi tidak ada media yang berhasil dikirim.');
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (err) {
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    await replyV1(err.message)
  }
break;
}
}`;

export default createLegacyCommandPlugin({
  name: "command:getstickerpack",
  commands: ["getstickerpack"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
