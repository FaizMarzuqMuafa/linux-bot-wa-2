import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const PACKAGE_SPECIFIER = '@whiskeysockets/baileys'
const PATCH_MARKER = '__XERYUU_LID_PN_DECRYPT_FALLBACK__'
const SIGNAL_YIELD_MARKER = '__XERYUU_SIGNAL_EVENT_LOOP_YIELD__'
const PIN_GENERATOR_MARKER = '__XERYUU_PIN_IN_CHAT_GENERATOR__'
const MAX_SCAN_FILES = 5000
const MAX_SCAN_DEPTH = 7

const DECRYPT_CALL = /msgBuffer\s*=\s*await\s+repository\.decryptMessage\(\s*\{\s*jid\s*:\s*user\s*,\s*type\s*:\s*e2eType\s*,\s*ciphertext\s*:\s*content\s*\}\s*\)\s*;?/g

const FALLBACK_CALL = `/* ${PATCH_MARKER}: retry with WhatsApp-provided alternate PN/LID identity */
                                try {
                                    msgBuffer = await repository.decryptMessage({ jid: user, type: e2eType, ciphertext: content })
                                } catch (__xeryuuPrimaryDecryptError) {
                                    const __xeryuuPrimaryJid = String(user || '')
                                    const __xeryuuPrimaryIsLid = /@(?:hosted\\.)?lid$/i.test(__xeryuuPrimaryJid)
                                    const __xeryuuAlternateJid = __xeryuuPrimaryIsLid
                                        ? (attrs?.participant_pn || attrs?.sender_pn)
                                        : (attrs?.participant_lid || attrs?.sender_lid)
                                    if (!__xeryuuAlternateJid || __xeryuuAlternateJid === user) {
                                        throw __xeryuuPrimaryDecryptError
                                    }
                                    try {
                                        msgBuffer = await repository.decryptMessage({
                                            jid: __xeryuuAlternateJid,
                                            type: e2eType,
                                            ciphertext: content
                                        })
                                    } catch {
                                        throw __xeryuuPrimaryDecryptError
                                    }
                                }`

