/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const NP = require('../../lib/nekopoi')
const ST = require('../../lib/style')
const B = ST.B

const LINE = '━━━━━━━━━━━━━━━━━━━━'
const MAX_LIST = 12

function clip(s, n = 180) {
  s = String(s || '').replace(/\s+/g, ' ').trim()
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}

function fmtList(items, mapFn) {
  if (!items || !items.length) return '_Kosong_'
  return items.slice(0, MAX_LIST).map((it, i) => mapFn(it, i)).join('\n')
}

function pageInfo(p) {
  if (!p) return ''
  const cur = p.current || p.page || 1
  const total = p.total || p.pages || '?'
  return `\n_Halaman ${cur}/${total}_`
}

const HELP = `${B('NEKOPOI')}
Scraper nekopoi.care (hentai / 2D / 3D / JAV).

${B('Perintah')}
• .nekopoi home
• .nekopoi latest [halaman]
• .nekopoi search <kata> [halaman]
• .nekopoi genre <slug> [halaman]
• .nekopoi genres
• .nekopoi list hentai|jav
• .nekopoi hentai|2d|3d|jav [halaman]
• .nekopoi series <slug|url>
• .nekopoi episode <slug|url>
• .nekopoi stream <embed-url>
• .nekopoi schedule

${B('Contoh')}
.nekopoi search milk
.nekopoi series tsuma-netori-rei
.nekopoi episode https://nekopoi.care/...episode-1...
.nekopoi 3d 1

_Konten dewasa. Gunakan dengan bijak._`

function toArgsMap(sub, restParts) {
  const m = new Map()
  m.set('command', sub)
  const p1 = restParts[0]
  const p2 = restParts[1]
  if (p1 && /^\d+$/.test(p1)) {
    m.set('page', p1)
    if (p2) m.set('query', restParts.slice(1).join(' '))
  } else if (p1) {
    m.set('query', restParts.join(' '))
    const last = restParts[restParts.length - 1]
    if (restParts.length > 1 && /^\d+$/.test(last)) {
      m.set('page', last)
      m.set('query', restParts.slice(0, -1).join(' '))
    }
  }
  if (p1) m.set('_', p1)
  return m
}

