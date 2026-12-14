'use strict'
const imgops = require('../imgops')

async function hdr(buffer, scale = 2) {
  const r = await imgops.upscale(Buffer.from(buffer), Math.max(1, Math.min(4, Number(scale) || 2)))
  return r.buffer
}

async function reminiHDFallback(buffer) {
  return hdr(buffer, 2)
}

module.exports = { hdr, reminiHDFallback }
