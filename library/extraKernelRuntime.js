// Runtime plugin tambahan (gaya handler: handler(m, { sock, text, reply, prefix, command, ... })).
// Berkas pluginnya ada di legacy/extra/kernel (CommonJS, folder punya package.json sendiri) dan dimuat lewat require,
// jadi kode aslinya tidak diubah. Plugin tidak pernah menimpa global bot.
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const KERNEL_DIR = path.join(ROOT, 'legacy', 'extra', 'kernel')
const kernelRequire = createRequire(path.join(KERNEL_DIR, 'package.json'))
const loaded = new Map()

function loadHandler(file) {
  if (loaded.has(file)) return loaded.get(file)
  const mod = kernelRequire(path.join(KERNEL_DIR, 'plugins', file))
  const handler = typeof mod === 'function' ? mod : (mod?.default || mod?.handler)
  if (typeof handler !== 'function') throw new TypeError(`Plugin tambahan tidak punya handler: ${file}`)
  loaded.set(file, handler)
  return handler
}

const GUARDS = [
  ['owner', ctx => ctx.isOwner, () => global.mess?.owner || 'Fitur ini khusus owner bot.'],
  ['premium', ctx => ctx.isOwner || ctx.isPremium, () => global.mess?.premium || 'Fitur ini khusus pengguna premium.'],
  ['group', ctx => ctx.isGroup, () => global.mess?.group || 'Fitur ini hanya bisa dipakai di grup.'],
  ['private', ctx => !ctx.isGroup, () => global.mess?.private || 'Fitur ini hanya bisa dipakai di chat pribadi.'],
  ['admin', ctx => !ctx.isGroup || ctx.isOwner || ctx.isAdmin, () => global.mess?.admin || 'Fitur ini khusus admin grup.'],
  ['botAdmin', ctx => !ctx.isGroup || ctx.isBotAdmin, () => global.mess?.botAdmin || global.mess?.botadmin || 'Jadikan bot admin grup dulu.']
]

export function createExtraKernelPlugin({ name, commands, file }) {
  const normalized = [...new Set((Array.isArray(commands) ? commands : [commands]).map(v => String(v || '').toLowerCase().trim()).filter(Boolean))]
  if (!normalized.length) throw new TypeError(`Plugin ${name || file} tidak memiliki command.`)
  return {
    name: name || `extra:${file}`,
    commands: normalized,
    async execute(context = {}) {
      const conn = context.conn
      const m = context.m
      const chat = m?.chat || m?.key?.remoteJid
      const prefix = context.prefix || '.'
      const text = String(context.text || '')
      const args = Array.isArray(context.args) ? context.args : text.split(/\s+/).filter(Boolean)
      const sendReply = typeof context.reply === 'function'
        ? context.reply
        : typeof context.replyV1 === 'function'
          ? context.replyV1
          : (value => conn.sendMessage(chat, { text: String(value) }, { quoted: m }))
      const ctx = {
        ...context,
        sock: conn,
        conn,
        m,
        msg: m,
        from: chat,
        chat,
        jid: chat,
        text,
        args,
        prefix,
        usedPrefix: prefix,
        command: String(context.command || '').toLowerCase(),
        body: m?.body || m?.text || `${prefix}${context.command || ''} ${text}`.trim(),
        reply: sendReply,
        isOwner: Boolean(context.isOwner || context.isCreator),
        isGroup: Boolean(m?.isGroup || String(chat || '').endsWith('@g.us')),
        isAdmin: Boolean(context.isAdmin || context.isAdmins || context.isCreator),
        isPremium: Boolean(context.isPremium),
        isBotAdmin: Boolean(context.isBotAdmin || context.isBotAdmins),
        example: hint => sendReply(`Contoh: ${prefix}${context.command || ''} ${hint || ''}`.trim()),
        react: async emoji => {
          try { await conn.sendMessage(chat, { react: { text: emoji || '', key: m?.key } }) } catch {}
        }
      }
      if (m && typeof m === 'object') {
        if (typeof m.react !== 'function') { try { m.react = ctx.react } catch {} }
        if (typeof m.reply !== 'function') { try { m.reply = sendReply } catch {} }
        if (m.isGroup === undefined) { try { m.isGroup = ctx.isGroup } catch {} }
      }
      const handler = loadHandler(file)
      for (const [flag, allowed, message] of GUARDS) {
        if (handler[flag] === true && !allowed(ctx)) {
          await sendReply(message())
          return true
        }
      }
      await handler(m, ctx)
      return true
    }
  }
}

export default { createExtraKernelPlugin }
