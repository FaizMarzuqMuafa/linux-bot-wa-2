'use strict'

const path = require('path')
const { pathToFileURL } = require('url')

const dir = path.join(__dirname, '..', 'zerotwo', 'lib', 'wraperSend')
const load = (f) => import(pathToFileURL(path.join(dir, f)).href)

let mods = null
async function install(sock) {
  if (sock.__ztSend) return sock
  if (!mods) {
    const [b, a, r] = await Promise.all([load('buttonsSend.js'), load('a2uiSend.js'), load('richSend.js')])
    mods = { b, a, r }
  }
  if (!sock.db) {
    const polls = {}
    sock.db = { getPollCommands: () => polls, saveDatabase: () => {} }
  }
  mods.b.makeButtonsHelper(sock)
  mods.a.makeA2UIHelper(sock)
  mods.r.makeRichHelper(sock)
  const zt = sock.sendMessage.bind(sock)
  sock.sendMessage = (jid, content, options) => {
    if (content && Array.isArray(content.interactiveButtons) && !content.buttons) {
      const { interactiveButtons, caption, ...rest } = content
      content = { ...rest, ...(rest.text === undefined && caption !== undefined ? { text: caption } : {}), buttons: interactiveButtons }
    }
    if (content && Array.isArray(content.sections) && content.buttonText && !content.buttons && !content.listMessage) {
      const { sections, buttonText, ...rest } = content
      content = { ...rest, buttons: [{ title: buttonText, sections, icon: 'NONE' }] }
    }
    return zt(jid, content, options)
  }
  sock.__ztSend = true
  return sock
}

module.exports = { install }
