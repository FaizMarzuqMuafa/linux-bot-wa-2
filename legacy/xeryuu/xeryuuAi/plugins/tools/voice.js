
'use strict'

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'

const TMP_DIR = path.join(os.tmpdir(), 'xeryuu-waveform')

if (!fs.existsSync(TMP_DIR)) {
    fs.mkdirSync(TMP_DIR, { recursive: true })
}

function randomName(ext = '') {
    return path.join(
        TMP_DIR,
        `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${ext}`
    )
}

function runFFmpeg(args) {
    return new Promise((resolve, reject) => {
        const proc = spawn('ffmpeg', args, {
            stdio: ['ignore', 'pipe', 'pipe']
        })

        let stdout = ''
        let stderr = ''

        proc.stdout.on('data', data => {
            stdout += data.toString()
        })

        proc.stderr.on('data', data => {
            stderr += data.toString()
        })

        proc.on('error', reject)

        proc.on('close', code => {
            if (code === 0) {
                resolve({ stdout, stderr })
            } else {
                reject(
                    new Error(
                        `FFmpeg keluar dengan code ${code}\n${stderr.slice(-3000)}`
                    )
                )
            }
        })
    })
}

async function getPCM(input) {
    const result = await runFFmpeg([
        '-hide_banner',
        '-loglevel', 'error',
        '-i', input,

        '-vn',
        '-ac', '1',
        '-ar', '8000',
        '-f', 's16le',
        'pipe:1'
    ])

    return result.stdout
}

function getPCMBuffer(input) {
    return new Promise((resolve, reject) => {
        const proc = spawn('ffmpeg', [
            '-hide_banner',
            '-loglevel', 'error',
            '-i', input,

            '-vn',
            '-ac', '1',
            '-ar', '8000',
            '-f', 's16le',
            'pipe:1'
        ], {
            stdio: ['ignore', 'pipe', 'pipe']
        })

        const chunks = []
        const errors = []

        proc.stdout.on('data', chunk => {
            chunks.push(chunk)
        })

        proc.stderr.on('data', chunk => {
            errors.push(chunk)
        })

        proc.on('error', reject)

        proc.on('close', code => {
            if (code !== 0) {
                return reject(
                    new Error(
                        Buffer.concat(errors).toString().slice(-3000)
                    )
                )
            }

            resolve(Buffer.concat(chunks))
        })
    })
}

function generateWaveform(pcm, bars = 64) {
    if (!pcm?.length) {
        return new Uint8Array(bars)
    }

    const samples = Math.floor(pcm.length / 2)

    if (samples <= 0) {
        return new Uint8Array(bars)
    }

    const waveform = new Uint8Array(bars)

    const samplesPerBar = Math.max(
        1,
        Math.floor(samples / bars)
    )

    let maxAmplitude = 1

    for (let i = 0; i < samples; i++) {
        const value = Math.abs(
            pcm.readInt16LE(i * 2)
        )

        if (value > maxAmplitude) {
            maxAmplitude = value
        }
    }

    for (let bar = 0; bar < bars; bar++) {
        const start = bar * samplesPerBar
        const end = Math.min(
            samples,
            start + samplesPerBar
        )

        let peak = 0
        let sum = 0
        let count = 0

        for (let i = start; i < end; i++) {
            const value = Math.abs(
                pcm.readInt16LE(i * 2)
            )

            if (value > peak) {
                peak = value
            }

            sum += value
            count++
        }

        if (!count) {
            waveform[bar] = 0
            continue
        }

        const average = sum / count

        const level =
            average * 0.35 +
            peak * 0.65

        let normalized =
            (level / maxAmplitude) * 100

        normalized = Math.sqrt(
            Math.max(0, normalized) / 100
        ) * 100

        waveform[bar] = Math.max(
            0,
            Math.min(100, Math.round(normalized))
        )
    }

    return waveform
}

async function convertToOpus(input, output) {
    await runFFmpeg([
        '-hide_banner',
        '-loglevel', 'error',

        '-i', input,

        '-vn',
        '-map_metadata', '-1',

        '-ac', '1',
        '-ar', '48000',

        '-c:a', 'libopus',
        '-b:a', '32k',
        '-vbr', 'on',

        '-application', 'voip',

        '-f', 'ogg',

        '-y',
        output
    ])
}

async function downloadQuotedMedia(m) {
    const q = m.quoted

    if (!q) {
        throw new Error('Reply media/audio dulu.')
    }

    const mime =
        q.mimetype ||
        q.msg?.mimetype ||
        ''

    if (!mime) {
        throw new Error('Media tidak memiliki mimetype.')
    }

    const stream = await q.download()

    if (!stream) {
        throw new Error('Gagal download media.')
    }

    return Buffer.isBuffer(stream)
        ? stream
        : Buffer.from(stream)
}

let handler = async (m, { conn }) => {
    if (!m.quoted) {
        throw `Reply MP3 / MP4 / audio dengan perintah ini.`
    }

    const mime =
        m.quoted.mimetype ||
        m.quoted.msg?.mimetype ||
        ''

    if (
        !mime.startsWith('audio/') &&
        !mime.startsWith('video/')
    ) {
        throw `Media yang direply harus berupa audio atau video.`
    }

    let input = null
    let opus = null

    try {
        await conn.sendMessage(
            m.chat,
            {
                react: {
                    text: '⏳',
                    key: m.key
                }
            }
        )

        const media = await downloadQuotedMedia(m)

        input = randomName(
            mime.startsWith('video/')
                ? '.mp4'
                : '.audio'
        )

        opus = randomName('.opus')

        fs.writeFileSync(input, media)

        await convertToOpus(
            input,
            opus
        )

        const pcm =
            await getPCMBuffer(opus)

        const waveform =
            generateWaveform(
                pcm,
                64
            )

        const audio =
            fs.readFileSync(opus)

        await conn.sendMessage(
            m.chat,
            {
                audio,
                mimetype: 'audio/ogg; codecs=opus',
                ptt: true,
                waveform
            },
            {
                quoted: m
            }
        )

        await conn.sendMessage(
            m.chat,
            {
                react: {
                    text: '✅',
                    key: m.key
                }
            }
        )
    } catch (e) {
        console.error(
            '[VOICE WAVEFORM]',
            e
        )

        await conn.sendMessage(
            m.chat,
            {
                react: {
                    text: '❌',
                    key: m.key
                }
            }
        )

        throw `Gagal membuat voice note:\n${e.message}`
    } finally {
        for (const file of [input, opus]) {
            if (!file) continue

            try {
                if (fs.existsSync(file)) {
                    fs.unlinkSync(file)
                }
            } catch {}
        }
    }
}

handler.help = ['voice']
handler.tags = ['tools']
handler.command = ['voice', 'vn', 'ptt']

export default handler