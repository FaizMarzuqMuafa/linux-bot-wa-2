import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dbPath = path.join(ROOT, 'library', 'database', 'list-message.json')

function loadDB() {
  try {
    if (!fs.existsSync(dbPath)) {
      saveDB([])
      return []
    }
    const json = JSON.parse(fs.readFileSync(dbPath, 'utf8'))
    return Array.isArray(json) ? json : []
  } catch (error) {

    try { fs.copyFileSync(dbPath, `${dbPath}.corrupt-${Date.now()}`) } catch {}
    return []
  }
}

function saveDB(data) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })
  const tmp = `${dbPath}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2))
  fs.renameSync(tmp, dbPath)
}

export function ownerId(sender) {
  return String(sender || '').split('@')[0].split(':')[0].trim()
}

export function normalizeKey(key) {
  return String(key || '').trim().replace(/\s+/g, ' ').toLowerCase()
}

const isMine = (item, owner, key) =>
  item.id === ownerId(owner) && (key === undefined || item.key === normalizeKey(key))

function addResponList(owner, key, response, isImage = false, image_url = '-') {
  const db = loadDB()
  db.push({
    id: ownerId(owner),
    key: normalizeKey(key),
    response: String(response ?? ''),
    isImage: Boolean(isImage),
    image_url: image_url || '-',
    createdAt: new Date().toISOString()
  })
  saveDB(db)
}

function getDataResponList(owner, key) {
  return loadDB().find(item => isMine(item, owner, key))
}

function isAlreadyResponList(owner, key) {
  return loadDB().some(item => isMine(item, owner, key))
}

function sendResponList(owner, key) {
  const found = getDataResponList(owner, key)
  return found ? found.response : null
}

function isAlreadyResponListGroup(owner) {
  return loadDB().some(item => isMine(item, owner))
}

function listResponList(owner) {
  return loadDB().filter(item => isMine(item, owner))
}

function delResponList(owner, key) {
  const db = loadDB()
  const index = db.findIndex(item => isMine(item, owner, key))
  if (index === -1) return false
  db.splice(index, 1)
  saveDB(db)
  return true
}

function updateResponList(owner, key, response, isImage = false, image_url = '-') {
  const db = loadDB()
  const index = db.findIndex(item => isMine(item, owner, key))
  if (index === -1) return false
  db[index].response = String(response ?? '')
  db[index].isImage = Boolean(isImage)
  db[index].image_url = image_url || '-'
  saveDB(db)
  return true
}

export default {
  ownerId,
  normalizeKey,
  addResponList,
  getDataResponList,
  isAlreadyResponList,
  sendResponList,
  isAlreadyResponListGroup,
  listResponList,
  delResponList,
  updateResponList
}
