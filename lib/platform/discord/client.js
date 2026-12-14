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

import 'fs'
import 'path'
import '../../security/access-control.js'
import './voice.js'

export { userJid, channelJid, idOf, isDiscordJid, DiscordError, waToDiscord, splitForDiscord, buttonsToText, resolveCallback, buttonsToComponents, markupToComponents } from './client/api-helpers.js'
export { createDiscordSock, buildMessage } from './client/socket.js'
export { startDiscord } from './client/start-discord.js'
