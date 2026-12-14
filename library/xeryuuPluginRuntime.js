import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const LEGACY_ROOT = path.join(PROJECT_ROOT, 'legacy', 'xeryuu')
const legacyRequire = createRequire(path.join(LEGACY_ROOT, 'package.json'))
const settingsPath = path.join(LEGACY_ROOT, 'database', 'xeryuu-adapter-settings.json')
const settingsDefaults = { mode: 'public' }
let currentSettings = null
let legacyCompat = null
let sourceConfig = null

function getSettings() {
  if (currentSettings) return currentSettings
  currentSettings = { ...settingsDefaults }
  try {
    const parsed = JSON.parse(fs.readFileSync(settingsPath, 'utf8'))
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) currentSettings = { ...currentSettings, ...parsed }
  } catch {}
  return currentSettings
}

function saveSettings() {
  try {
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true })
    fs.writeFileSync(settingsPath, JSON.stringify(getSettings(), null, 2))
  } catch (error) {
    console.error('[XERYUU COMPAT] Gagal menyimpan pengaturan fitur:', error?.message || error)
  }
}

function getConfig() {
  if (!sourceConfig) sourceConfig = legacyRequire(path.join(LEGACY_ROOT, 'config.js'))
  return sourceConfig
}

function asBoolean(value) { return value === true }
function getSourceLibrary() {
  if (!legacyCompat) {
    legacyCompat = {
      sahril: legacyRequire(path.join(LEGACY_ROOT, 'lib', 'sahril.js')),
      owners: legacyRequire(path.join(LEGACY_ROOT, 'lib', 'owners.js'))
    }
  }
  return legacyCompat
}

function createSocketView(originalConn) {
  if (!originalConn || typeof originalConn !== 'object') return originalConn
  const shadow = Object.create(originalConn)
  const proxy = new Proxy(shadow, {
    get(target, property, receiver) {
      if (Object.prototype.hasOwnProperty.call(target, property)) {
        const value = Reflect.get(target, property, receiver)
        return typeof value === 'function' ? value.bind(receiver) : value
      }
      const value = Reflect.get(originalConn, property, originalConn)
      return typeof value === 'function' ? value.bind(originalConn) : value
    },
    set(target, property, value) {
      Reflect.set(target, property, value, target)
      return true
    },
    defineProperty(target, property, descriptor) {
      Reflect.defineProperty(target, property, descriptor)
      return true
    },
    has(target, property) { return Reflect.has(target, property) || Reflect.has(originalConn, property) }
  })
  return proxy
}

function makeReply(context, sock, from, msg) {
  return async (value, destinationOrOptions, finalOptions = {}) => {
    let destination = from
    let options = {}
    if (typeof destinationOrOptions === 'string' && destinationOrOptions.includes('@')) {
      destination = destinationOrOptions
      options = finalOptions && typeof finalOptions === 'object' ? finalOptions : {}
    } else if (destinationOrOptions && typeof destinationOrOptions === 'object' && !Array.isArray(destinationOrOptions)) {
      options = destinationOrOptions
    } else if (finalOptions && typeof finalOptions === 'object') {
      options = finalOptions
    }
    if (typeof value === 'string' || typeof value === 'number') {
      if (destination === from && typeof context.replyV1 === 'function') {
        return context.replyV1(String(value), options)
      }
      const payload = { text: String(value), ...options }
      const sendOptions = { quoted: msg, ...options }
      delete sendOptions.mentions
      return sock.sendMessage(destination, payload, sendOptions)
    }
    if (Buffer.isBuffer(value)) {
      const filename = options.fileName || options.filename || 'file'
      const caption = options.caption || ''
      return sock.sendFile(destination, value, filename, caption, options.quoted === false ? false : (options.quoted || msg), false, options)
    }
    if (value && typeof value === 'object') {
      const payload = { ...value }
      const sendOptions = { quoted: msg, ...options }
      delete sendOptions.mentions
      return sock.sendMessage(destination, payload, sendOptions)
    }
    return undefined
  }
}

function ensureLegacyMessages(config) {
  const messages = globalThis.mess && typeof globalThis.mess === 'object'
    ? globalThis.mess
    : (globalThis.mess = {})
  messages.owner ??= config.mess.only.owner
  messages.mainOwner ??= config.mess.only.owner
  messages.group ??= config.mess.only.group
  messages.admin ??= config.mess.only.admin
  messages.botAdmin ??= config.mess.only.badmin
  messages.private ??= 'Gunakan fitur ini di chat pribadi bot.'
  messages.sewa ??= 'Fitur ini memerlukan status premium.'
  messages.vip ??= 'Fitur ini khusus owner atau pengguna premium.'
}

