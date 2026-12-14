/**
✦ KAGUYA MD PREMIUM ✦
━━━━━━━━━━━━━━━━━━

✧ SPECIAL PROMO

╎ KAGUYA NO UPDATE
╎ /Rp15.000/ → Rp10.000

╎ KAGUYA FREE UPDATE
╎ /Rp25.000/ → Rp20.000

< Harga spesial promo! Manfaatkan kesempatan ini sebelum kembali ke harga normal. >

✧ INFORMASI PRODUK
╎ Source Code Bot WhatsApp, Telegram & Discord
╎ 2.000+ File Plugins
╎ 3.000+ Fitur Command
╎ Modular ESM Source Code

✧ FITUR & SPESIFIKASI
╎ Database SQLite3 (Fast & Secure)
╎ Support External ESM Plugins
╎ Buttons, Catalog, Event & Poll
╎ AI Rich Integration
╎ Auto Order Ready
╎ Downloader, RPG & Mini Games
╎ Store System & Automation
╎ Fast Response & Simple Handlers
╎ Clean UI & Lightweight Performance

✧ FITUR UNGGULAN
╎ Badge & AutoBadge
╎ Thema GC
╎ Audio Sticker
╎ React Sticker
╎ Deletemsg & Fakemsg
╎ CRM & SPR
╎ Gacha Nokos
╎ Reseller Panel
╎ Reseller Premku
╎ Brat Opsi & QC Opsi
╎ AmPrem, AmBulk & SearchPresetAm
╎ NetflixPrem & ViuPrem
╎ GetContact
╎ ReactCh, VoteCh & SwGroup
╎ 33+ Category Game
╎ RPG, Fun, Downloader, Group, dll.
╎ Game Rich HTML

━━━━━━━━━━━━━━━━━━
✧ CONTACT & ORDER
╎ Telegram : t.me/yanncoder

━━━━━━━━━━━━━━━━━━
KAGUYA MD — PREMIUM
**/
import"fs";import"path";import"chalk";import"chokidar";import"async_hooks";import"url";import"./runtime.js";import"../platform/whatsapp/client.js";import"../services/scraper.js";import"crypto";import"axios";import"@whiskeysockets/baileys";import"cheerio";import"mime-types";import"module";import"fluent-ffmpeg";import"os";import"child_process";import"form-data";import"moment-timezone";import"undici";export{initPlugins,expandPlugins,folderOf,telegramHidden,discordHidden,platformHidden,isOtherPlatform,isTelegramHidden,menuCmds,botModeOn,isBotModeAllowed,countCommands,matchPlugin,routeSub,oneCommand,getPrefixes,primaryPrefix,describePrefix,normalizePrefixToken,matchSub,parseCommand,sendCard,sendExample,runPassivePlugins,wajibDaftarOn,ffmpegBin}from"./plugin-engine/plugin-loader.js";export{downloadBuffer,resolveInput,imageToWebp,videoToWebp,sendImageAsSticker,sendVideoAsSticker,createExif,addExifToWebp,addExifToWebpFallback,replaceExifInWebp,readExifFromWebp,initWebpmux,imageToWebpFFmpeg,videoToWebpFFmpeg,createStickerFromImage,createStickerFromVideo,isValidWebp,isAnimatedWebp,getWebpDimensions,generateStickerId,cleanTempFiles,getTempDir,DEFAULT_METADATA,PRESETS}from"./plugin-engine/sticker-exif.js";export{sendStickerPack,sendAlbum,sendMedia,sendFileClassic}from"./plugin-engine/media-sender.js";export{saluranCtx,getDatabase,compatSock,enhanceMessage,wrapPlugin,wrapClassic,config,te}from"./plugin-engine/config-message.js";export{mergePlugins,safeJson,f,now,formatTime,formatDate,formatDateTime,formatFull,getHour,getMinute,getCurrentTimeString,fromTimestamp,getLocalDateObject,TIMEZONE,queueFFmpeg,getQueueStats,CONCURRENCY}from"./plugin-engine/time-queue.js";export{tokenize,drawBrat,defaultAvatar,uploadToTmpFilesOrg,uploadToCatboxFile,fetchQuiet,uploadImage,uploadTo0x0,uploadToTmpFiles,ImageUploadService,getProfileBuffer,canvasRoundedRectPath,canvasDrawAvatar,canvasDownloadImage,canvasGetProfilePicture,canvasGetAvatarBuffer,getAssetBuffer}from"./plugin-engine/canvas-upload.js";export{runGame,GAME_NAMES}from"./plugin-engine/game-core.js";export{runAkinator,runGachaPet,runBomb,runBonanza,runFamily100}from"./plugin-engine/minigames-1.js";export{runHangman,runSambungKata,runSuitPvp,runDadu,runTicTacToe,runMinesweeper,runSlot,runGameHint,runGameGiveUp,runGameAnswer}from"./plugin-engine/minigames-2.js";export{obfuscateJs,compressImageSmall,compressMedia,buildVoiceNote,sendPtv,sendPremiumSticker,makeDefaultUser,defaultLimit,rpgStore,isRegisterFree,isRegisteredUser,promptRegister,toPN,wrapMessage,ensureUser,persist}from"./plugin-engine/media-tools-user.js";export{MS,WIB,LEVELS,LAMAR_RULES,GIFTS,PENDING_TTL,DATE_COOLDOWN,MILESTONES,fmt,tag,rand,formatDuration,formatRemaining,parseAmount,loveBar,funStore,rpgUser,senderNums,getCouple,partnerJid,statusOf,settleBreakup,endCouple,numsForJid,linkCouple,say}from"./plugin-engine/couple-helpers.js";export{startCoupleReminder,adapt,cekLimit,clockString,growth,xpRange,findLevel,canLevelUp,notifyLevelUp,afkCleanReason,setAfk,afkCheck}from"./plugin-engine/user-engagement.js";export{rbRegister,rbRun,dioRegister,dioRun,dioBefore,dioSave,dioStore,dioWib}from"./plugin-engine/feature-runtime.js";export{default as ffmpeg}from"fluent-ffmpeg";