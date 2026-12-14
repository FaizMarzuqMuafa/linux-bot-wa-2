// Cadangan unduhan media untuk pesan yang di-reply.
//
// WhatsApp kadang mengirim salinan pesan yang di-reply (contextInfo.quotedMessage) TANPA url,
// directPath, dan mediaKey; hanya thumbnail, mimetype, dan caption. Baileys lalu melempar
// "No valid media URL or directPath present in message". Modul ini mencari salinan lengkap pesan
// aslinya di store bot (pesan yang diterima bot sejak terakhir menyala), dan bila tetap tidak ada,
// melempar error yang ramah untuk ditampilkan ke user.

const MEDIA_TYPES = Object.freeze([
  'imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage', 'ptvMessage',
]);
const WRAPPERS = Object.freeze([
  'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
  'ephemeralMessage', 'documentWithCaptionMessage', 'editedMessage', 'deviceSentMessage',
]);
const QUOTE_REF = '__xeryuuQuoteRef';

export const MEDIA_UNAVAILABLE = 'MEDIA_UNAVAILABLE';
const MISSING_PATH_PATTERN = /No valid media URL or directPath|empty media key|Cannot derive from empty media key/i;

// Syarat minimal Baileys untuk mulai mengunduh: ada url atau directPath.
export function hasMediaPath(content) {
  return Boolean(content && typeof content === 'object' && (content.url || content.directPath));
}

export async function resolveDownloadSource(content, messageType, ref = null, store = null) {
  if (hasMediaPath(content)) return { content, mediaType: messageType, fromStore: false };
  const stored = ref ? await resolveStoredMedia(ref, messageType, store) : null;
  if (stored) return { content: stored.content, mediaType: stored.mediaType, fromStore: true };
  throw createMediaUnavailableError();
}

export function mediaKindFromType(type) {
  const value = String(type || '').replace(/Message$/i, '').toLowerCase();
  return value === 'ptv' ? 'video' : value;
}

function unwrap(message) {
  let current = message;
  for (let depth = 0; depth < 8; depth += 1) {
    if (!current || typeof current !== 'object') return null;
    const key = WRAPPERS.find(name => current[name] && typeof current[name] === 'object' && current[name].message);
    if (!key) return current;
    current = current[key].message;
  }
  return current && typeof current === 'object' ? current : null;
}

// Mencari isi media yang bisa diunduh di dalam message. preferType: 'imageMessage' / 'image' / dst.
export function findDownloadableMedia(message, preferType = '') {
  const inner = unwrap(message);
  if (!inner) return null;
  const wanted = String(preferType || '').replace(/Message$/i, '').toLowerCase();
  const entries = MEDIA_TYPES
    .filter(type => hasMediaPath(inner[type]))
    .map(type => ({ type, mediaType: mediaKindFromType(type), content: inner[type] }));
  if (!entries.length) return null;
  return entries.find(entry => wanted && (entry.type.toLowerCase().startsWith(wanted) || entry.mediaType === wanted)) || entries[0];
}

// Menempelkan referensi pesan asli (chat + id + store) ke objek quoted tanpa ikut terserialisasi.
export function attachQuoteRef(target, ref) {
  if (!target || typeof target !== 'object' || !ref?.id) return;
  try {
    Object.defineProperty(target, QUOTE_REF, { value: ref, enumerable: false, configurable: true, writable: true });
  } catch {}
}

export function getQuoteRef(...targets) {
  for (const target of targets) {
    if (target && typeof target === 'object' && target[QUOTE_REF]) return target[QUOTE_REF];
  }
  return null;
}

// Memuat pesan asli (WAMessage lengkap) dari store berdasarkan referensi quoted.
export async function loadStoredOriginal(ref, store = null) {
  const source = store || ref?.store;
  if (!ref?.id || !source || typeof source.loadMessage !== 'function') return null;
  const jids = [...new Set([ref.chat, ref.remoteJid, ref.chatAlt].filter(Boolean))];
  for (const jid of jids) {
    try {
      const found = await source.loadMessage(jid, ref.id);
      if (found?.message) return found;
    } catch {}
  }
  return null;
}

export async function resolveStoredMedia(ref, preferType = '', store = null) {
  const original = await loadStoredOriginal(ref, store);
  if (!original) return null;
  const media = findDownloadableMedia(original.message, preferType);
  return media ? { ...media, original } : null;
}

export function createMediaUnavailableError(detail = '') {
  const error = new Error(
    'Media yang di-reply tidak bisa diunduh bot: data unduhan medianya tidak ikut terkirim dari WhatsApp.'
    + (detail ? ` (${detail})` : ''),
  );
  error.name = 'MediaUnavailableError';
  error.code = MEDIA_UNAVAILABLE;
  return error;
}

export function isMediaUnavailableError(error) {
  if (!error) return false;
  if (error.code === MEDIA_UNAVAILABLE || error.name === 'MediaUnavailableError') return true;
  return MISSING_PATH_PATTERN.test(String(error.message || error));
}

// Pesan ramah untuk user; dipakai pemberitahuan error command.
export function mediaUnavailableNotice(prefix = '.', command = '') {
  const cmd = command ? `${prefix}${command}` : 'command ini';
  return [
    '⚠️ Media tidak bisa diambil',
    '',
    'Media yang kamu reply tidak membawa data unduhan dari WhatsApp, dan salinan aslinya tidak tersimpan di bot.',
    '',
    'Solusi:',
    `• Kirim ulang medianya dengan caption *${cmd}*`,
    `• Atau reply media yang baru saja dikirim (setelah bot menyala), lalu ketik *${cmd}*`,
    '',
    'Kalau ini foto/video sekali-lihat: WhatsApp tidak mengirim isinya ke bot. Bot hanya bisa menyimpannya kalau HP nomor bot online saat pesan itu masuk dan belum dibuka. Atau reply pesannya dari nomor bot sekali (ketik *.rvo*), setelah itu nomor mana pun bisa memakainya.',
  ].join('\n');
}

export default {
  MEDIA_UNAVAILABLE,
  hasMediaPath,
  resolveDownloadSource,
  mediaKindFromType,
  findDownloadableMedia,
  attachQuoteRef,
  getQuoteRef,
  loadStoredOriginal,
  resolveStoredMedia,
  createMediaUnavailableError,
  isMediaUnavailableError,
  mediaUnavailableNotice,
};
