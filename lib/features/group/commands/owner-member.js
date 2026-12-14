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

import { isOwnerNumber } from '../../../core/runtime.js'
import { memberIds } from '../../../security/access-control.js'

// Dipakai "mute" dan "warn": true kalau peserta grup itu adalah owner bot.
export async function isOwnerMember(sock, p) {
    for (const id of memberIds(p)) if (await isOwnerNumber(sock, id)) return true
    return false
}
