import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as cryptoModule from "crypto";
import durableJson from "./durableJson.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const crypto = (cryptoModule.default ?? cryptoModule)
const { writeJsonDurable } = durableJson

const DATABASE_DIR = path.join(__dirname, 'database')
const DATABASE_FILE = path.join(DATABASE_DIR, 'database.json')

function isPlainObject(value) {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function mergeLegacyData(current, legacy) {
    if (!isPlainObject(current) || !isPlainObject(legacy)) return legacy
    const merged = { ...current }
    for (const [key, legacyValue] of Object.entries(legacy)) {
        const currentValue = current[key]
        merged[key] = isPlainObject(currentValue) && isPlainObject(legacyValue)
            ? mergeLegacyData(currentValue, legacyValue)
            : legacyValue
    }
    return merged
}

function migrateLegacyCwdDatabaseFile(filename) {
    const safeName = path.basename(String(filename || '').trim())
    if (!safeName || safeName !== String(filename || '').trim()) return path.join(DATABASE_DIR, safeName || 'database.json')

    const canonicalFile = path.join(DATABASE_DIR, safeName)
    const legacyFile = path.resolve(process.cwd(), 'library', 'database', safeName)
    if (legacyFile === path.resolve(canonicalFile) || !fs.existsSync(legacyFile)) return canonicalFile

    const markerHash = crypto.createHash('sha256').update(legacyFile).digest('hex').slice(0, 12)
    const markerFile = path.join(DATABASE_DIR, `.legacy-cwd-${safeName.replace(/[^a-z0-9._-]/gi, '_')}-${markerHash}.migrated`)
    if (fs.existsSync(markerFile)) return canonicalFile

    try {
        const legacy = JSON.parse(fs.readFileSync(legacyFile, 'utf8'))
        if (!isPlainObject(legacy)) return canonicalFile

        let current = {}
        if (fs.existsSync(canonicalFile)) {
            try {
                const parsed = JSON.parse(fs.readFileSync(canonicalFile, 'utf8'))
                if (isPlainObject(parsed)) current = parsed
            } catch {}
        }

        const merged = mergeLegacyData(current, legacy)
        fs.mkdirSync(DATABASE_DIR, { recursive: true })
        const tempFile = `${canonicalFile}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`
        fs.writeFileSync(tempFile, JSON.stringify(merged, null, 2))
        fs.renameSync(tempFile, canonicalFile)
        fs.writeFileSync(markerFile, `${Date.now()}\n`)
        console.log(`[DATABASE MIGRATION] Imported legacy ${safeName} from ${legacyFile}`)
    } catch (error) {
        console.error(`[DATABASE MIGRATION] ${safeName}:`, error?.message || error)
    }

    return canonicalFile
}

function saveGlobalDatabase() {
    const data = global.db
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        !data.users || typeof data.users !== 'object' ||
        !data.groups || typeof data.groups !== 'object' ||
        !data.settings || typeof data.settings !== 'object') {
        return false
    }

    try {
        return writeJsonDurable(DATABASE_FILE, data, { refuseEmptyKey: 'users' })
    } catch (error) {
        console.error('[GLOBAL DATABASE SAVE]', error?.stack || error)
        return false
    }
}

export default { saveGlobalDatabase, migrateLegacyCwdDatabaseFile, DATABASE_FILE }
