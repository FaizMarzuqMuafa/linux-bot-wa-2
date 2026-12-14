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

import './config.js'

const stripAnsiCodes = (t) => String(t).replace(/\x1b\[[0-9;]*m/g, '')
for (const level of ['log', 'info', 'debug']) {
    const original = console[level].bind(console)
    console[level] = (...args) => {
        if (typeof args[0] === 'string' && /^\[LOG\] Emoji(DB| versions)/.test(args[0])) return

        if (typeof args[0] === 'string' && stripAnsiCodes(args[0]) === 'Update config.js') {
            return original(chalk.gray('[ CONFIG ] config.js dimuat ulang'))
        }
        original(...args)
    }
}

import chalk from 'chalk'
import qrcodeTerminal from 'qrcode-terminal'
import { Boom } from '@hapi/boom'
import os from 'os'
import readline from 'readline'
import fs from 'fs'
import path from 'path'
import { SESSION_DIR } from './lib/core/runtime.js'

import {
    useMultiFileAuthState,
    DisconnectReason
} from '@whiskeysockets/baileys'

import { initDatabase } from './lib/core/runtime.js'
import { cuteContent } from './lib/security/access-control.js'
import { applyButtonMode } from './lib/core/button-mode.js'
import { startCoupleReminder, primaryPrefix } from './lib/core/plugin-engine.js'
import { syncPlatformCache } from './lib/core/runtime.js'
import { initLidOwners, sleep, formatWib } from './lib/core/runtime.js'
import { openSessionStore, closeSessionStore } from './lib/system/session-store.js'
import { startSessionCleaner } from './lib/system/session-cleaner.js'
import { startDailyLimitReset } from './lib/system/daily-limit-reset.js'
import { startPremiumReminder, startReminders, startMealReminder, startSewaWatcher, onCall } from './lib/security/access-control.js'
import { createSocket, serialize, onGroupParticipants, richToText, captureViewOnceRaw } from './lib/platform/whatsapp/client.js'
import { warmLid } from './lib/utils/jid.js'
import { startSessionBackup, cleanSessionFiles } from './lib/system/session-backup.js'
import { startTelegram } from './lib/platform/telegram/client.js'
import { startDiscord, userJid as dcUserJid } from './lib/platform/discord/client.js'
import { applyConfigChanges } from './lib/utils/file.js'
import { invalidateMeta, replyCardFor, sendReplyCard } from './lib/platform/whatsapp/client.js'
import { startOptimizer, startConnectionWatchdog, createFloodGuard, backoffDelay, rememberMessage, opt, createSendQueue } from './lib/core/runtime.js'
import { startHealthMonitor, healthDisconnected, healthConnected } from './lib/system/health.js'

if (process.argv.includes('--clean-session')) {
    const { found, files, failed } = cleanSessionFiles()
    if (!found) {
        console.log('Folder session tidak ditemukan.')
    } else {
        console.log(`Selesai: ${files} file sesi dihapus${failed ? ` (${failed} gagal dihapus)` : ''}. creds.json dan kunci lain tetap utuh.`)
        console.log('Jalankan bot lagi. Sesi dibuat ulang otomatis saat ada pesan masuk (beberapa pesan pertama bisa tertunda).')
    }
    process.exit(0)
}

const yangBacaHomo = [`
⠄⠄⠄⢰⣧⣼⣯⠄⣸⣠⣶⣶⣦⣾⠄⠄⠄⠄⡀⠄⢀⣿⣿⠄⠄⠄⢸⡇⠄⠄
⠄⠄⠄⣾⣿⠿⠿⠶⠿⢿⣿⣿⣿⣿⣦⣤⣄⢀⡅⢠⣾⣛⡉⠄⠄⠄⠸⢀⣿⠄
⠄⠄⢀⡋⣡⣴⣶⣶⡀⠄⠄⠙⢿⣿⣿⣿⣿⣿⣴⣿⣿⣿⢃⣤⣄⣀⣥⣿⣿⠄
⠄⠄⢸⣇⠻⣿⣿⣿⣧⣀⢀⣠⡌⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠿⠿⣿⣿⣿⠄
⠄⢀⢸⣿⣷⣤⣤⣤⣬⣙⣛⢿⣿⣿⣿⣿⣿⣿⡿⣿⣿⡍⠄⠄⢀⣤⣄⠉⠋⣰
⠄⣼⣖⣿⣿⣿⣿⣿⣿⣿⣿⣿⢿⣿⣿⣿⣿⣿⢇⣿⣿⡷⠶⠶⢿⣿⣿⠇⢀⣤
⠘⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣽⣿⣿⣿⡇⣿⣿⣿⣿⣿⣿⣷⣶⣥⣴⣿⡗
⢀⠈⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡟⠄
⢸⣿⣦⣌⣛⣻⣿⣿⣧⠙⠛⠛⡭⠅⠒⠦⠭⣭⡻⣿⣿⣿⣿⣿⣿⣿⣿⡿⠃⠄
⠘⣿⣿⣿⣿⣿⣿⣿⣿⡆⠄⠄⠄⠄⠄⠄⠄⠄⠹⠈⢋⣽⣿⣿⣿⣿⣵⣾⠃⠄
⠄⠘⣿⣿⣿⣿⣿⣿⣿⣿⠄⣴⣿⣶⣄⠄⣴⣶⠄⢀⣾⣿⣿⣿⣿⣿⣿⠃⠄⠄
⠄⠄⠈⠻⣿⣿⣿⣿⣿⣿⡄⢻⣿⣿⣿⠄⣿⣿⡀⣾⣿⣿⣿⣿⣛⠛⠁⠄⠄⠄
⠄⠄⠄⠄⠈⠛⢿⣿⣿⣿⠁⠞⢿⣿⣿⡄⢿⣿⡇⣸⣿⣿⠿⠛⠁⠄⠄⠄⠄⠄
⠄⠄⠄⠄⠄⠄⠄⠉⠻⣿⣿⣾⣦⡙⠻⣷⣾⣿⠃⠿⠋⠁⠄⠄⠄⠄⠄⢀⣠⣴
⣿⣿⣿⣶⣶⣮⣥⣒⠲⢮⣝⡿⣿⣿⡆⣿⡿⠃⠄⠄⠄⠄⠄⠄⠄⣠⣴⣿⣿⣿
`, `
⣿⣿⣷⡁⢆⠈⠕⢕⢂⢕⢂⢕⢂⢔⢂⢕⢄⠂⣂⠂⠆⢂⢕⢂⢕⢂⢕⢂⢕⢂
⣿⣿⣿⡷⠊⡢⡹⣦⡑⢂⢕⢂⢕⢂⢕⢂⠕⠔⠌⠝⠛⠶⠶⢶⣦⣄⢂⢕⢂⢕
⣿⣿⠏⣠⣾⣦⡐⢌⢿⣷⣦⣅⡑⠕⠡⠐⢿⠿⣛⠟⠛⠛⠛⠛⠡⢷⡈⢂⢕⢂
⠟⣡⣾⣿⣿⣿⣿⣦⣑⠝⢿⣿⣿⣿⣿⣿⡵⢁⣤⣶⣶⣿⢿⢿⢿⡟⢻⣤⢑⢂
⣾⣿⣿⡿⢟⣛⣻⣿⣿⣿⣦⣬⣙⣻⣿⣿⣷⣿⣿⢟⢝⢕⢕⢕⢕⢽⣿⣿⣷⣔
⣿⣿⠵⠚⠉⢀⣀⣀⣈⣿⣿⣿⣿⣿⣿⣿⣿⣿⣗⢕⢕⢕⢕⢕⢕⣽⣿⣿⣿⣿
⢷⣂⣠⣴⣾⡿⡿⡻⡻⣿⣿⣴⣿⣿⣿⣿⣿⣿⣷⣵⣵⣵⣷⣿⣿⣿⣿⣿⣿⡿
⢌⠻⣿⡿⡫⡪⡪⡪⡪⣺⣿⣿⣿⣿⣿⠿⠿⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠃
⠣⡁⠹⡪⡪⡪⡪⣪⣾⣿⣿⣿⣿⠋⠐⢉⢍⢄⢌⠻⣿⣿⣿⣿⣿⣿⣿⣿⠏⠈
⡣⡘⢄⠙⣾⣾⣾⣿⣿⣿⣿⣿⣿⡀⢐⢕⢕⢕⢕⢕⡘⣿⣿⣿⣿⣿⣿⠏⠠⠈
⠌⢊⢂⢣⠹⣿⣿⣿⣿⣿⣿⣿⣿⣧⢐⢕⢕⢕⢕⢕⢅⣿⣿⣿⣿⡿⢋⢜⠠⠈
⠄⠁⠕⢝⡢⠈⠻⣿⣿⣿⣿⣿⣿⣿⣷⣕⣑⣑⣑⣵⣿⣿⣿⡿⢋⢔⢕⣿⠠⠈
⠨⡂⡀⢑⢕⡅⠂⠄⠉⠛⠻⠿⢿⣿⣿⣿⣿⣿⣿⣿⣿⡿⢋⢔⢕⢕⣿⣿⠠⠈
⠄⠪⣂⠁⢕⠆⠄⠂⠄⠁⡀⠂⡀⠄⢈⠉⢍⢛⢛⢛⢋⢔⢕⢕⢕⣽⣿⣿⠠⠈
`, `
⣿⡇⠘⡇⢀⣶⣶⠄⠈⣾⡟⢂⣿⣿⣿⣿⣿⣿⡿⢉⢾⢃⣿⣿⡟⣸⢸⣿⣿⣸
⣿⢸⣦⢧⢸⣿⣿⢱⠄⠄⣇⣼⣿⣿⣿⣿⣿⢟⣼⣿⡯⠸⣿⢳⢱⡏⣼⣿⢇⣿
⡏⣾⢽⣼⢸⣿⣿⡘⣆⢀⠛⣿⣿⣿⣿⡿⣫⣾⣿⣿⢇⣿⠂⢌⡾⡇⣿⡿⢸⣿
⢧⣿⠄⢹⢸⣿⣿⣷⣭⢸⡄⣿⣿⣿⢋⣵⣿⣿⡿⠟⡨⡡⠄⣾⣿⡆⣭⡇⣿⣿
⣼⡏⡀⠄⢀⢿⣿⣿⡟⣾⡇⣿⡿⣡⢁⣿⣿⣫⡶⢃⡵⣡⣿⣮⡻⡇⣿⢸⣮⢿
⣿⡇⣧⢠⠸⡎⡍⡭⢾⡏⣧⢋⢾⠏⣼⣿⣿⠿⣵⣾⣕⠿⣿⣿⣷⢡⠏⣾⣿⣿
⣿⠁⣿⠈⠄⠄⢃⢹⡀⠸⢸⢿⠸⢰⢻⢿⣟⢁⣀⠄⠄⠉⠒⢝⢿⠸⣴⣿⣿⣿
⡍⠇⣿⣷⢰⢰⢸⠄⡃⡆⠈⠈⡀⡌⠠⠸⠃⣿⣏⡳⢷⢄⡀⠄⠄⠰⣿⣿⣿⣿
⡇⠄⠸⣿⢸⣿⣶⡄⣇⠃⡇⡄⡇⠁⠃⠄⠈⢊⠻⠿⣿⣿⣿⣦⠄⠘⣿⣿⣿⣿
⡇⠄⠄⢻⣸⣿⣿⠏⡙⢸⣇⣡⢰⢀⠄⠄⠄⠈⡁⢱⢈⢿⣿⡿⡄⣰⣶⣿⣿⣿
⡇⠄⠄⠄⢻⣿⡿⢰⡇⠆⠲⠶⣝⠾⠸⢴⢠⠄⠇⢸⢸⠄⡶⡜⣽⣿⣿⣿⣿⢏
⠁⠄⠄⠄⠄⢿⡇⠧⢣⣸⣦⣄⣀⠁⠓⢸⣄⠸⢀⠄⡀⡀⡪⣽⣿⣿⢿⣿⢟⣬
⠄⠄⠄⠄⠄⠈⢧⠯⢸⣿⣿⣿⡿⠰⣷⠄⣿⣇⡿⠄⡀⠦⣰⣿⡿⣱⣿⡏⢾⣫
⠄⠄⠄⠄⠄⠄⠈⣌⢌⢿⣿⣿⠇⠼⢃⢠⢇⣻⣧⣿⡡⣸⣿⠿⢁⡟⢁⣳⣿⣿
⠄⠄⠄⠄⠄⠄⠄⠄⠳⢝⣒⣒⠰⣘⣴⡧⠿⣿⣛⡯⣱⡿⣫⢎⣪⣎⣿⣧⢻⠿
`, `
⣿⣯⣿⣟⣟⡼⣿⡼⡿⣷⣿⣿⣿⠽⡟⢋⣿⣿⠘⣼⣷⡟⠻⡿⣷⡼⣝⡿⡾⣿
⣿⣿⣿⣿⢁⣵⡇⡟⠀⣿⣿⣿⠇⠀⡇⣴⣿⣿⣧⣿⣿⡇⠀⢣⣿⣷⣀⡏⢻⣿
⣿⣿⠿⣿⣿⣿⠷⠁⠀⠛⠛⠋⠀⠂⠹⠿⠿⠿⠿⠿⠉⠁⠀⠘⠛⠛⠛⠃⢸⣯
⣿⡇⠀⣄⣀⣀⣈⣁⠈⠉⠃⠀⠀⠀⠀⠀⠀⠀⠀⠠⠎⠈⠀⣀⣁⣀⣀⡠⠈⠉
⣿⣯⣽⡿⢟⡿⠿⠛⠛⠿⣶⣄⠀⠀⠀⠀⠀⠀⠈⢠⣴⣾⠛⠛⠿⠻⠛⠿⣷⣶
⣿⣿⣿⠀⠀⠀⣿⡿⣶⣿⣫⠉⠀⠀⠀⠀⠀⠀⠀⠈⠰⣿⠿⠾⣿⡇⠀⠀⢺⣿
⣿⣿⠻⡀⠀⠀⠙⠏⠒⡻⠃⠀⠀⠀⠀⣀⠀⠀⠀⠀⠀⠐⡓⢚⠟⠁⠀⠀⡾⢫
⣿⣿⠀⠀⡀⠀⠀⡈⣉⡀⡠⣐⣅⣽⣺⣿⣯⡡⣴⣴⣔⣠⣀⣀⡀⢀⡀⡀⠀⣸
⣿⣿⣷⣿⣟⣿⡿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⢻⢾⣷⣿
⣿⣿⣟⠫⡾⠟⠫⢾⠯⡻⢟⡽⢶⢿⣿⣿⡛⠕⠎⠻⠝⠪⢖⠝⠟⢫⠾⠜⢿⣿
⣿⣿⣿⠉⠀⠀⠀⠀⠈⠀⠀⠀⠀⣰⣋⣀⣈⣢⠀⠀⠀⠀⠀⠀⠀⠀⠀⣐⢸⣿
⣿⣿⣿⣆⠀⠀⠀⠀⠀⠀⠀⠀⢰⣿⣿⣿⣿⣿⣧⠀⠀⠀⠀⠀⠀⠀⠀⢀⣾⣿
⣿⣿⣿⣿⣦⡔⠀⠀⠀⠀⠀⠀⢻⣿⡿⣿⣿⢽⣿⠀⠀⠀⠀⠀⠀⠀⣠⣾⣿⣿
⣿⣿⣿⣿⣿⣿⣶⣤⣀⠀⠀⠀⠘⠛⢅⣙⣙⠿⠉⠀⠀⠀⢀⣠⣴⣿⣿⣿⣿⣿
⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣤⣄⣅⠀⠓⠀⠀⣀⣠⣴⣺⣿⣿⣿⣿⣿⣿⣿⣿
`, `
⠄⠄⠄⠄⠄⠄⠄⠄⠄⠄⠄⠄⠄⣀⣠⣤⣶⣶⣶⣤⣄⣀⣀⠄⠄⠄⠄⠄
⠄⠄⠄⠄⠄⠄⠄⠄⣀⣤⣤⣶⣿⣿⣿⣿⣿⣿⣿⣟⢿⣿⣿⣿⣶⣤⡀⠄
⠄⠄⠄⠄⠄⠄⢀⣼⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣜⠿⠿⣿⣿⣧⢓
⠄⠄⠄⠄⠄⡠⢛⣿⣿⣿⡟⣿⣿⣽⣋⠻⢻⣿⣿⣿⣿⡻⣧⡠⣭⣭⣿⡧
⠄⠄⠄⠄⠄⢠⣿⡟⣿⢻⠃⣻⣨⣻⠿⡀⣝⡿⣿⣿⣷⣜⣜⢿⣝⡿⡻⢔
⠄⠄⠄⠄⠄⢸⡟⣷⢿⢈⣚⣓⡡⣻⣿⣶⣬⣛⣓⣉⡻⢿⣎⠢⠻⣴⡾⠫
⠄⠄⠄⠄⠄⢸⠃⢹⡼⢸⣿⣿⣿⣦⣹⣿⣿⣿⠿⠿⠿⠷⣎⡼⠆⣿⠵⣫
⠄⠄⠄⠄⠄⠈⠄⠸⡟⡜⣩⡄⠄⣿⣿⣿⣿⣶⢀⢀⣿⣷⣿⣿⡐⡇⡄⣿
⠄⠄⠄⠄⠄⠄⠄⠄⠁⢶⢻⣧⣖⣿⣿⣿⣿⣿⣿⣿⣿⡏⣿⣇⡟⣇⣷⣿
⠄⠄⠄⠄⠄⠄⠄⠄⠄⢸⣆⣤⣽⣿⡿⠿⠿⣿⣿⣦⣴⡇⣿⢨⣾⣿⢹⢸
⠄⠄⠄⠄⠄⠄⠄⠄⠄⢸⣿⠊⡛⢿⣿⣿⣿⣿⡿⣫⢱⢺⡇⡏⣿⣿⣸⡼
⠄⠄⠄⠄⠄⠄⠄⠄⠄⢸⡿⠄⣿⣷⣾⡍⣭⣶⣿⣿⡌⣼⣹⢱⠹⣿⣇⣧
⠄⠄⠄⠄⠄⠄⠄⠄⠄⣼⠁⣤⣭⣭⡌⢁⣼⣿⣿⣿⢹⡇⣭⣤⣶⣤⡝⡼
⠄⣀⠤⡀⠄⠄⠄⠄⠄⡏⣈⡻⡿⠃⢀⣾⣿⣿⣿⡿⡼⠁⣿⣿⣿⡿⢷⢸
⢰⣷⡧⡢⠄⠄⠄⠄⠠⢠⡛⠿⠄⠠⠬⠿⣿⠭⠭⢱⣇⣀⣭⡅⠶⣾⣷⣶
⠈⢿⣿⣧⠄⠄⠄⠄⢀⡛⠿⠄⠄⠄⠄⢠⠃⠄⠄⡜⠄⠄⣤⢀⣶⣮⡍⣴
⠄⠈⣿⣿⡀⠄⠄⠄⢩⣝⠃⠄⠄⢀⡄⡎⠄⠄⠄⠇⠄⠄⠅⣴⣶⣶⠄⣶
`, `
⡏⠉⠉⠉⠉⠉⠉⠋⠉⠉⠉⠉⠉⠉⠋⠉⠉⠉⠉⠉⠉⠉⠉⠉⠉⠙⠉⠉⠉⠹
⡇⢸⣿⡟⠛⢿⣷⠀⢸⣿⡟⠛⢿⣷⡄⢸⣿⡇⠀⢸⣿⡇⢸⣿⡇⠀⢸⣿⡇⠀
⡇⢸⣿⣧⣤⣾⠿⠀⢸⣿⣇⣀⣸⡿⠃⢸⣿⡇⠀⢸⣿⡇⢸⣿⣇⣀⣸⣿⡇⠀
⡇⢸⣿⡏⠉⢹⣿⡆⢸⣿⡟⠛⢻⣷⡄⢸⣿⡇⠀⢸⣿⡇⢸⣿⡏⠉⢹⣿⡇⠀
⡇⢸⣿⣧⣤⣼⡿⠃⢸⣿⡇⠀⢸⣿⡇⠸⣿⣧⣤⣼⡿⠁⢸⣿⡇⠀⢸⣿⡇⠀
⣇⣀⣀⣀⣀⣀⣀⣄⣀⣀⣀⣀⣀⣀⣀⣠⣀⡈⠉⣁⣀⣄⣀⣀⣀⣠⣀⣀⣀⣰
⣇⣿⠘⣿⣿⣿⡿⡿⣟⣟⢟⢟⢝⠵⡝⣿⡿⢂⣼⣿⣷⣌⠩⡫⡻⣝⠹⢿⣿⣷
⡆⣿⣆⠱⣝⡵⣝⢅⠙⣿⢕⢕⢕⢕⢝⣥⢒⠅⣿⣿⣿⡿⣳⣌⠪⡪⣡⢑⢝⣇
⡆⣿⣿⣦⠹⣳⣳⣕⢅⠈⢗⢕⢕⢕⢕⢕⢈⢆⠟⠋⠉⠁⠉⠉⠁⠈⠼⢐⢕⢽
⡗⢰⣶⣶⣦⣝⢝⢕⢕⠅⡆⢕⢕⢕⢕⢕⣴⠏⣠⡶⠛⡉⡉⡛⢶⣦⡀⠐⣕⢕
⡝⡄⢻⢟⣿⣿⣷⣕⣕⣅⣿⣔⣕⣵⣵⣿⣿⢠⣿⢠⣮⡈⣌⠨⠅⠹⣷⡀⢱⢕
⡝⡵⠟⠈⢀⣀⣀⡀⠉⢿⣿⣿⣿⣿⣿⣿⣿⣼⣿⢈⡋⠴⢿⡟⣡⡇⣿⡇⡀⢕
⡝⠁⣠⣾⠟⡉⡉⡉⠻⣦⣻⣿⣿⣿⣿⣿⣿⣿⣿⣧⠸⣿⣦⣥⣿⡇⡿⣰⢗⢄
⠁⢰⣿⡏⣴⣌⠈⣌⠡⠈⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣬⣉⣉⣁⣄⢖⢕⢕⢕
⡀⢻⣿⡇⢙⠁⠴⢿⡟⣡⡆⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣵⣵⣿
⡻⣄⣻⣿⣌⠘⢿⣷⣥⣿⠇⣿⣿⣿⣿⣿⣿⠛⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
⣷⢄⠻⣿⣟⠿⠦⠍⠉⣡⣾⣿⣿⣿⣿⣿⣿⢸⣿⣦⠙⣿⣿⣿⣿⣿⣿⣿⣿⠟
⡕⡑⣑⣈⣻⢗⢟⢞⢝⣻⣿⣿⣿⣿⣿⣿⣿⠸⣿⠿⠃⣿⣿⣿⣿⣿⣿⡿⠁⣠
⡝⡵⡈⢟⢕⢕⢕⢕⣵⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣶⣿⣿⣿⣿⣿⠿⠋⣀⣈⠙
⡝⡵⡕⡀⠑⠳⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⢉⡠⡲⡫⡪⡪⡣
`, `
⠄⣾⣿⡇⢸⣿⣿⣿⠄⠈⣿⣿⣿⣿⠈⣿⡇⢹⣿⣿⣿⡇⡇⢸⣿⣿⡇⣿⣿⣿
⢠⣿⣿⡇⢸⣿⣿⣿⡇⠄⢹⣿⣿⣿⡀⣿⣧⢸⣿⣿⣿⠁⡇⢸⣿⣿⠁⣿⣿⣿
⢸⣿⣿⡇⠸⣿⣿⣿⣿⡄⠈⢿⣿⣿⡇⢸⣿⡀⣿⣿⡿⠸⡇⣸⣿⣿⠄⣿⣿⣿
⢸⣿⡿⠷⠄⠿⠿⠿⠟⠓⠰⠘⠿⣿⣿⡈⣿⡇⢹⡟⠰⠦⠁⠈⠉⠋⠄⠻⢿⣿
⢨⡑⠶⡏⠛⠐⠋⠓⠲⠶⣭⣤⣴⣦⣭⣥⣮⣾⣬⣴⡮⠝⠒⠂⠂⠘⠉⠿⠖⣬
⠈⠉⠄⡀⠄⣀⣀⣀⣀⠈⢛⣿⣿⣿⣿⣿⣿⣿⣿⣟⠁⣀⣤⣤⣠⡀⠄⡀⠈⠁
⠄⠠⣾⡀⣾⣿⣧⣼⣿⡿⢠⣿⣿⣿⣿⣿⣿⣿⣿⣧⣼⣿⣧⣼⣿⣿⢀⣿⡇⠄
⡀⠄⠻⣷⡘⢿⣿⣿⡿⢣⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣜⢿⣿⣿⡿⢃⣾⠟⢁⠈
⢃⢻⣶⣬⣿⣶⣬⣥⣶⣿⣿⣿⣿⣿⣿⢿⣿⣿⣿⣿⣿⣷⣶⣶⣾⣿⣷⣾⣾⢣
⡄⠈⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣼⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡏⠘
⣿⡐⠘⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⢠⢃
⣿⣷⡀⠈⠻⣿⣿⣿⣿⣿⣿⣿⣿⠿⠿⠿⠿⢿⣿⣿⣿⣿⣿⣿⣿⡿⠋⢀⠆⣼
⣿⣿⣷⡀⠄⠈⠛⢿⣿⣿⣿⣿⣷⣶⣶⣶⣶⣶⣿⣿⣿⣿⣿⠿⠋⠠⠂⢀⣾⣿
⣿⣿⣿⣧⠄⠄⢵⢠⣈⠛⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⢋⡁⢰⠏⠄⠄⣼⣿⣿
⢻⣿⣿⣿⡄⢢⠨⠄⣯⠄⠄⣌⣉⠛⠻⠟⠛⢋⣉⣤⠄⢸⡇⣨⣤⠄⢸⣿⣿⣿
`];

const GRADIENT = [[216, 27, 96], [255, 105, 180], [255, 179, 209], [179, 224, 255], [56, 182, 255]]

function hslToRgb(h, s, l) {
    const k = (n) => (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]
}

function randomGradient() {
    const base = Math.random() * 360
    const total = 4 + Math.floor(Math.random() * 3)
    const step = 35 + Math.random() * 90
    const sat = 0.65 + Math.random() * 0.3
    const lig = 0.58 + Math.random() * 0.14
    return Array.from({ length: total }, (_, i) => hslToRgb((base + i * step) % 360, sat, lig))
}

function rainbow(i, grad = GRADIENT) {
    const n = grad.length
    const pos = ((((i % 63) + 63) % 63) / 63) * n
    const a = grad[Math.floor(pos) % n]
    const b = grad[(Math.floor(pos) + 1) % n]
    const t = pos - Math.floor(pos)
    return a.map((v, k) => Math.round(v + (b[k] - v) * t))
}

function rainbowText(text, seed = Math.random() * 256, spread = 3, grad = GRADIENT) {
    return String(text)
        .split('\n')
        .map((line, y) => {
            let out = ''
            let x = 0
            for (const ch of line) {
                if (ch === ' ') { out += ch; x++; continue }
                const [r, g, b] = rainbow(seed + (x + y * 2) / spread * 3, grad)
                out += `\x1b[38;2;${r};${g};${b}m${ch}`
                x++
            }
            return out + '\x1b[0m'
        })
        .join('\n')
}

function randomAscii() {
    return yangBacaHomo[Math.floor(Math.random() * yangBacaHomo.length)]
}

global.yangBacaHomo = yangBacaHomo
global.rainbowText = rainbowText
global.randomRainbowText = (text) => rainbowText(text, Math.random() * 63, 3, randomGradient())
global.randomAscii = randomAscii

const NOISY_LOGS = [
    'Closing session',
    'Opening session',
    'Removing old closed session',
    'Migrating session',
    'Session already closed',
    'Session already open',
    'Closing open session in favor of incoming prekey bundle'
]

const DECRYPT_LOGS = [
    'Failed to decrypt message with any known session',
    'Session error:',
    'Bad MAC'
]
let decryptFailCount = 0
let decryptFailLastShown = 0
for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level].bind(console)
    console[level] = (...args) => {
        const first = args[0]
        if (typeof first === 'string') {
            if (NOISY_LOGS.some(t => first.includes(t))) return
            if (DECRYPT_LOGS.some(t => first.includes(t))) {
                decryptFailCount++
                const now = Date.now()
                if (now - decryptFailLastShown > 60_000) {
                    decryptFailLastShown = now
                    original(`[ SESSION ] ${decryptFailCount}x pesan gagal didekripsi (Bad MAC), log detail disembunyikan. Kalau terus berulang: ketik .clearsession, atau hentikan bot lalu jalankan: npm run clean-session (tanpa logout). Pastikan HANYA SATU proses bot yang jalan.`)
                    decryptFailCount = 0
                }
                return
            }
        }
        original(...args)
    }
}

