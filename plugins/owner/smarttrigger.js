import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { onOff, stateLabel, setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'
import { smartTriggersOn } from '../../lib/features/owner/smart-triggers.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const mode = onOff(String(text || '').trim().split(/\s+/)[0])
      if (mode === null) {
          return reply(`*▢ SMART TRIGGERS*\nStatus: *${stateLabel(smartTriggersOn())}*\nBot membalas otomatis: mention bot, "p", "bot", "assalamualaikum", "hallo".\n\n${prefix}smarttrigger on\n${prefix}smarttrigger off`)
      }
      const saved = setFeature('smartTriggers', mode)
      return reply(`･ﾟ✦ Smart triggers *${mode ? 'diaktifkan' : 'dimatikan'}*.${savedNote(saved)}`)
  }

  handler.command = ['smarttrigger', 'smarttriggers']
  handler.help = ['smarttrigger on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/smarttrigger", feature)

let handler = (m, ctx) => rbRun("owner/smarttrigger", m, ctx)

handler.command = ['smarttrigger', 'smarttriggers']
handler.help = ['smarttrigger on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
