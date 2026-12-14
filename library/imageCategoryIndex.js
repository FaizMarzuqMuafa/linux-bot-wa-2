// Daftar kategori gambar untuk perintah seperti !hacker, !rose, !naruto, dan sejenisnya.
//
// Sebelumnya daftar ~100 baris ini disalin utuh ke 78 file plugin yang berbeda (satu
// salinan identik per command), jadi tiap plugin ikut membawa ~100 baris yang sebenarnya
// tidak ia pakai sendiri. Sekarang daftarnya cukup ditulis sekali di sini.
//
// Urutan di bawah ini SENGAJA dipertahankan sama seperti kode lama: kalau sebuah command
// cocok dengan lebih dari satu pola, entri yang paling BAWAH yang dipakai (meniru persis
// rangkaian `if` lama yang terus menimpa variabel hasil untuk tiap pola yang cocok).
// Entri 'hinata' sengaja diletakkan di posisi pertama karena sebelumnya hanya ditambahkan
// di file plugins/anime/hinata.js saja (76 salinan lain tidak mengenal command ini), dan
// pola 'programming' sebelumnya salah ketik jadi 'progamming' di 76 salinan itu (sudah
// diperbaiki sendiri di plugins/education/programming.js). Keduanya digabung di sini.
const BASE_URL = 'https://raw.githubusercontent.com/Leoo7z/Image-Source/main/image/';

const CATEGORY_RULES = [
  [/hinata/, 'hinata.json'],
  [/akiyama/, 'akiyama.json'],
  [/ana/, 'ana.json'],
  [/art/, 'art.json'],
  [/asuna/, 'asuna.json'],
  [/ayuzawa/, 'ayuzawa.json'],
  [/boneka/, 'boneka.json'],
  [/boruto/, 'boruto.json'],
  [/bts/, 'bts.json'],
  [/cecan/, 'cecan.json'],
  [/chiho/, 'chiho.json'],
  [/chitoge/, 'chitoge.json'],
  [/cogan/, 'cogan.json'],
  [/cosplay/, 'cosplay.json'],
  [/cosplayloli/, 'cosplayloli.json'],
  [/cosplaysagiri/, 'cosplaysagiri.json'],
  [/cyber/, 'cyber.json'],
  [/deidara/, 'deidara.json'],
  [/doraemon/, 'doraemon.json'],
  [/eba/, 'eba.json'],
  [/elaina/, 'elaina.json'],
  [/emilia/, 'emilia.json'],
  [/erza/, 'erza.json'],
  [/exo/, 'exo.json'],
  [/femdom/, 'femdom.json'],
  [/freefire/, 'freefire.json'],
  [/gamewallpaper/, 'gamewallpaper.json'],
  [/glasses/, 'glasses.json'],
  [/gremory/, 'gremory.json'],
  [/hacker/, 'hekel.json'],
  [/hestia/, 'hestia.json'],
  [/husbu/, 'husbu.json'],
  [/inori/, 'inori.json'],
  [/islamic/, 'islamic.json'],
  [/isuzu/, 'isuzu.json'],
  [/itachi/, 'itachi.json'],
  [/itori/, 'itori.json'],
  [/jennie/, 'jeni.json'],
  [/jiso/, 'jiso.json'],
  [/justina/, 'justina.json'],
  [/kaga/, 'kaga.json'],
  [/kagura/, 'kagura.json'],
  [/kakasih/, 'kakasih.json'],
  [/kaori/, 'kaori.json'],
  [/cartoon/, 'kartun.json'],
  [/shortquote/, 'katakata.json'],
  [/keneki/, 'keneki.json'],
  [/kotori/, 'kotori.json'],
  [/kpop/, 'kpop.json'],
  [/kucing/, 'kucing.json'],
  [/kurumi/, 'kurumi.json'],
  [/lisa/, 'lisa.json'],
  [/loli/, 'loli.json'],
  [/madara/, 'madara.json'],
  [/megumin/, 'megumin.json'],
  [/mikasa/, 'mikasa.json'],
  [/mikey/, 'mikey.json'],
  [/miku/, 'miku.json'],
  [/minato/, 'minato.json'],
  [/mobile/, 'mobil.json'],
  [/motor/, 'motor.json'],
  [/mountain/, 'mountain.json'],
  [/naruto/, 'naruto.json'],
  [/neko/, 'neko.json'],
  [/neko2/, 'neko2.json'],
  [/nekonime/, 'nekonime.json'],
  [/nezuko/, 'nezuko.json'],
  [/onepiece/, 'onepiece.json'],
  [/pentol/, 'pentol.json'],
  [/pokemon/, 'pokemon.json'],
  [/profil/, 'profil.json'],
  [/programming/, 'programming.json'],
  [/pubg/, 'pubg.json'],
  [/randblackpink/, 'randblackpink.json'],
  [/randomnime/, 'randomnime.json'],
  [/randomnime2/, 'randomnime2.json'],
  [/rize/, 'rize.json'],
  [/rose/, 'rose.json'],
  [/ryujin/, 'ryujin.json'],
  [/sagiri/, 'sagiri.json'],
  [/sakura/, 'sakura.json'],
  [/sasuke/, 'sasuke.json'],
  [/satanic/, 'satanic.json'],
  [/shina/, 'shina.json'],
  [/shinka/, 'shinka.json'],
  [/shinomiya/, 'shinomiya.json'],
  [/shizuka/, 'shizuka.json'],
  [/shota/, 'shota.json'],
  [/space/, 'tatasurya.json'],
  [/technology/, 'technology.json'],
  [/tejina/, 'tejina.json'],
  [/toukachan/, 'toukachan.json'],
  [/tsunade/, 'tsunade.json'],
  [/waifu/, 'waifu.json'],
  [/wallhp/, 'wallhp.json'],
  [/wallml/, 'wallml.json'],
  [/wallmlnime/, 'wallnime.json'],
  [/yotsuba/, 'yotsuba.json'],
  [/yuki/, 'yuki.json'],
  [/yulibocil/, 'yulibocil.json'],
  [/yumeko/, 'yumeko.json'],
];

export function resolveImageCategoryFile(command) {
  const value = String(command || '');
  let matched;
  for (const [pattern, file] of CATEGORY_RULES) {
    if (pattern.test(value)) matched = file;
  }
  return matched;
}

export function buildImageCategoryUrl(command) {
  const file = resolveImageCategoryFile(command);
  return file ? BASE_URL + file : undefined;
}

export default { resolveImageCategoryFile, buildImageCategoryUrl };
