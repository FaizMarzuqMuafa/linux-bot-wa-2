// Alias command yang muncul di tombol, menu, atau teks bantuan tetapi sebelumnya tidak punya
// plugin sendiri, sehingga bot menjawab "COMMAND TIDAK DITEMUKAN" / dianggap typo.
//
// Plugin per-command (createLegacyCommandPlugin) hanya memegang satu command dan menolak nama
// yang bukan miliknya, jadi alias tidak bisa ditambahkan ke daftar commands-nya. Di sini setiap
// alias meneruskan eksekusi ke plugin tujuan DENGAN command aslinya. Argumen (args/text) ikut
// diteruskan apa adanya, mis. ".nokosservices server1 2".
//
// Format: alias: [file plugin tujuan, command asli di plugin itu]

const ALIASES = Object.freeze({
  // grup
  setname: ['../group/setsubject.js', 'setsubject'],
  setdesc: ['../group/setdescription.js', 'setdescription'],
  antichannel: ['../group/antilinkch.js', 'antilinkch'],
  // edukasi
  'school-track': ['../education/schooltrack.js', 'schooltrack'],
  // broadcast
  stopbroadcast: ['../notif/stopbc.js', 'stopbc'],
  broadcaststatus: ['../notif/bcstatus.js', 'bcstatus'],
  blacklistbroadcast: ['../notif/bcblacklist.js', 'bcblacklist'],
  // adzan
  blacklistadzan: ['../islamic/filteradzan.js', 'filteradzan'],
  // store
  listproduk: ['../store/produk.js', 'produk'],
  jashermenu: ['../store/jasher.js', 'jasher'],
  sewabomenu: ['../store/sewabot.js', 'sewabot'],
  nokosservices: ['../store/nokosservice.js', 'nokosservice'],
  nokosmenu: ['../store/nokos.js', 'nokos'],
  cancelorder: ['../store/batalorder.js', 'batalorder'],
  canceldeposit: ['../store/bataldeposit.js', 'bataldeposit'],
  cancelpurchaseqris: ['../store/batalpurchaseqris.js', 'batalpurchaseqris'],
  // convert pulsa
  convertpulsa: ['../store/cp.js', 'cp'],
  cpcancel: ['../store/cpbatal.js', 'cpbatal'],
  // menu
  menukategori: ['../main/menu.js', 'menu'],
  kategorimenu: ['../main/menu.js', 'menu'],
  allmenu2: ['../main/allmenu.js', 'allmenu'],
  // ejaan / terjemahan lain dari command yang sudah ada (tampil di menu)
  tgsticker: ['../image/tgstiker.js', 'tgstiker'],
  claimbusiness: ['../economy/claimbisnis.js', 'claimbisnis'],
  claimmission: ['../rpg/claimmisi.js', 'claimmisi'],
  earrrape: ['../misc/earrape.js', 'earrape'],
  stalkinstagram: ['../stalk/stalkig.js', 'stalkig'],
  stalktiktok: ['../stalk/stalktt.js', 'stalktt'],
  stalkyoutube: ['../stalk/stalkyt.js', 'stalkyt'],
  'open-bo': ['../misc/openbo.js', 'openbo'],
  'pak-ustad': ['../islamic/pakustad.js', 'pakustad'],
  tovigurav2: ['../converter/tofigurav2.js', 'tofigurav2'],
  mp4toaudio: ['../tools/ubah.js', 'toaudio'],
  stickertoimg: ['../tools/toolsToimg.js', 'toimg'],
  tiktokaudio: ['../downloader/ttaudio.js', 'ttaudio'],
  tiktokvideo: ['../downloader/tiktok.js', 'tiktok'],
  spotifysearch: ['../downloader/spsearch.js', 'spsearch'],
  botstatus: ['../owner/ownerplus.js', 'botstat']
});

const cache = new Map();

async function loadTarget(file, command) {
  let plugin = cache.get(file);
  if (!plugin) {
    const namespace = await import(file);
    plugin = namespace.default;
    if (!plugin || typeof plugin.execute !== 'function' || !Array.isArray(plugin.commands)) {
      throw new TypeError(`Plugin tujuan alias tidak valid: ${file}`);
    }
    cache.set(file, plugin);
  }
  if (!plugin.commands.includes(command)) {
    throw new Error(`Plugin tujuan ${file} tidak memiliki command "${command}".`);
  }
  return plugin;
}

export const COMMAND_ALIASES = ALIASES;

export default {
  name: 'system:command-aliases',
  commands: Object.keys(ALIASES),
  async execute(context = {}) {
    const typed = String(context.command || '').trim().toLowerCase();
    const entry = ALIASES[typed];
    if (!entry) return false;
    const [file, command] = entry;
    const target = await loadTarget(file, command);
    return target.execute({ ...context, command, aliasOf: typed });
  }
};