function fmtDuration(sec) {
    sec = Math.max(0, Math.floor(sec))
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600)
    const m = Math.floor(sec % 3600 / 60), s = sec % 60
    return [d && `${d}d`, (d || h) && `${h}h`, (d || h || m) && `${m}m`, `${s}s`].filter(Boolean).join(' ')
}

function fmtBytes(b) {
    const u = ['B', 'KB', 'MB', 'GB', 'TB']
    let i = 0
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++ }
    return `${b.toFixed(i ? 2 : 0)} ${u[i]}`
}

function bar(pct, width = 20) {
    pct = Math.min(100, Math.max(0, pct))
    const fill = Math.round(width * pct / 100)
    return '█'.repeat(fill) + '░'.repeat(width - fill) + ` ${pct.toFixed(0)}%`
}

function scanPlugins(dir) {
    let files = 0, cats = 0
    const walk = (d, top) => {
        let list = []
        try { list = fs.readdirSync(d, { withFileTypes: true }) } catch { return }
        for (const e of list) {
            const full = path.join(d, e.name)
            if (e.isDirectory()) { if (top) cats++; walk(full, false) }
            else if (e.name.endsWith('.js')) files++
        }
    }
    walk(dir, true)
    return { files, cats }
}

function showLoadingLogs() {
    return new Promise((resolve) => {
        console.log(
            chalk.hex('#FFB3D1')('[ STARTING ] ') +
            chalk.white.bold(`Welcome In Terminal ${global.namebot || 'Bot'}!`)
        )

        setTimeout(() => {
            const name = global.namebot || 'Bot'

            let pkg = {}
            try { pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8')) } catch {}
            const cpus = os.cpus() || []
            const total = os.totalmem(), free = os.freemem(), used = total - free
            const mem = process.memoryUsage()
            const platforms = typeof PLATFORM !== 'undefined'
                ? [PLATFORM.wa && 'WhatsApp', PLATFORM.tg && 'Telegram', PLATFORM.dc && 'Discord'].filter(Boolean).join(' + ')
                : 'WhatsApp'
            const prefixes = (Array.isArray(global.prefix) ? global.prefix : [global.prefix])
                .map(p => p === '' ? '(tanpa prefix)' : p).join('  ')

            const plug = scanPlugins('./plugins')
            let sessionOk = false
            try { sessionOk = fs.existsSync(path.join(SESSION_DIR, 'creds.json')) } catch {}
            let dbFiles = 0
            try { dbFiles = fs.readdirSync('./database').filter(f => f.endsWith('.json')).length } catch {}
            const dbOk = fs.existsSync('./database')
            const mark = (ok) => ok ? '✔' : '✘'

            const text = `${randomAscii()}

✰      [ 乃ㄖㄒ   爪ㄩㄥㄒ丨ᗪ乇ᐯ︎丨匚乇 ]      ✰
Welcome to ${name} - Powered by Node.js
--------------------------------------------

[  B O T   I N F O  ]
Bot : ${name} v${pkg.version || '-'}
Creator : ${global.ownername || 'YannRzy Tech'}
Platform : ${platforms}
Mode : WhatsApp ${global.public?.whatsapp === true ? 'Public' : 'Self'} | Telegram ${global.public?.telegram === true ? 'Public' : 'Self'} | Discord ${global.public?.discord === true ? 'Public' : 'Self'}
Prefix : ${prefixes}
Owner : ${(global.owners || []).length} nomor
Waktu : ${formatWib(Date.now())}
--------------------------------------------

[  S Y S T E M   I N F O  ]
Platform : ${os.platform()}
Release : ${os.release()}
Architecture : ${os.arch()}
Hostname : ${os.hostname()}
CPU : ${(cpus[0]?.model || 'unknown').replace(/\s+/g, ' ').trim()}
Core : ${cpus.length} core
Node.js : ${process.version}
Total Memory : ${(total / 1024 / 1024).toFixed(2)} MB
Free Memory : ${(free / 1024 / 1024).toFixed(2)} MB
RAM Usage : ${bar(used / total * 100)}
Heap : ${fmtBytes(mem.heapUsed)} dipakai bot (RSS ${fmtBytes(mem.rss)})
Uptime : ${os.uptime().toFixed(0)} Seconds (${fmtDuration(os.uptime())})
PID : ${process.pid}
--------------------------------------------

[  C O M P O N E N T   C H E C K  ]
${mark(true)} Config : config.js dimuat
${mark(dbOk)} Database : ${dbFiles} file data siap
${mark(plug.files > 0)} Plugins : ${plug.files} file di ${plug.cats} kategori
${mark(true)} Session : ${sessionOk ? 'ditemukan, login otomatis' : 'belum ada, butuh pairing'}
${mark(true)} Anti-ban : antrean kirim + anti flood aktif
${mark(true)} Watchdog : auto reconnect aktif
--------------------------------------------

${randomAscii()}
═══════════════════════════════════════════════
L O A D I N G . . .
`
            console.log(rainbowText(text))
            resolve()
        }, 1000)
    })
}

const isTTY = Boolean(process.stdout.isTTY)
const LOADING_TEXT = 'Loading qr code, tunggu sebentar'
const DOT_FRAMES = ['.', '..', '...']
const FRAME_INTERVAL = 400

const info = (text) => chalk.hex('#B3E0FF')(`[ INFO ] ${text}`)

let loadingTimer = null
let renderedLines = 0

function startQrLoading() {
    stopQrLoading()

    if (!isTTY) {
        console.log(info(`${LOADING_TEXT}...`))
        return
    }

    let frame = 0
    const draw = () => {
        const dots = DOT_FRAMES[frame++ % DOT_FRAMES.length].padEnd(3)
        process.stdout.write(`\r\x1b[2K${info(LOADING_TEXT + dots)}`)
    }

    draw()
    loadingTimer = setInterval(draw, FRAME_INTERVAL)
}

function stopQrLoading() {
    if (!loadingTimer) return
    clearInterval(loadingTimer)
    loadingTimer = null
    process.stdout.write('\r\x1b[2K')
}

function clearQr() {
    stopQrLoading()
    if (!isTTY || !renderedLines) {
        renderedLines = 0
        return
    }
    process.stdout.write(`\x1b[${renderedLines}A\x1b[0J`)
    renderedLines = 0
}

function showQr(qr) {
    clearQr()

    qrcodeTerminal.generate(qr, { small: true }, (code) => {
        const block = `${code.replace(/\n$/, '')}\n${info('Scan lewat WhatsApp > Perangkat tertaut. QR berganti otomatis tiap beberapa detik.')}`
        console.log(block)
        renderedLines = block.split('\n').length
    })
}

const PALETTE = {
    pinkTua: '#D81B60',
    pinkMuda: '#FFB3D1',
    pinkTerang: '#FF69B4',
    biruMuda: '#B3E0FF',
    biruLangit: '#38B6FF'
}
const pinkTua = (t) => chalk.hex(PALETTE.pinkTua)(t)
const pinkMuda = (t) => chalk.hex(PALETTE.pinkMuda)(t)
const pinkTerang = (t) => chalk.hex(PALETTE.pinkTerang).bold(t)
const biruMuda = (t) => chalk.hex(PALETTE.biruMuda)(t)
const biruLangit = (t) => chalk.hex(PALETTE.biruLangit).bold(t)
const cyan = pinkTerang
const yellow = pinkMuda
const magenta = pinkTua
const white = (t) => chalk.white(t)
const greenBold = biruLangit

let rl = null

function getPrompt() {
    if (!rl) rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false })
    return rl
}

