import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cecan":
{
 await conn.sendMessage(m.chat, {react: {text: '🔎', key: m.key}})
 const apiEndpoints = {
 "Indonesia 🇮🇩": "https://api.siputzx.my.id/api/r/cecan/indonesia",
 "China 🇨🇳": "https://api.siputzx.my.id/api/r/cecan/china",
 "Japan 🇯🇵": "https://api.siputzx.my.id/api/r/cecan/japan",
 "Korea 🇰🇷": "https://api.siputzx.my.id/api/r/cecan/korea",
 "Thailand 🇹🇭": "https://api.siputzx.my.id/api/r/cecan/thailand",
 "Vietnam 🇻🇳": "https://api.siputzx.my.id/api/r/cecan/vietnam"
 }
 try {
 const axios = (axiosModule.default ?? axiosModule);
 let araara = new Array()
 const imagesPerCountry = 2
 for (const [country, url] of Object.entries(apiEndpoints)) {
 for (let i = 0; i < imagesPerCountry; i++) {
 try {
 const response = await axios.get(url, { responseType: 'arraybuffer' })
 let imgsc = await prepareWAMessageMedia(
 { image: Buffer.from(response.data) },
 { upload: conn.waUploadToServer }
 )
 araara.push({
 header: proto.Message.InteractiveMessage.Header.fromObject({
 hasMediaAttachment: true,
 ...imgsc
 }),
 nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
 buttons: [{
 "name": "cta_url",
 "buttonParamsJson": \`{\\"display_text\\":\\"\${country} Image \${i + 1}\\",\\"url\\":\\"\${url}\\",\\"merchant_url\\":\\"https://www.google.com\\"}\`
 }]
 })
 })
 await new Promise(resolve => setTimeout(resolve, 500))

 } catch (error) {
 console.error(\`Error processing image \${i + 1} for \${country}:\`, error)
 continue
 }
 }
 }
 if (araara.length === 0) {
 throw new Error('No valid images found')
 }
 const msgii = await generateWAMessageFromContent(m.chat, {
 viewOnceMessageV2Extension: {
 message: {
 messageContextInfo: {
 deviceListMetadata: {},
 deviceListMetadataVersion: 2
 },
 interactiveMessage: proto.Message.InteractiveMessage.fromObject({
 body: proto.Message.InteractiveMessage.Body.fromObject({
 text: \`\\nKoleksi Cecan dari Berbagai Negara\\n\\n• Indonesia 🇮🇩\\n• China 🇨🇳\\n• Japan 🇯🇵\\n• Korea 🇰🇷\\n• Thailand 🇹🇭\\n• Vietnam 🇻🇳\\n\`
 }),
 carouselMessage: proto.Message.InteractiveMessage.CarouselMessage.fromObject({
 cards: araara
 })
 })
 }
 }
 }, {userJid: m.sender, quoted: m})

 await conn.relayMessage(m.chat, msgii.message, {
 messageId: msgii.key.id
 })
 await conn.sendMessage(m.chat, {react: {text: '✅', key: m.key}})
 } catch (error) {
 console.error('Error:', error)
 await conn.sendMessage(m.chat, {react: {text: '❌', key: m.key}})
 return replyV1('Terjadi kesalahan saat mengambil gambar. Silahkan coba lagi.')
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cecan",
  commands: ["cecan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
