'use strict'
const yt = require('../youtube')
const savetube = require('../savetube')
const ffm = require('../ffm')

async function searchYoutube(query) {
  const list = await yt.search(String(query), 5)
  return (list || []).map((v) => ({ ...v, link: v.url }))
}

async function downloadYoutube(link) {
  const r = await savetube.audio(link)
  return { title: r.title, download_url: r.url }
}

async function Toptt(buffer) {
  return ffm.run(Buffer.from(buffer), 'ogg', (i, o) => ['-i', i, '-vn', '-c:a', 'libopus', '-b:a', '48k', '-ac', '1', '-ar', '48000', '-f', 'ogg', o], 120000)
}

module.exports = { searchYoutube, downloadYoutube, Toptt }