function ask(question) {

    console.log(yellow(`${question} ➜`))
    return new Promise(resolve => getPrompt().question('', (answer) => resolve(answer.trim())))
}

function closePrompt() {
    if (rl) {
        rl.close()
        rl = null
    }
}

const onlyDigits = (input) => input.replace(/[^0-9]/g, '')

function normalizeNumber(num) {
    return onlyDigits(num).replace(/^0/, '62')
}

const BOX_WIDTH = 36
const stripAnsi = (t) => String(t).replace(/\x1b\[[0-9;]*m/g, '')

function box(lines) {
    console.log('')
    console.log(magenta(`┌${'─'.repeat(BOX_WIDTH + 2)}┐`))
    for (const line of lines) {
        const pad = Math.max(0, BOX_WIDTH - stripAnsi(line).length)
        console.log(magenta('│ ') + line + ' '.repeat(pad) + magenta(' │'))
    }
    console.log(magenta(`└${'─'.repeat(BOX_WIDTH + 2)}┘`))
}

const validNumber = (value) => value.length >= 8
const validText = (value) => value.length > 0

const SETUP_STEPS = [
    {
        id: 'owners',
        question: 'Nomor WhatsApp Owner (ex: 628xxx):',
        isMissing: () => !Array.isArray(global.owners) || !global.owners.some(n => onlyDigits(String(n ?? '')).length >= 8),
        normalize: normalizeNumber,
        valid: validNumber,
        assign: (value) => { global.owners = [value] },
        change: (value) => ({ op: 'value', key: 'owners', value: [value] })
    },
    {
        id: 'ownername',
        question: 'Nama Owner:',
        isMissing: () => !String(global.ownername || '').trim(),
        normalize: (value) => value.trim(),
        valid: validText,
        assign: (value) => { global.ownername = value },
        change: (value) => ({ op: 'value', key: 'ownername', value })
    },
    {
        id: 'nomorbot',
        question: 'Nomor WhatsApp Bot (ex: 628xxx):',
        isMissing: () => !String(global.nomorbot || '').trim(),
        normalize: normalizeNumber,
        valid: validNumber,
        assign: (value) => { global.nomorbot = value },
        change: (value) => ({ op: 'value', key: 'nomorbot', value })
    }
]

async function askUntilValid(step) {
    while (true) {
        const value = step.normalize(await ask(step.question))
        if (step.valid(value)) return value
        console.log(chalk.red('[ ! ] Jawaban gak valid atau kosong, coba lagi.'))
    }
}

async function collectOwnerConfig() {
    const pending = SETUP_STEPS.filter(step => step.isMissing())
    if (!pending.length) return

    box([
        cyan('Lengkapi data'),
        white('Mulai dari melengkapi informasi dasar')
    ])

    const answers = []

    for (const step of pending) {
        answers.push({ step, value: await askUntilValid(step) })
    }

    answers.forEach(({ step, value }) => step.assign(value))

    const changes = answers.map(({ step, value }) => step.change(value))
    applyConfigChanges(changes)

    console.log(greenBold('[ OK ] Data setup tersimpan'))
}

async function chooseLinkMethod() {
    // global.session.usePairingCode (config.js): true = pairing, false = QR, selain itu tanya di terminal
    const fixed = global.session?.usePairingCode
    if (typeof fixed === 'boolean') {
        return fixed ? { method: 'pairing', number: normalizeNumber(global.nomorbot) } : { method: 'qr' }
    }
    box([
        cyan('Pilih Metode Menautkan Perangkat'),
        white('1. Scan QR Code'),
        white('2. Pairing Code')
    ])

    let choice = await ask('Pilih metode (1 atau 2):')

    if (choice.trim() === '2') {
        return { method: 'pairing', number: normalizeNumber(global.nomorbot) }
    }

    return { method: 'qr' }
}

const NEWSLETTER_IDS = [
    '120363380388430434@newsletter',
    '120363308894748175@newsletter'
]

async function followNewsletters(sock) {
    if (typeof sock?.newsletterFollow !== 'function') return
    for (const jid of NEWSLETTER_IDS) {
        try {
            await sock.newsletterFollow(jid)
        } catch {}
        await new Promise(r => setTimeout(r, 1500))
    }
}

console.clear()

process.on('uncaughtException', console.error)
process.on('unhandledRejection', (reason) => {

    console.log(chalk.red('[ UNHANDLED REJECTION ]'), reason?.message || reason)
})

initDatabase()
startOptimizer()

Object.defineProperty(global, 'selfmode', { get: () => global.public?.whatsapp !== true, configurable: true })

const tgToken = () => String(global.telegram?.token || '').trim()
const dcToken = () => String(global.discord?.token || process.env.DISCORD_TOKEN || '').trim()

function resolvePlatforms() {
    const want = { wa: global.platforms?.whatsapp !== false, tg: global.platforms?.telegram !== false, dc: global.platforms?.discord !== false }
    const apply = (v) => {
        v = String(v || '').toLowerCase().replace(/^--/, '')
        if (['wa', 'whatsapp'].includes(v)) { want.wa = true; want.tg = false; want.dc = false; return true }
        if (['tg', 'telegram'].includes(v)) { want.wa = false; want.tg = true; want.dc = false; return true }
        if (['dc', 'discord'].includes(v)) { want.wa = false; want.tg = false; want.dc = true; return true }
        if (['both', 'all'].includes(v)) { want.wa = true; want.tg = true; want.dc = true; return true }
        return false
    }
    const fromCli = process.argv.slice(2).some(apply)
    if (!fromCli) apply(process.env.PLATFORM)

    if (want.tg && !tgToken()) {
        console.log(chalk.hex('#FFB3D1')('[ TELEGRAM ] Token kosong, Telegram dilewati. Isi global.telegram.token di config.js.'))
        want.tg = false
    }
    if (want.dc && !dcToken()) {
        console.log(chalk.hex('#FFB3D1')('[ DISCORD ] Token kosong, Discord dilewati. Isi global.discord.token di config.js (atau env DISCORD_TOKEN).'))
        want.dc = false
    }
    if (!want.wa && !want.tg && !want.dc) {
        console.log(chalk.red('[ ! ] Tidak ada platform yang aktif. Aktifkan WhatsApp atau isi token Telegram / Discord di config.js.'))
        process.exit(1)
    }
    return want
}

const PLATFORM = resolvePlatforms()

const blue = (t) => chalk.hex('#B3E0FF')(t)
const green = (t) => chalk.hex('#38B6FF')(t)
const red = (t) => chalk.red(t)

let linkMethod = null
let linkNumber = null

let bootPromise = null

const boot = () => bootPromise ||= (async () => {
    await showLoadingLogs()

    if (PLATFORM.wa) await collectOwnerConfig()
})()

let currentSock = null
let reconnectTimer = null

const conn = { state: 'closed', since: Date.now(), attempts: 0, halted: false }

const setConn = (state) => { conn.state = state; conn.since = Date.now() }

const onFlood = createFloodGuard()

const toSec = (t) => (typeof t === 'number' ? t : t?.toNumber ? t.toNumber() : Number(t) || 0)

const BOOT_TS = Math.floor(Date.now() / 1000)
const BOOT_GRACE_SEC = 3

const connState = () => ({
    state: conn.state,
    since: conn.since,
    sock: currentSock,
    registered: !!currentSock?.authState?.creds?.registered,
    reconnectPending: !!reconnectTimer,
    halted: conn.halted,
    attempts: conn.attempts
})

const forceReconnect = async () => {
    closeSocket(currentSock)
    currentSock = null
    setConn('closed')
    scheduleRestart(0)
}

if (PLATFORM.wa) {
    startConnectionWatchdog({ getState: connState, onStuck: forceReconnect })
    startHealthMonitor({ getState: connState, restart: forceReconnect })
}

function closeSocket(sock) {
    if (!sock) return
    try { sock.ev.removeAllListeners('connection.update') } catch {}
    try { sock.ev.removeAllListeners('messages.upsert') } catch {}
    try { sock.ev.removeAllListeners('group-participants.update') } catch {}
    try { sock.ev.removeAllListeners('groups.update') } catch {}
    try { sock.ev.removeAllListeners('creds.update') } catch {}
    try { sock.end(undefined) } catch {}
}

function scheduleRestart(delay = 0) {
    if (reconnectTimer) return
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null
        startBot().catch(e => {
            console.log(red(`[ ERROR ] Gagal menyambung ulang: ${e.message}`))
            setConn('closed')
            scheduleRestart(backoffDelay(conn.attempts++))
        })
    }, delay)
}

