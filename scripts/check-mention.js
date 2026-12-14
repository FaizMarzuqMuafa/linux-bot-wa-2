import assert from 'node:assert/strict'
import { resolveMentionsInContent, pasangPenyelesaiMention } from '../library/mentionResolver.js'

const LID='16263712828@lid', PN='6281234567890@s.whatsapp.net'
const mk = (over={}) => ({
  groupMetadata: async () => ({ participants: [{ id: LID, lid: LID, phoneNumber: PN, name: 'Budi' }] }),
  ...over
})
let n=0
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name) }

await t('LID + pn di metadata -> nomor asli, token diganti', async () => {
  const out = await resolveMentionsInContent(mk(), '1@g.us', { text: 'Halo @16263712828!', mentions: [LID] })
  assert.equal(out.text, 'Halo @6281234567890!'); assert.deepEqual(out.mentions, [PN])
})
await t('LID tanpa pn -> tampil nama, JID tetap untuk notifikasi', async () => {
  const c = mk({ groupMetadata: async () => ({ participants: [{ id: LID, lid: LID, name: 'Budi' }] }) })
  const out = await resolveMentionsInContent(c, '1@g.us', { text: 'Halo @16263712828', mentions: [LID] })
  assert.equal(out.text, 'Halo @Budi'); assert.deepEqual(out.mentions, [LID])
})
await t('LID tanpa pn dan tanpa nama -> "Pengguna", bukan angka', async () => {
  const c = mk({ groupMetadata: async () => ({ participants: [{ id: LID, lid: LID }] }) })
  const out = await resolveMentionsInContent(c, '1@g.us', { text: '@16263712828 menang', mentions: [LID] })
  assert.equal(out.text, '@Pengguna menang'); assert.ok(!/16263712828/.test(out.text))
})
await t('bug replyV1: LID dijadikan @s.whatsapp.net -> dibetulkan', async () => {
  const out = await resolveMentionsInContent(mk(), '1@g.us', { text: '@16263712828 hai', mentions: ['16263712828@s.whatsapp.net'] })
  assert.equal(out.text, '@6281234567890 hai'); assert.deepEqual(out.mentions, [PN])
})
await t('nomor asli tidak diubah', async () => {
  const input = { text: 'Hai @6281234567890', mentions: [PN] }
  const out = await resolveMentionsInContent(mk(), '1@g.us', input)
  assert.equal(out, input)
})
await t('angka yang diketik tanpa mention dan bukan peserta -> utuh', async () => {
  const input = { text: 'Hubungi @6289988877766 ya' }
  const out = await resolveMentionsInContent(mk(), '1@g.us', input)
  assert.equal(out, input)
})
await t('token LID tanpa jid mention (hanya teks) -> diganti + mention ditambah', async () => {
  const out = await resolveMentionsInContent(mk(), '1@g.us', { text: 'Selamat @16263712828' })
  assert.equal(out.text, 'Selamat @6281234567890'); assert.deepEqual(out.mentions, [PN])
})
await t('contextInfo.mentionedJid + caption', async () => {
  const out = await resolveMentionsInContent(mk(), '1@g.us', { image: Buffer.from('x'), caption: 'Win @16263712828', contextInfo: { mentionedJid: [LID], forwardingScore: 9 } })
  assert.equal(out.caption, 'Win @6281234567890'); assert.deepEqual(out.contextInfo.mentionedJid, [PN]); assert.equal(out.contextInfo.forwardingScore, 9)
})
await t('DM: dipetakan via lidMapping Baileys', async () => {
  const c = { signalRepository: { lidMapping: { getPNForLID: async j => j === LID ? PN : null } } }
  const out = await resolveMentionsInContent(c, '628111@s.whatsapp.net', { text: '@16263712828', mentions: [LID] })
  assert.equal(out.text, '@6281234567890'); assert.deepEqual(out.mentions, [PN])
})
await t('dua mention campur: satu LID satu nomor asli', async () => {
  const PN2='6285500011122@s.whatsapp.net'
  const out = await resolveMentionsInContent(mk(), '1@g.us', { text: '@16263712828 vs @6285500011122', mentions: [LID, PN2] })
  assert.equal(out.text, '@6281234567890 vs @6285500011122'); assert.deepEqual(out.mentions, [PN, PN2])
})
await t('tanpa mention/token -> objek sama (jalur cepat)', async () => {
  const input = { text: 'tes biasa' }
  assert.equal(await resolveMentionsInContent(mk(), '1@g.us', input), input)
})
await t('wrapper sendMessage terpasang & meneruskan argumen lain', async () => {
  let got
  const c = mk({ sendMessage: async (...a) => { got = a; return { ok: 1 } } })
  pasangPenyelesaiMention(c); pasangPenyelesaiMention(c)
  const r = await c.sendMessage('1@g.us', { text: '@16263712828', mentions: [LID] }, { quoted: 'Q' })
  assert.deepEqual(r, { ok: 1 }); assert.equal(got[1].text, '@6281234567890'); assert.deepEqual(got[2], { quoted: 'Q' })
})
await t('gagal resolve tidak menjatuhkan pengiriman', async () => {
  let got
  const c = mk({ groupMetadata: async () => { throw new Error('boom') }, sendMessage: async (...a) => { got = a; return 1 } })
  pasangPenyelesaiMention(c)
  await c.sendMessage('1@g.us', { text: '@16263712828', mentions: [LID] })
  assert.ok(got)
})
console.log(`\n${n} tes lulus`)
