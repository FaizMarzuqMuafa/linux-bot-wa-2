import path from 'path'
import { createRequire } from 'module'
import { Database } from './xeryuuModulesDatabaseCore.js'
const require = createRequire(import.meta.url)

const inst = new Database(path.resolve(process.cwd(), 'database', 'ourin'))
await inst.init()
try {
  const legacy = require('../../../lib/jstore').open('ourin', { users: {}, groups: {}, characterai: {} })
  if (!Object.getOwnPropertyDescriptor(inst.db.data, 'characterai')) {
    Object.defineProperty(inst.db.data, 'characterai', { enumerable: false, configurable: true, get: () => legacy.data.characterai || (legacy.data.characterai = {}) })
  }
  const origSave = inst.save.bind(inst)
  inst.save = async () => { legacy.save(); return origSave() }
} catch {}

export function getDatabase() { return inst }
export async function initDatabase() { return inst }
export { Database }
export default getDatabase
