

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { diagnoseProviders } from '../library/guessAudio.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(root, 'library', 'database', 'games', 'legacy')
const files = ['tebaklagu.json', 'tebakanime.json', 'tebakanimasi.json']

console.log('Xeryuu-MD — tes provider audio tebak suara\n')
const totals = {}
for (const file of files) {
  let list = []
  try { list = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8')) } catch (error) {
    console.log(`[SKIP] ${file}: ${error.message}`)
    continue
  }
  const samples = [list[0], list[Math.floor(list.length / 2)]].filter(Boolean)
  console.log(`== ${file} (${list.length} soal)`)
  for (const item of samples) {
    console.log(`  Soal: ${item.track} — ${item.artist}`)
    const report = await diagnoseProviders(item)
    for (const row of report) {
      totals[row.provider] = totals[row.provider] || { ok: 0, total: 0 }
      totals[row.provider].total += 1
      if (row.ok) totals[row.provider].ok += 1
      console.log(`    [${row.ok ? 'OK  ' : 'GAGAL'}] ${row.provider.padEnd(7)} ${row.detail} (${row.ms} ms)`)
    }
  }
  console.log('')
}

console.log('Ringkasan:')
for (const [name, value] of Object.entries(totals)) console.log(`  ${name}: ${value.ok}/${value.total} berhasil`)
const anyWorking = Object.values(totals).some(value => value.ok > 0)
console.log(anyWorking
  ? '\nMinimal satu sumber berfungsi, game tebak suara akan jalan (sumber lain jadi cadangan).'
  : '\nSemua sumber gagal dari server ini. Cek koneksi internet / firewall panel (domain: itunes.apple.com, audio-ssl.itunes.apple.com, api.deezer.com, cdnt-preview.dzcdn.net).')
process.exit(anyWorking ? 0 : 1)
