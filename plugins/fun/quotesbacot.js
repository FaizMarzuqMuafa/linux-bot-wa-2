/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import fs from 'fs'
import path from 'path'

const feature = async ({ rbG, rbLib }) => {
  const THUMB_FILE = path.join(process.cwd(), 'media', 'thumbnail.jpg')

  let handler = async (m, { conn, sock }) => {
      const list = [
      "Kamu suka kopi nggak? Aku sih suka. Tau kenapa alesannya? Kopi itu ibarat kamu, pahit sih tapi bikin candu jadi pingin terus.",
      "Gajian itu kayak mantan ya? Bisanya cuman lewat sebentar saja.",
      "Kata pak haji, cowok yang gak sholat jumat disuruh pake rok mini aja.",
      "Boro-boro mau beli masa depan, beli seblak aja masih mikir nambah ceker apa nggak.",
      "Muka lo kayak uang kembalian permen, ga diharapkan tapi tetep diterima.",
      "Jangan kepedean disapa ramah, kang parkir juga ramah ke semua orang.",
      "Lo itu ibarat sinyal di pelosok, kadang hilang kadang bikin emosi.",
      "Kalau ngomong jangan tinggi-tinggi, nanti ketabrak pesawat garuda.",
      "Gue kira lo tulus, ternyata lo cuma modus biar dapet tebengan gratis.",
      "Duit tinggal goceng, gaya selangit kayak sultan minyak dari Dubai.",
      "Jangan bangga dibilang manis, gula aren juga manis tapi bikin semutan.",
      "Kamera sekarang makin canggih, sayang nggak bisa dipake buat scan otak lo.",
      "Kalo gak suka ya bilang depan muka, jangan ngomong di belakang kayak knalpot bocor.",
      "Pacaran kok kayak kredit motor, kalo gak dibayar ditarik dealer.",
      "Tampang pas-pasan, selera selangit, maunya jalan-jalan ke Mars gratis.",
      "Jangan suka ngumbar janji, janji itu hutang, mending lunasin hutang kopi lo dulu.",
      "Hidup lo kebanyakan drama, pantesan ratingnya anjlok di mata orang.",
      "Gak usah sok keras, kena gerimis dikit aja langsung bikin status galau.",
      "Omonganmu kayak wifi gratisan, gampang nyambung tapi lemot dan banyak gangguan.",
      "Sahabat itu saling bantu, bukan pas butuh baru nyari kayak nyari sinyal di goa.",
      "Gak usah sok sibuk, dichat balesnya tiga abad kemudian kayak prasasti kuno.",
      "Otak lo jangan disimpen terus buat museum, dipake sesekali biar gak karatan.",
      "Cinta itu buta, tapi untung tetangga lo gak buta liat kelakuan lo.",
      "Penampilan boleh keren, tapi saldo rekening jangan kayak nilai ulangan fisika.",
      "Muka dua aja sombong, kalau mau beli bedak kan bayarnya dobel.",
      "Janji manis lo itu kayak sirup basi, manis diawal tapi bikin mules di akhir.",
      "Gaya lo udah kayak CEO ternama, giliran patungan makan langsung pura-pura ke toilet.",
      "Sok jual mahal, padahal kalo diskon 90% juga gak ada yang mau nawar.",
      "Kalau gak bisa bikin bangga, minimal jangan bikin polusi emosi orang lain.",
      "Mulut lo kayak knalpot racing, berisik banget padahal kecepatannya nol besar."
  ]

      const quote = list[Math.floor(Math.random() * list.length)]
      const client = conn || sock
      const caption = `乂  *Q U O T E S  B A C O T*\n\n"${quote}"`

      await client.sendMessage(
          m.chat,
          { image: fs.readFileSync(THUMB_FILE), caption },
          { quoted: global.fmeta || m }
      )
  }

  handler.help = ["quotesbacot"]
  handler.tags = ["quotes"]
  handler.command = ['quotesbacot', 'bacot']
  handler.register = true
  handler.limit = true



  let cachedThumb = null


  handler.native = true
  return handler
}

rbRegister("fun/quotesbacot", feature)

let handler = (m, ctx) => rbRun("fun/quotesbacot", m, ctx)

handler.command = ['quotesbacot', 'bacot']
handler.help = ['quotesbacot']
handler.tags = ['quotes']
handler.limit = true
handler.register = true

export default handler
