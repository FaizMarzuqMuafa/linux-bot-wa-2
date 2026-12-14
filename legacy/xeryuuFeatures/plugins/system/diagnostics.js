/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs')
const path = require('path')
const H = require('../../lib/runtimehealth')
const plugins = require('../../lib/pluginloader')
const HR = '━━━━━━━━━━━━━━━━━━━━'
const fmt = (n) => H.fmtBytes(n)
const check = (p) => { try { const s=fs.statSync(path.join(__dirname,'..','..',p)); return s.isFile() ? `OK ${fmt(s.size)}` : 'OK' } catch { return 'TIDAK ADA' } }
module.exports = {
  name: 'diag', alias: ['diagnostics','runtimecheck','eventmatrix','protocol','pluginhealth'], category: 'system', noLimit: true, noReg: true,
  desc: 'Diagnostik runtime, matriks event, kompatibilitas protokol, dan kesehatan plugin',
  menu: ['diag','diag events','diag plugins','diag protocol','diag selftest','diag backup','diag menu','diag errors','diag snapshot'],
  run: async ({ reply, args, prefix, isCreator, isDev }) => {
    const sub = String(args[0] || 'status').toLowerCase()
    if (['errors','error','log'].includes(sub)) {
      if (!isCreator && !isDev) return reply('Log error runtime hanya dapat dilihat owner.')
      const es=H.snapshot().errors
      return reply(`𓂀 RUNTIME ERROR LOG\n${HR}\n${es.length ? es.map(e=>`${new Date(e.at).toLocaleString('id-ID')} • ${e.area}\n${e.message}`).join('\n\n') : 'Belum ada error yang tercatat sejak proses berjalan.'}`)
    }
    if (['menu','registry','menus'].includes(sub)) {
      const R=require('../../lib/registry'), a=R.audit(), m=R.build(), row=(t,l)=>`${l.length?'PERIKSA':'OK'} • ${t}${l.length?': '+l.slice(0,6).join('; '):''}`
      return reply(`𓂀 MENU REGISTRY AUDIT\n${HR}\nKategori: ${a.categories} • Fitur: ${a.features} • Command: ${a.commands}\nPlugin + bawaan: ${a.plugins}\n\n${m.categories.map(c=>`${String(c.no).padStart(2,'0')} ${c.title} — ${c.count}`).join('\n')}\n\n${row('Plugin belum dipetakan',a.unmapped)}\n${row('Command tidak terdaftar',a.unresolved)}\n${row('Command tersembunyi oleh show',a.hiddenByShow)}\n${row('Command dobel di menu',a.duplicates)}\n${row('Konflik alias antar plugin',a.conflicts)}\n${row('Fitur menunjuk plugin hilang',a.missingHandler)}\n${row('Kategori kosong',a.emptyCats)}\n\nSumber data: lib/registry.js (dipakai ${prefix}menu, ${prefix}allmenu, dan ${prefix}allmenu detail).`)
    }
    if (['plugins','plugin'].includes(sub)) {
      const list=plugins.list(), by=plugins.byCategory(), aliases=new Map(), dup=[]
      for (const p of list) for (const k of [p.name,...(p.alias||[])]) { const key=String(k).toLowerCase(); if (aliases.has(key) && aliases.get(key)!==p.name) dup.push(`${key}: ${aliases.get(key)} / ${p.name}`); else aliases.set(key,p.name) }
      const cats=Object.entries(by).map(([k,v])=>`• ${k}: ${v.length}`).join('\n')
      return reply(`𓂀 PLUGIN HEALTH\n${HR}\nPlugin aktif: ${list.length}\nCommand/alias unik: ${aliases.size}\nKonflik alias terdeteksi: ${dup.length}\n${cats || 'Belum ada kategori'}${dup.length ? '\n\n' + dup.slice(0,10).join('\n') : ''}\n\nReload otomatis mengikuti dukungan watcher pada platform.`)
    }
    if (['backup','vault'].includes(sub)) {
      const V=require('../../lib/backup'), st=V.status(), v=V.verify()
      return reply(`𓂀 VAULT / BACKUP HEALTH\n${HR}\nSnapshot tersedia: ${st.count}\nFile database terpantau: ${st.dbFiles}\nValidasi backup: ${v.ok ? 'OK' : 'PERLU PEMERIKSAAN'}\nSnapshot rusak: ${v.badSnaps.length}\nFile database rusak: ${v.badDb.length}\nMirror rusak: ${v.mirrorBad.length}\nError backup: ${st.errors}\nFolder snapshot: ${V.dirs.SNAPDIR}\n\nPembuatan snapshot manual: ${prefix}diag snapshot`)
    }
    if (sub === 'snapshot') {
      if (!isCreator && !isDev) return reply('Pembuatan snapshot manual hanya untuk owner.')
      const V=require('../../lib/backup'), r=V.snapshot('manual')
      return reply(r?.ok ? `𓋹 Snapshot berhasil dibuat. File: ${r.file || r.skipped || 'tersimpan'}\nFile database: ${r.files ?? '-'}\nUkuran: ${r.zipBytes ? fmt(r.zipBytes) : '-'}` : `Snapshot gagal: ${r?.error || r?.skipped || 'hasil tidak tersedia'}`)
    }
    if (['selftest','test','doctor'].includes(sub)) {
      const files=['index.js','Xeryuu.js','config.js','lib/pluginloader.js','lib/backup.js','lib/shield.js','lib/runtimehealth.js']
      const rows=files.map(f=>`${fs.existsSync(path.join(__dirname,'..','..',f))?'OK':'MISSING'} • ${f}`)
      const pkg=require('../../package.json'), missing=Object.keys(pkg.dependencies||{}).filter(d=>{try{require.resolve(d);return false}catch{return true}})
      rows.push(`Plugin termuat • ${plugins.list().length}`)
      try { const a=require('../../lib/registry').audit(); rows.push(`Menu registry • ${a.commands} command / ${a.categories} kategori • ${a.unmapped.length+a.unresolved.length+a.duplicates.length+a.conflicts.length ? 'PERIKSA (lihat '+prefix+'diag menu)' : 'OK'}`) } catch (e) { rows.push('Menu registry • GAGAL: '+e.message) }
      rows.push(`Dependency tidak ditemukan di environment tes • ${missing.length}`)
      if(missing.length) rows.push(...missing.slice(0,12).map(x=>`MISSING DEP • ${x}`))
      return reply(`𓂀 SELF-TEST / DOCTOR\n${HR}\n${rows.join('\n')}\n\nPengecekan dependency mengikuti environment saat perintah dijalankan; jalankan npm install di server sebelum deploy.`)
    }
    if (['protocol','proto'].includes(sub)) {
      const pkg=require('../../package.json'), b=pkg.dependencies?.['@itsliaaa/baileys'] || 'tidak tercatat'
      return reply(`𓂀 PROTOCOL CAPABILITY REPORT\n${HR}\nLibrary: @itsliaaa/baileys ${b}\nNode.js: ${process.version}\nTransport: koneksi Baileys aktif melalui socket event\n\nMatriks event yang diamati proses ini:\n${Object.keys(H.snapshot().counts).filter(k=>k.startsWith('event:')).sort().map(k=>`• ${k.slice(6)}: ${H.snapshot().counts[k]}`).join('\n') || 'Belum ada event yang tercatat.'}\n\nCatatan: bot tidak dapat memaksa server menerima aksi yang tidak didukung protokol/akun. Laporan ini hanya menunjukkan runtime dan event yang terlihat oleh koneksi ini.`)
    }
    if (['events','event','matrix'].includes(sub)) {
      const c=H.snapshot().counts, rows=Object.keys(c).filter(k=>k.startsWith('event:')).sort().map(k=>`• ${k.slice(6)} — ${c[k]}`)
      return reply(`𓂀 EVENT MATRIX\n${HR}\n${rows.join('\n') || 'Belum ada event sejak bot menyala.'}\n\nIsi pesan tidak direkam; hanya jumlah event.`)
    }
    const s=H.snapshot(), load=process.cpuUsage()
    return reply(`𓂀 XERYUU RUNTIME DIAGNOSTICS\n${HR}\nStatus proses: AKTIF\nUptime proses: ${H.fmtDuration(s.processUptime*1000)}\nUptime modul: ${H.fmtDuration(s.uptimeMs)}\nNode: ${s.node}\nPlatform: ${s.platform}\nRAM RSS: ${fmt(s.memory.rss)}\nHeap: ${fmt(s.memory.heapUsed)} / ${fmt(s.memory.heapTotal)}\nPlugin termuat: ${plugins.list().length}\nError tercatat: ${(s.counts.errors||0)}\nCPU time total: ${Math.round((load.user+load.system)/1000)} ms\n\n${prefix}diag events\n${prefix}diag plugins\n${prefix}diag protocol\n${prefix}diag selftest\n${prefix}diag backup\n${prefix}diag menu\n${prefix}diag snapshot (owner)\n${prefix}diag errors (owner)`)
  },
}