const PIN_GENERATOR_BRANCH = `    else if ('pin' in message) {
        m.pinInChatMessage = {
            key: message.pin,
            type: message.type,
            senderTimestampMs: Date.now()
        };
        m.messageContextInfo = {
            messageAddOnDurationInSecs: message.type === 1 ? (message.time || 86400) : 0
        };
    } // ${PIN_GENERATOR_MARKER}: serialize PinInChatMessage using the existing Kiuur WAProto schema
`
export function patchPinMessageGeneratorSource(source) {
    const text = String(source ?? '')
    if (text.includes(PIN_GENERATOR_MARKER)) return { status: 'already-patched', source: text }
    if (text.includes("else if ('pin' in message)") && text.includes('m.pinInChatMessage')) {
        return { status: 'already-supported', source: text }
    }
    const anchor = /(^[ \t]*)else if \('buttonReply' in message\) \{/gm
    const matches = [...text.matchAll(anchor)]
    if (matches.length !== 1) {
        return {
            status: 'unsupported-source',
            source: text,
            reason: matches.length === 0
                ? "Cabang buttonReply pada generateWAMessageContent() tidak ditemukan."
                : `Ditemukan ${matches.length} anchor buttonReply; patch pin dibatalkan demi keamanan.`
        }
    }
    const match = matches[0]
    const indent = match[1] || ''
    const branch = PIN_GENERATOR_BRANCH.replace(/^    /gm, indent)
    const at = match.index
    return { status: 'patched', source: text.slice(0, at) + branch + text.slice(at) }
}

export function verifyPinMessageSchema(root) {
    try {
        const waProtoModule = require(path.join(root, 'WAProto'))
        const messageProto = waProtoModule?.proto?.Message
        if (!messageProto?.fromObject || !messageProto?.encode || !messageProto?.decode) {
            return { supported: false, reason: 'WAProto.Message tidak menyediakan fromObject/encode/decode.' }
        }
        const probe = messageProto.fromObject({
            pinInChatMessage: {
                key: { remoteJid: '120363000000000000@g.us', fromMe: false, id: 'XERYUU-PIN-SCHEMA-CHECK' },
                type: 1,
                senderTimestampMs: 1
            },
            messageContextInfo: { messageAddOnDurationInSecs: 86400 }
        })
        const bytes = messageProto.encode(probe).finish()
        const decoded = messageProto.decode(bytes)
        const pin = decoded?.pinInChatMessage
        const duration = decoded?.messageContextInfo?.messageAddOnDurationInSecs
        if (pin?.key?.id !== 'XERYUU-PIN-SCHEMA-CHECK' || Number(pin.type) !== 1 || Number(duration) !== 86400) {
            return { supported: false, reason: 'Round-trip protobuf tidak mempertahankan pinInChatMessage/type/duration.' }
        }
        return { supported: true }
    } catch (error) {
        return { supported: false, reason: `Schema PinInChatMessage tidak dapat diverifikasi: ${error?.message || error}` }
    }
}

function findPinMessageGeneratorModules(root) {
    const candidates = [
        path.join(root, 'lib', 'Utils', 'messages.js'),
        path.join(root, 'lib', 'Utils', 'messages.cjs'),
        path.join(root, 'lib', 'Utils', 'messages.mjs')
    ]
    return candidates.filter(file => {
        try { return fs.statSync(file).isFile() } catch { return false }
    })
}

export function applyPinMessageGeneratorPatch(root) {
    const schema = verifyPinMessageSchema(root)
    if (!schema.supported) {
        return { status: 'unsupported-package', reason: schema.reason }
    }
    const modules = findPinMessageGeneratorModules(root)
    if (!modules.length) {
        return { status: 'unsupported-package', reason: 'Modul lib/Utils/messages.js tidak ditemukan pada fork Baileys.' }
    }
    let patched = 0
    let alreadyPatched = 0
    let alreadySupported = 0
    const failures = []
    for (const file of modules) {
        let original
        try { original = fs.readFileSync(file, 'utf8') }
        catch (error) { failures.push(`${file}: ${error.message}`); continue }
        const result = patchPinMessageGeneratorSource(original)
        if (result.status === 'already-patched') { alreadyPatched += 1; continue }
        if (result.status === 'already-supported') { alreadySupported += 1; continue }
        if (result.status !== 'patched') { failures.push(`${file}: ${result.reason}`); continue }
        try { writePatchedFile(file, result.source); patched += 1 }
        catch (error) { failures.push(`${file}: ${error.message}`) }
    }
    if (patched) return { status: 'patched', count: patched }
    if (alreadyPatched + alreadySupported === modules.length) return { status: 'already-patched', count: modules.length }
    return { status: 'unsupported-package', reason: failures.join(' | ') || 'Generator pin belum dapat diverifikasi.' }
}

export function patchSignalCipherSource(source) {
    const text = String(source ?? '')
    if (text.includes(SIGNAL_YIELD_MARKER)) return { status: 'already-patched', source: text }

    const loopPattern = /(^[ \t]*for\s*\(\s*(?:const|let|var)\s+[A-Za-z_$][\w$]*\s+of\s+sessions\s*\)\s*\{)/gm
    const matches = [...text.matchAll(loopPattern)]
    const methodHeader = /\basync\s+decryptWithSessions\s*\([^)]*\)\s*\{/m.exec(text)
    if (!methodHeader) {
        return { status: 'unsupported-source', source: text, reason: 'Method async decryptWithSessions tidak ditemukan.' }
    }

    const methodStart = methodHeader.index
    const methodTail = text.slice(methodStart)
    const loopInMethod = [...methodTail.matchAll(loopPattern)]
    if (loopInMethod.length !== 1 || matches.length !== 1) {
        return {
            status: 'unsupported-source',
            source: text,
            reason: loopInMethod.length === 0
                ? 'Loop for...of sessions pada decryptWithSessions tidak ditemukan.'
                : 'Jumlah loop dekripsi tidak sesuai; patch event-loop dibatalkan demi keamanan.'
        }
    }

    const match = loopInMethod[0]
    const absoluteIndex = methodStart + match.index
    const loopLine = match[0]
    const indent = (loopLine.match(/^[ \t]*/) || [''])[0]
    const insertion = `${loopLine}\n${indent}    await new Promise((resolve) => setImmediate(resolve)) // ${SIGNAL_YIELD_MARKER}`
    const result = text.slice(0, absoluteIndex) + insertion + text.slice(absoluteIndex + loopLine.length)
    return { status: 'patched', source: result }
}

function findSignalCipherModules(packageRoot) {
    const nodeModulesRoots = new Set()
    let current = packageRoot
    for (let depth = 0; depth < 12; depth += 1) {
        if (path.basename(current) === 'node_modules') nodeModulesRoots.add(current)
        const parent = path.dirname(current)
        if (parent === current) break
        current = parent
    }
    nodeModulesRoots.add(path.join(packageRoot, 'node_modules'))

    const candidates = []
    for (const root of nodeModulesRoots) {
        candidates.push(
            path.join(root, 'libsignal', 'src', 'session_cipher.js'),
            path.join(root, 'libsignal', 'lib', 'session_cipher.js'),
            path.join(root, '@whiskeysockets', 'libsignal-node', 'src', 'session_cipher.js'),
            path.join(root, '@whiskeysockets', 'libsignal-node', 'lib', 'session_cipher.js')
        )
    }
    return [...new Set(candidates)].filter(file => {
        try { return fs.statSync(file).isFile() } catch { return false }
    })
}

function writePatchedFile(file, source) {
    const stat = fs.statSync(file)
    const temporary = `${file}.xeryuu-patch-${process.pid}.tmp`
    try {
        fs.writeFileSync(temporary, source, { mode: stat.mode })
        fs.renameSync(temporary, file)
    } catch (error) {
        try { fs.rmSync(temporary, { force: true }) } catch {}
        throw error
    }
}

function applySignalCipherPatch(packageRoot) {
    const modules = findSignalCipherModules(packageRoot)
    if (!modules.length) {
        return { status: 'unsupported-package', reason: 'Modul libsignal session_cipher.js tidak ditemukan pada lokasi dependency yang dikenal.' }
    }

    let patched = 0
    let alreadyPatched = 0
    const failures = []
    for (const file of modules) {
        let original
        try { original = fs.readFileSync(file, 'utf8') }
        catch (error) { failures.push(`${file}: ${error.message}`); continue }
        const result = patchSignalCipherSource(original)
        if (result.status === 'already-patched') {
            alreadyPatched += 1
            continue
        }
        if (result.status !== 'patched') {
            failures.push(`${file}: ${result.reason}`)
            continue
        }
        try {
            writePatchedFile(file, result.source)
            patched += 1
        } catch (error) {
            failures.push(`${file}: ${error.message}`)
        }
    }

    if (patched) return { status: 'patched', count: patched }
    if (alreadyPatched === modules.length) return { status: 'already-patched', count: alreadyPatched }
    return { status: 'unsupported-package', reason: failures.join(' | ') || 'Tidak ada modul Signal yang cocok untuk patch.' }
}

export function patchDecryptSource(source) {
    const text = String(source ?? '')
    if (text.includes(PATCH_MARKER)) return { status: 'already-patched', source: text }

    const matches = text.match(DECRYPT_CALL) || []
    if (matches.length !== 1) {
        return {
            status: 'unsupported-source',
            source: text,
            reason: matches.length === 0
                ? 'Pola decryptMessage pada modul Baileys tidak cocok dengan versi yang diharapkan.'
                : `Ditemukan ${matches.length} titik decryptMessage; patch dibatalkan demi keamanan.`
        }
    }

    return {
        status: 'patched',
        source: text.replace(DECRYPT_CALL, () => FALLBACK_CALL)
    }
}

function resolvePackageRoot() {
    let entry
    try {
        entry = require.resolve(PACKAGE_SPECIFIER)
    } catch (error) {
        return { root: null, reason: `Dependency ${PACKAGE_SPECIFIER} belum dapat di-resolve: ${error?.message || error}` }
    }

    let current = path.dirname(entry)
    for (let depth = 0; depth < 10; depth += 1) {
        const packageJson = path.join(current, 'package.json')
        try {
            const metadata = JSON.parse(fs.readFileSync(packageJson, 'utf8'))
            if (/^(?:cantarelllaa|@itsliaaa\/baileys|@whiskeysockets\/baileys|baileys)$/i.test(String(metadata.name || ''))) {
                return { root: current, reason: '' }
            }
        } catch {}
        const parent = path.dirname(current)
        if (parent === current) break
        current = parent
    }

    current = path.dirname(entry)
    for (let depth = 0; depth < 10; depth += 1) {
        if (path.basename(current) === 'node_modules') break
        const parent = path.dirname(current)
        if (parent === current) break
        current = parent
    }
    if (path.basename(current) === 'node_modules') {
        const relative = path.relative(current, path.dirname(entry)).split(path.sep)
        if (relative.length >= 2 && relative[0].startsWith('@')) {
            return { root: path.join(current, relative[0], relative[1]), reason: '' }
        }
        if (relative.length >= 1) return { root: path.join(current, relative[0]), reason: '' }
    }
    return { root: null, reason: 'Lokasi root package Baileys tidak dapat dipastikan.' }
}

function findDecryptModules(root) {
    const found = []
    const stack = [{ dir: root, depth: 0 }]
    let visited = 0
    while (stack.length && visited < MAX_SCAN_FILES) {
        const { dir, depth } = stack.pop()
        let entries
        try { entries = fs.readdirSync(dir, { withFileTypes: true }) }
        catch { continue }
        for (const entry of entries) {
            if (++visited > MAX_SCAN_FILES) break
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) {
                if (depth < MAX_SCAN_DEPTH && !['node_modules', 'test', 'tests', 'examples', 'example'].includes(entry.name.toLowerCase())) {
                    stack.push({ dir: full, depth: depth + 1 })
                }
                continue
            }
            if (entry.isFile() && /^decode-wa-message\.(?:js|mjs|cjs)$/i.test(entry.name)) {
                found.push(full)
            }
        }
    }
    return found
}

export async function applyBaileysLidDecryptPatch() {
    const resolved = resolvePackageRoot()
    if (!resolved.root) return { status: 'unavailable', reason: resolved.reason }

    const modules = findDecryptModules(resolved.root)
    let baileysResult
    if (!modules.length) {
        baileysResult = { status: 'unsupported-package', reason: 'decode-wa-message.js tidak ditemukan pada package Baileys yang terpasang.' }
    } else {
        let patched = 0
        let alreadyPatched = 0
        const failures = []
        for (const file of modules) {
            let original
            try { original = fs.readFileSync(file, 'utf8') }
            catch (error) { failures.push(`${path.relative(resolved.root, file)}: ${error.message}`); continue }

            const result = patchDecryptSource(original)
            if (result.status === 'already-patched') {
                alreadyPatched += 1
                continue
            }
            if (result.status !== 'patched') {
                failures.push(`${path.relative(resolved.root, file)}: ${result.reason}`)
                continue
            }
            try {
                writePatchedFile(file, result.source)
                patched += 1
            } catch (error) {
                failures.push(`${path.relative(resolved.root, file)}: ${error.message}`)
            }
        }
        if (patched > 0) baileysResult = { status: 'patched', count: patched, root: resolved.root }
        else if (alreadyPatched === modules.length) baileysResult = { status: 'already-patched', count: alreadyPatched, root: resolved.root }
        else baileysResult = {
            status: 'unsupported-package',
            reason: failures.join(' | ') || 'Tidak ada modul decrypt yang dapat dipatch.',
            root: resolved.root
        }
    }

    const pinResult = applyPinMessageGeneratorPatch(resolved.root)
    const signalResult = applySignalCipherPatch(resolved.root)
    const changed = [baileysResult, pinResult, signalResult].some(result => result.status === 'patched')
    const ready = [baileysResult, pinResult, signalResult].some(result => result.status === 'patched' || result.status === 'already-patched')
    return {
        status: changed ? 'patched' : ready ? 'already-patched' : 'unsupported-package',
        count: baileysResult.count || 0,
        signalCount: signalResult.count || 0,
        pinCount: pinResult.count || 0,
        baileys: baileysResult,
        pin: pinResult,
        signal: signalResult,
        root: resolved.root,
        reason: [baileysResult, pinResult, signalResult].filter(result => !['patched', 'already-patched'].includes(result.status)).map(result => result.reason).filter(Boolean).join(' | ')
    }
}

export default { applyBaileysLidDecryptPatch, patchDecryptSource, patchSignalCipherSource, patchPinMessageGeneratorSource, applyPinMessageGeneratorPatch, verifyPinMessageSchema }