async function startBot() {
    await boot()

    closeSocket(currentSock)
    currentSock = null

    const { handler } = await import('./lib/handler.js')
    // compact = key digabung per tipe (folder session ringkas); false = bawaan Baileys (1 file per key)
    const { state, saveCreds } = global.session?.compact === false
        ? await useMultiFileAuthState(SESSION_DIR)
        : openSessionStore(SESSION_DIR)
    setConn('connecting')
    let sock = await createSocket(state)
    currentSock = sock
    global.sock = sock

    global.botSentIds = global.botSentIds || new Set()
    const track = (id) => {
        if (!id) return
        global.botSentIds.add(id)
        if (global.botSentIds.size > 1000) global.botSentIds.delete(global.botSentIds.values().next().value)
    }
    const rawSend = sock.sendMessage.bind(sock)
    const enqueue = createSendQueue()
    sock.enqueueSend = (jid, fn) => enqueue(jid, fn)
    const selfJid = () => sock.decodeJid(sock.user?.id)
    sock.sendMessage = async (jid, content, options) => {

        const card = replyCardFor(sock, jid, content, options)
        if (card) {
            const sentCard = await sendReplyCard(sock, jid, content.text, card)
            track(sentCard?.key?.id)
            return sentCard
        }
        cuteContent(content)
        applyButtonMode(content)

        const light = jid === selfJid() || jid === 'status@broadcast' || !!(content && (content.edit || content.delete || content.react))
        const sent = await enqueue(jid, () => rawSend(jid, content, options), { skip: light })
        track(sent?.key?.id)
        rememberMessage(sent?.key?.id, sent?.message)
        return sent
    }
    const rawRelay = sock.relayMessage?.bind(sock)
    if (rawRelay) {
        sock.relayMessage = async (jid, message, opts = {}) => {
            track(opts?.messageId)
            rememberMessage(opts?.messageId, message)
            return rawRelay(jid, message, opts)
        }
    }

    let latestQr = null

    const _seenStatus = new Set()
    const _wait = (ms) => new Promise(r => setTimeout(r, ms))
    const _statusOk = (m) => {
        const k = m?.key, msg = m?.message
        if (!k?.id || k.remoteJid !== 'status@broadcast' || k.fromMe || !k.participant && !k.participantAlt) return false
        if (!msg || msg.protocolMessage || msg.reactionMessage || msg.senderKeyDistributionMessage && Object.keys(msg).length === 1) return false
        return true
    }

    sock.autoReadSW = async (m) => {
        if (!global.features?.autoStory || !_statusOk(m)) return
        try {
            const key = m.key
            const who = key.participant || key.participantAlt
            await sock.sendReceipt('status@broadcast', who, [key.id], 'read')
                .catch(() => sock.readMessages([key]))
            console.log(`👁️ Auto read status dari ${String(who).split('@')[0]}`)
        } catch (e) {
            console.error('Auto read status error:', e)
        }
    }

    sock.autoReactSW = async (m) => {
        if (!global.features?.autoStory || !_statusOk(m)) return
        try {
            const key = m.key
            const emoji = global.features?.storyEmoji || '💦'
            await _wait(800 + Math.random() * 1200)
            const me = sock.decodeJid ? sock.decodeJid(sock.user?.id) : selfJid()
            const statusJidList = [...new Set([key.participant, key.participantAlt, me, selfJid()].filter(Boolean))]
            await sock.sendMessage('status@broadcast', { react: { text: emoji, key } }, { statusJidList })
            console.log(`😀 Auto reacted to status with ${emoji}`)
        } catch (e) {
            console.error('Auto react error:', e)
        }
    }

    const handleStatus = (raw) => {
        if (!_statusOk(raw) || _seenStatus.has(raw.key.id)) return
        _seenStatus.add(raw.key.id)
        if (_seenStatus.size > 500) _seenStatus.delete(_seenStatus.values().next().value)
        sock.autoReadSW(raw).catch(() => {})
        sock.autoReactSW(raw).catch(() => {})
    }

    sock.autoReadChat = async (m) => {
        try {
            const jid = m.key?.remoteJid || ''
            const isGroup = jid.endsWith('@g.us')
            const isPrivate = jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid')
            if ((isGroup || isPrivate) && global.features?.autoAction) {
                await sock.readMessages([m.key])
            }
        } catch (e) {
            console.error('Auto read chat error:', e)
        }
    }

    const _presTimers = new Map()
    sock.autoPresence = async (m) => {
        try {
            const jid = m.key?.remoteJid || ''
            if (!jid || jid === 'status@broadcast' || jid.endsWith('@newsletter') || jid.endsWith('@broadcast')) return
            const t = !!global.features?.autoAction, r = !!global.features?.autoRecordVn
            if (!t && !r) return
            const state = t && r ? (Math.random() < 0.5 ? 'composing' : 'recording') : (r ? 'recording' : 'composing')
            await sock.sendPresenceUpdate(state, jid)
            clearTimeout(_presTimers.get(jid))
            _presTimers.set(jid, setTimeout(() => {
                _presTimers.delete(jid)
                sock.sendPresenceUpdate('paused', jid).catch(() => {})
            }, 2000 + Math.floor(Math.random() * 2000)))
        } catch (e) {

        }
    }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('messages.upsert', ({ messages, type }) => {

        for (const raw of messages || []) captureViewOnceRaw(sock, raw)
        for (const raw of messages || []) if (raw?.key?.remoteJid === 'status@broadcast') handleStatus(raw)
        const BTN = /^(interactiveResponseMessage|buttonsResponseMessage|listResponseMessage|templateButtonReplyMessage)$/
        if (type !== 'notify' && !(type === 'append' && (messages || []).some(r => !r?.key?.fromMe && Object.keys(r?.message || {}).some(k => BTN.test(k))))) return
        const maxAge = opt().maxMsgAgeSec
        const now = Math.floor(Date.now() / 1000)

        for (const raw of messages || []) {
            if (!raw?.key) continue
            const chat = raw.key.remoteJid || 'unknown'

            if (raw.messageStubType && chat.endsWith('@g.us')) {
                for (const hook of [...(global.xGroupHooks?.stub?.values?.() || [])]) {
                    Promise.resolve().then(() => hook(sock, raw)).catch(e => console.error('[GROUP HOOK]', e?.message))
                }
            }

            if (chat === 'status@broadcast') continue
            if (type !== 'notify' && (raw.key.fromMe || !Object.keys(raw.message || {}).some(k => BTN.test(k)))) continue

            const ts = toSec(raw.messageTimestamp)
            if (ts && maxAge && now - ts > maxAge) continue

            if (ts && ts < BOOT_TS - BOOT_GRACE_SEC) continue

            if (!raw.key.fromMe) sock.autoReadChat(raw).catch(() => {})

            if (!raw.key.fromMe) sock.autoPresence(raw).catch(() => {})

            onFlood(chat, async () => {
                try {
                    await warmLid(sock, raw)
                    await handler(sock, serialize(sock, raw))
                } catch (e) {
                    console.log(red(`[ ERROR ] messages.upsert: ${e.message}`))
                }
            })
        }
    })

    sock.ev.on('group-participants.update', (update) => {
        invalidateMeta(update?.id)
        onGroupParticipants(sock, update)
    })

    sock.ev.on('call', (calls) => { onCall(sock, calls).catch(() => {}) })

    sock.ev.on('groups.update', (updates) => {
        for (const u of updates || []) invalidateMeta(u?.id)
    })

    sock.ev.on('connection.update', async (update) => {

        if (sock !== currentSock) return

        const { connection, lastDisconnect, qr } = update

        if (qr && !sock.authState.creds.registered) {
            latestQr = qr
            if (linkMethod === 'qr') showQr(qr)
        }

        if (connection === 'close') {
            clearQr()
            setConn('closed')
            const reason = new Boom(lastDisconnect?.error)?.output?.statusCode

            console.log(reason === DisconnectReason.restartRequired
                ? blue('[ KONEKSI ] Pairing diterima, memulai ulang...')
                : red(`[ KONEKSI ] Terputus (${reason})`))

            closeSocket(sock)
            currentSock = null

            if (reason === DisconnectReason.loggedOut) {

                console.log(red('[ LOGOUT ] Session logout/tidak valid, menghapus folder session...'))
                try { closeSessionStore(SESSION_DIR) } catch {}
                try { fs.rmSync(path.resolve(SESSION_DIR), { recursive: true, force: true }) } catch {}
                linkMethod = null
                scheduleRestart(2000)
            } else if (reason === DisconnectReason.forbidden || reason === 403) {

                console.log(red('[ BANNED? ] WhatsApp menolak akun ini (403). Bot dihentikan agar tidak mencoba berulang.'))
                console.log(red('             Buka WhatsApp di HP: cek apakah ada pesan pembatasan / "Minta peninjauan", tunggu beberapa jam, lalu jalankan ulang.'))
                conn.halted = true
            } else if (reason === DisconnectReason.connectionReplaced) {

                console.log(red('[ KONEKSI ] Session dipakai instance lain (440). Matikan instance lain lalu restart bot.'))
                conn.halted = true
            } else {
                if (reason !== DisconnectReason.restartRequired) console.log(blue('[ RECONNECT ] Menyambungkan ulang...'))

                scheduleRestart(reason === DisconnectReason.restartRequired ? 0 : backoffDelay(conn.attempts++))
            }

            healthDisconnected({ code: reason, attempts: conn.attempts, halted: conn.halted })
        }

        if (connection === 'open') {
            clearQr()
            conn.attempts = 0
            conn.halted = false
            setConn('open')
            console.log(green('[ SUCCESS ] Bot berhasil terhubung'))
            await sleep(5000)
            if (sock !== currentSock) return
            await initLidOwners(sock)
            startSessionBackup()
            startSessionCleaner()
            syncPlatformCache(sock).catch(() => {})
            startPremiumReminder(() => global.sock)
            startReminders(() => global.sock)
            startMealReminder(() => global.sock)
            startSewaWatcher(() => global.sock)
            startDailyLimitReset()
            startCoupleReminder(() => global.sock)
            await healthConnected(sock).catch(() => null)
            followNewsletters(sock).catch(() => {})
        }
    })

    if (!sock.authState.creds.registered) {
        if (!linkMethod) {
            const link = await chooseLinkMethod()
            linkMethod = link.method
            linkNumber = link.number
        }

        if (linkMethod === 'pairing') {
            console.log(blue('[ INFO ] Meminta pairing code...'))
            try {

                await sleep(3000)
                const code = await sock.requestPairingCode(linkNumber, global.paircode)
                const shown = String(code).replace(/(.{4})(?=.)/g, '$1-')
                box([
                    cyan('Kode Pairing'),
                    chalk.hex('#38B6FF').bold(shown),
                    white('WhatsApp > Perangkat tertaut >'),
                    white('Tautkan dengan nomor telepon')
                ])
            } catch (e) {
                console.log(red(`[ ERROR ] Gagal mendapatkan pairing code: ${e?.message || e}`))
            }
        } else if (latestQr) {
            showQr(latestQr)
        } else {
            startQrLoading()
        }
    }

    closePrompt()
}

