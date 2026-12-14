const [major, minor] = process.versions.node.split('.').map(Number)
const supported = Number.isInteger(major) && major >= 20 && major < 25
if (!supported) {
  console.error(`[XERYUU NODE] Node.js ${process.versions.node} tidak didukung. Gunakan Node.js 20.x sampai 24.x.`)
  process.exit(1)
}
console.log(`[XERYUU NODE] Node.js ${process.versions.node} kompatibel (rentang 20–24).`)
if (major < 22 || (major === 22 && minor < 12)) {
  console.warn('[XERYUU NODE] Library WhatsApp berbasis ESM; disarankan Node.js 22.12+ agar modul legacy bisa memuatnya.')
}
