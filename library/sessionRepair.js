import fs from 'node:fs/promises'
import path from 'node:path'

export async function resetLoggedOutSessionDir(sessionDir) {
    if (typeof sessionDir !== 'string' || !sessionDir.trim()) {
        throw new TypeError('Direktori session WhatsApp tidak valid.')
    }

    const resolved = path.resolve(sessionDir)
    const root = path.parse(resolved).root
    if (resolved === root || path.basename(resolved).toLowerCase() !== 'connection') {
        throw new Error('Reset session dibatalkan: target bukan folder connection utama.')
    }

    await fs.rm(resolved, { recursive: true, force: true })
    await fs.mkdir(resolved, { recursive: true })
    return resolved
}

export default { resetLoggedOutSessionDir }