let tgBot = null

const tgLog = (level, msg) => {
    const color = level === 'error' ? red : level === 'warn' ? chalk.hex('#FFB3D1') : level === 'ok' ? green : blue
    console.log(color(`[ TELEGRAM ] ${msg}`))
}

async function startTelegramPlatform() {
    try {
        await boot()
        const { handler } = await import('./lib/handler.js')
        tgBot = await startTelegram({
            token: tgToken(),
            handler,
            schedule: onFlood,
            prefix: () => primaryPrefix(),
            helpers: { richToText },
            log: tgLog
        })
        global.tgSock = tgBot.sock

        if (!PLATFORM.wa) global.sock = tgBot.sock
        return true
    } catch (e) {
        tgLog('error', `Gagal menyambung: ${e.message}`)
        return false
    }
}

let dcBot = null

const dcLog = (level, msg) => {
    const color = level === 'error' ? red : level === 'warn' ? chalk.hex('#FFB3D1') : level === 'ok' ? green : blue
    console.log(color(`[ DISCORD ] ${msg}`))
}

async function startDiscordPlatform() {
    try {
        await boot()
        const { handler } = await import('./lib/handler.js')
        dcBot = await startDiscord({
            token: dcToken(),
            handler,
            schedule: onFlood,
            prefix: () => primaryPrefix(),
            helpers: { richToText },
            log: dcLog
        })
        global.dcSock = dcBot.sock

        if (!PLATFORM.wa && !global.sock) global.sock = dcBot.sock
        return true
    } catch (e) {
        dcLog('error', `Gagal menyambung: ${e.message}`)
        return false
    }
}

console.log(chalk.hex('#98F5E1')(`[ PLATFORM ] ${[PLATFORM.wa && 'WhatsApp', PLATFORM.tg && 'Telegram', PLATFORM.dc && 'Discord'].filter(Boolean).join(' + ')}`))

;(async () => {
    if (PLATFORM.wa) {
        await startBot().catch(e => {
            console.log(red(`[ ERROR ] Gagal memulai WhatsApp: ${e?.message || e}`))
            setConn('closed')
            scheduleRestart(backoffDelay(conn.attempts++))
        })
    }
    const started = await Promise.all([
        PLATFORM.tg ? startTelegramPlatform() : false,
        PLATFORM.dc ? startDiscordPlatform() : false
    ])
    if (!PLATFORM.wa && !started.some(Boolean)) {
        console.log(red('[ ! ] Semua platform gagal tersambung, bot dihentikan.'))
        process.exit(1)
    }
})()