async function requireGroupInfo(conn, from, sender, context) {
  const hidden = context.__legacyEnv || {}
  let metadata = hidden.groupMetadata || null
  let isAdmin = Boolean(context.isAdmin || context.isAdmins)
  let isBotAdmin = Boolean(hidden.isBotAdmins || hidden.isBotAdmin)
  if (String(from || '').endsWith('@g.us') && (!metadata || typeof isAdmin !== 'boolean' || typeof isBotAdmin !== 'boolean')) {
    try {
      metadata = metadata || await conn.groupMetadata(from)
      const participants = Array.isArray(metadata?.participants) ? metadata.participants : []
      const own = String(conn?.user?.id || '').replace(/:\d+@/, '@')
      const bot = participants.find(p => String(p?.id || p?.jid || '').replace(/:\d+@/, '@') === own)
      const user = participants.find(p => String(p?.id || p?.jid || '') === sender)
      isAdmin ||= Boolean(user?.admin || user?.isAdmin || user?.role === 'admin' || user?.role === 'superadmin')
      isBotAdmin ||= Boolean(bot?.admin || bot?.isAdmin || bot?.role === 'admin' || bot?.role === 'superadmin')
    } catch {}
  }
  return { metadata, isAdmin, isBotAdmin }
}

function normalizeCommands(commands) {
  return [...new Set((Array.isArray(commands) ? commands : [commands]).map(x => String(x || '').trim().toLowerCase()).filter(Boolean))]
}

export function createXeryuuPlugin({ name, commands, sourceFile }) {
  const normalized = normalizeCommands(commands)
  if (!normalized.length) throw new TypeError(`Plugin ${name || sourceFile} tidak memiliki command.`)
  if (!sourceFile || path.isAbsolute(sourceFile) || sourceFile.split(/[\\/]/).includes('..')) throw new TypeError('sourceFile tidak valid.')

  return {
    name: name || path.basename(sourceFile, '.js'),
    commands: normalized,
    async execute(context = {}) {
      const sourcePath = path.resolve(LEGACY_ROOT, sourceFile)
      if (!sourcePath.startsWith(LEGACY_ROOT + path.sep)) throw new Error('Lokasi plugin sumber keluar dari namespace integrasi.')
      const sourcePlugin = legacyRequire(sourcePath)
      if (!sourcePlugin || typeof sourcePlugin.run !== 'function') throw new TypeError(`Plugin sumber ${sourceFile} tidak memiliki run(ctx).`)
      const command = String(context.command || '').trim().toLowerCase()
      if (!normalized.includes(command)) return false

      const conn = context.conn || context.sock
      const msg = context.m || context.msg || {}
      const from = String(msg.chat || context.from || '')
      const sender = String(msg.sender || context.sender || '')
      const isGroup = Boolean(msg.isGroup || from.endsWith('@g.us'))
      const isOwner = Boolean(context.isOwner || context.isCreator)
      const isPremium = Boolean(context.isPremium)
      const config = getConfig()
      const groupInfo = await requireGroupInfo(conn, from, sender, context)
      const isAdmin = groupInfo.isAdmin
      const isBotAdmin = groupInfo.isBotAdmin
      ensureLegacyMessages(config)

      if (isOwner) {
        try { getSourceLibrary().owners.add(sender) } catch {}
      }

      if ((sourcePlugin.owner || sourcePlugin.mainOwner || sourcePlugin.rowner) && !isOwner) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply(config.mess.only.owner)
        return true
      }
      if ((sourcePlugin.group || sourcePlugin.admin || sourcePlugin.botAdmin) && !isGroup) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply(config.mess.only.group)
        return true
      }
      if (sourcePlugin.admin && isGroup && !isAdmin && !isOwner) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply(config.mess.only.admin)
        return true
      }
      if (sourcePlugin.botAdmin && isGroup && !isBotAdmin) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply(config.mess.only.badmin)
        return true
      }
      if (sourcePlugin.private && isGroup) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply('Fitur ini hanya bisa dipakai di chat pribadi bot.')
        return true
      }
      if (sourcePlugin.premium && !isOwner && !isPremium) {
        const reply = context.replyV1 || context.reply
        if (typeof reply === 'function') await reply('Fitur ini memerlukan status premium.')
        return true
      }

      const sock = createSocketView(conn)
      const library = getSourceLibrary()
      try { library.sahril.extendSock(sock) } catch (error) {
        console.warn(`[XERYUU COMPAT] Kompatibilitas socket untuk ${command}:`, error?.message || error)
      }
      const reply = makeReply(context, sock, from, msg)
      const react = typeof context.react === 'function'
        ? context.react
        : (emoji = '⏳') => sock.sendMessage(from, { react: { text: String(emoji || '⏳'), key: msg.key } }).catch(() => {})
      const legacyContext = {
        ...context,
        sock,
        conn: sock,
        msg,
        m: msg,
        from,
        sender,
        isGroup,
        isOwner,
        isCreator: isOwner,
        isAdmin,
        isAdmins: isAdmin,
        isBotAdmin,
        isBotAdmins: isBotAdmin,
        isPremium,
        body: String(context.body ?? msg.body ?? msg.text ?? ''),
        args: Array.isArray(context.args) ? context.args : [],
        text: String(context.text ?? ''),
        command,
        prefix: String(context.prefix || config.prefix || '.'),
        usedPrefix: String(context.prefix || config.prefix || '.'),
        config,
        settings: getSettings(),
        saveSettings,
        groupMetadata: groupInfo.metadata,
        react,
        reply,
        plugins: Array.isArray(context.plugins) ? context.plugins : [],
        db: context.db || globalThis.db,
        mess: config.mess,
        __legacyEnv: context.__legacyEnv
      }
      return (await sourcePlugin.run(legacyContext)) !== false
    }
  }
}

export default { createXeryuuPlugin }