module.exports = {
  name: 'nekopoi',
  alias: ['neko', 'nekocare', 'hentaipoi'],
  category: 'anime',
  cmds: ['nekopoi', 'neko'],
  desc: 'Scraper NekoPoi: cari, list, series, episode, stream, jadwal',
  run: async ({ m, text, args, prefix, command, reply, sock }) => {
    const sub = (args[0] || '').toLowerCase()
    const rest = args.slice(1)
    const restText = rest.join(' ').trim()

    if (!sub || sub === 'help' || sub === 'bantuan' || sub === '?') {
      return reply(HELP.replace(/\.nekopoi/g, prefix + command))
    }

    const argMap = toArgsMap(sub, rest)

    try {
      if (sub === 'home' || sub === 'beranda') {
        await reply(`${B('NEKOPOI')}\nMengambil beranda...`)
        const r = await NP.cmdHome()
        const lines = [`${B('NEKOPOI — BERANDA')}`, LINE]
        if (r.recommended && r.recommended.length) {
          lines.push('*Rekomendasi*')
          lines.push(fmtList(r.recommended, (x, i) => `${i + 1}. *${clip(x.title, 60)}*\n   ${x.url || ''}`))
        }
        if (r.latestHentai && r.latestHentai.length) {
          lines.push('', '*Hentai terbaru*')
          lines.push(fmtList(r.latestHentai, (x, i) => `${i + 1}. *${clip(x.title, 60)}*\n   ${x.url || ''}`))
        }
        if (r.latestEpisode && r.latestEpisode.length) {
          lines.push('', '*Episode terbaru*')
          lines.push(fmtList(r.latestEpisode, (x, i) => `${i + 1}. *${clip(x.title, 60)}*\n   ${x.url || ''}`))
        }
        if (r.jav && r.jav.length) {
          lines.push('', '*JAV*')
          lines.push(fmtList(r.jav, (x, i) => `${i + 1}. *${clip(x.title, 60)}*\n   ${x.url || ''}`))
        }
        return reply(lines.join('\n'))
      }

      if (sub === 'latest' || sub === 'baru' || sub === 'terbaru') {
        await reply(`${B('NEKOPOI')}\nMengambil postingan terbaru...`)
        const r = await NP.cmdLatest(argMap)
        const items = r.items || r.posts || r.results || []
        let msg = `${B('NEKOPOI — TERBARU')}${pageInfo(r.pagination || r)}\n${LINE}\n`
        msg += fmtList(items, (x, i) => `${i + 1}. *${clip(x.title, 70)}*\n   ${x.url || x.link || ''}`)
        return reply(msg)
      }

      if (['hentai', '2d', '3d', 'jav', 'javcosplay', '2danimation', '3dhentai'].includes(sub)) {
        await reply(`${B('NEKOPOI')}\nKategori *${sub}*...`)
        const r = await NP.cmdCategory(argMap)
        const items = r.items || r.posts || r.results || []
        let msg = `${B('NEKOPOI — ' + sub.toUpperCase())}${pageInfo(r.pagination || r)}\n${LINE}\n`
        msg += fmtList(items, (x, i) => `${i + 1}. *${clip(x.title, 70)}*\n   ${x.url || x.link || ''}`)
        return reply(msg)
      }

      if (sub === 'search' || sub === 'cari' || sub === 's') {
        if (!restText) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} search <kata>\nContoh: ${prefix}${command} search milk`)
        await reply(`${B('NEKOPOI')}\nMencari *${argMap.get('query') || restText}*...`)
        const r = await NP.cmdSearch(argMap)
        const items = r.items || r.results || r.posts || []
        let msg = `${B('NEKOPOI — CARI')}\nQuery: *${argMap.get('query') || restText}*${pageInfo(r.pagination || r)}\n${LINE}\n`
        msg += fmtList(items, (x, i) => `${i + 1}. *${clip(x.title, 70)}*\n   ${x.url || x.link || ''}`)
        return reply(msg)
      }

      if (sub === 'genres' || sub === 'genrelist') {
        await reply(`${B('NEKOPOI')}\nMengambil daftar genre...`)
        const r = await NP.cmdGenres()
        const items = r.genres || r.items || r || []
        const list = Array.isArray(items) ? items : Object.entries(items).map(([k, v]) => ({ slug: k, name: v }))
        let msg = `${B('NEKOPOI — GENRE')}\n${LINE}\n`
        msg += list.slice(0, 80).map((g, i) => {
          const name = g.name || g.title || g.slug || String(g)
          const slug = g.slug || g.id || ''
          return `${i + 1}. ${name}${slug ? ` (\`${slug}\`)` : ''}`
        }).join('\n')
        msg += `\n\nPakai: ${prefix}${command} genre <slug>`
        return reply(msg)
      }

      if (sub === 'genre') {
        if (!rest[0]) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} genre <slug> [halaman]\nLihat daftar: ${prefix}${command} genres`)
        await reply(`${B('NEKOPOI')}\nGenre *${rest[0]}*...`)
        const r = await NP.cmdGenre(argMap)
        const items = r.items || r.posts || r.results || []
        let msg = `${B('NEKOPOI — GENRE')} *${rest[0]}*${pageInfo(r.pagination || r)}\n${LINE}\n`
        msg += fmtList(items, (x, i) => `${i + 1}. *${clip(x.title, 70)}*\n   ${x.url || x.link || ''}`)
        return reply(msg)
      }

      if (sub === 'list') {
        if (!rest[0]) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} list hentai|jav`)
        await reply(`${B('NEKOPOI')}\nList *${rest[0]}*...`)
        const r = await NP.cmdList(argMap)
        const items = r.items || r.list || r.results || []
        let msg = `${B('NEKOPOI — LIST')} *${rest[0]}*\n${LINE}\n`
        msg += fmtList(items, (x, i) => `${i + 1}. *${clip(x.title || x.name, 70)}*\n   ${x.url || x.link || x.slug || ''}`)
        return reply(msg)
      }

      if (sub === 'series' || sub === 'seri' || sub === 'detail') {
        if (!restText) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} series <slug|url>`)
        await reply(`${B('NEKOPOI')}\nMengambil detail seri...`)
        const r = await NP.cmdSeries(argMap)
        const title = r.title || r.name || restText
        const lines = [
          `${B('NEKOPOI — SERIES')}`,
          LINE,
          `*${title}*`,
          r.japanese ? `JP: ${r.japanese}` : null,
          r.score != null ? `Skor: ${r.score}` : null,
          r.genres ? `Genre: ${Array.isArray(r.genres) ? r.genres.join(', ') : r.genres}` : null,
          r.status ? `Status: ${r.status}` : null,
          r.url ? `URL: ${r.url}` : null,
          r.synopsis || r.description ? `\n${clip(r.synopsis || r.description, 500)}` : null
        ].filter(Boolean)
        const eps = r.episodes || r.episodeList || []
        if (eps.length) {
          lines.push('', `*Episode (${eps.length})*`)
          lines.push(fmtList(eps, (e, i) => `${i + 1}. ${clip(e.title || e.name || ('Ep ' + (e.ep || i + 1)), 55)}\n   ${e.url || e.link || ''}`))
        }
        if (r.image || r.poster || r.thumbnail) {
          try {
            await sock.sendMessage(m.chat, {
              image: { url: r.image || r.poster || r.thumbnail },
              caption: lines.join('\n')
            }, { quoted: m })
            return
          } catch {}
        }
        return reply(lines.join('\n'))
      }

      if (sub === 'episode' || sub === 'eps' || sub === 'ep') {
        if (!restText) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} episode <slug|url>`)
        await reply(`${B('NEKOPOI')}\nMengambil episode + stream...`)
        const r = await NP.cmdEpisode(argMap)
        const lines = [
          `${B('NEKOPOI — EPISODE')}`,
          LINE,
          `*${r.title || restText}*`,
          r.url ? `URL: ${r.url}` : null,
          r.series ? `Series: ${r.series}` : null
        ].filter(Boolean)
        const streams = r.streams || r.stream || r.embeds || []
        if (Array.isArray(streams) && streams.length) {
          lines.push('', '*Stream / Embed*')
          streams.slice(0, 15).forEach((s, i) => {
            const label = s.quality || s.name || s.host || ('#' + (i + 1))
            const u = s.url || s.link || s.src || s
            lines.push(`${i + 1}. ${label}\n   ${u}`)
          })
        }
        const dls = r.downloads || r.download || []
        if (Array.isArray(dls) && dls.length) {
          lines.push('', '*Download*')
          dls.slice(0, 15).forEach((d, i) => {
            const label = d.quality || d.name || ('#' + (i + 1))
            const u = d.url || d.link || d
            lines.push(`${i + 1}. ${label}\n   ${u}`)
          })
        }
        if (r.resolved && Array.isArray(r.resolved) && r.resolved.length) {
          lines.push('', '*URL langsung (resolved)*')
          r.resolved.slice(0, 8).forEach((u, i) => lines.push(`${i + 1}. ${u.url || u}`))
        }
        if (r.image || r.thumbnail) {
          try {
            await sock.sendMessage(m.chat, {
              image: { url: r.image || r.thumbnail },
              caption: lines.join('\n').slice(0, 1024)
            }, { quoted: m })
            if (lines.join('\n').length > 1000) await reply(lines.join('\n'))
            return
          } catch {}
        }
        return reply(lines.join('\n'))
      }

      if (sub === 'stream' || sub === 'resolve') {
        if (!restText) return reply(`${B('NEKOPOI')}\nFormat: ${prefix}${command} stream <embed-url>`)
        await reply(`${B('NEKOPOI')}\nResolve stream...`)
        const r = await NP.cmdStream(argMap)
        const lines = [
          `${B('NEKOPOI — STREAM')}`,
          LINE,
          r.url || r.direct || r.src ? `*URL:* ${r.url || r.direct || r.src}` : null,
          r.host ? `Host: ${r.host}` : null,
          r.quality ? `Quality: ${r.quality}` : null
        ].filter(Boolean)
        if (r.urls && Array.isArray(r.urls)) {
          r.urls.slice(0, 10).forEach((u, i) => lines.push(`${i + 1}. ${u}`))
        }
        if (!lines.length || lines.length === 2) lines.push(JSON.stringify(r, null, 2).slice(0, 3000))
        return reply(lines.join('\n'))
      }

      if (sub === 'schedule' || sub === 'jadwal') {
        await reply(`${B('NEKOPOI')}\nMengambil jadwal...`)
        const r = await NP.cmdSchedule()
        const items = r.schedule || r.items || r || []
        let msg = `${B('NEKOPOI — JADWAL')}\n${LINE}\n`
        if (Array.isArray(items)) {
          msg += fmtList(items, (x, i) => {
            if (typeof x === 'string') return `${i + 1}. ${x}`
            return `${i + 1}. *${clip(x.title || x.name, 60)}*\n   ${x.day || x.date || ''} ${x.url || ''}`
          })
        } else if (typeof items === 'object') {
          for (const [day, list] of Object.entries(items)) {
            msg += `\n*${day}*\n`
            const arr = Array.isArray(list) ? list : []
            msg += arr.slice(0, 8).map((x, i) => `${i + 1}. ${clip(x.title || x.name || x, 55)}`).join('\n') + '\n'
          }
        }
        return reply(msg)
      }

      return reply(HELP.replace(/\.nekopoi/g, prefix + command))
    } catch (e) {
      console.log('[nekopoi]', e && e.stack ? e.stack : e)
      return reply(`${B('NEKOPOI')}\nGagal: ${e.message || e}\n\n_Situs mungkin down / struktur HTML berubah / butuh curl di PATH._`)
    }
  }
}
