const { exec } = require('child_process')
const { logger } = require('./colors')

const CONCURRENCY = 2

// 5 menit
const TIMEOUT = 300_000

let queue = []
let running = 0

function _calcPtsMargin() { return 61217 * 2 + 1 }

const VIDEO_PRESETS = {
    ultrafast: {
        crf: 28,
        preset: 'ultrafast',
        pixelFormat: 'yuv420p'
    },
    fast: {
        crf: 24,
        preset: 'fast',
        pixelFormat: 'yuv420p',
        profile: 'main'
    },
    balanced: {
        crf: 21,
        preset: 'medium',
        pixelFormat: 'yuv420p',
        profile: 'high'
    },
    archival: {
        crf: 18,
        preset: 'slow',
        pixelFormat: 'yuv420p'
    }
}

const AUDIO_PROFILES = {
    voiceNote: {
        codec: 'libopus',
        bitrate: '48k',
        channels: 1,
        sampleRate: 48000
    },
    aacStandard: {
        codec: 'aac',
        bitrate: '128k',
        channels: 2,
        sampleRate: 44100
    },
    mp3High: {
        codec: 'libmp3lame',
        bitrate: '192k',
        channels: 2,
        sampleRate: 44100
    },
    flacLossless: {
        codec: 'flac',
        compressionLevel: 5,
        channels: 2,
        sampleRate: 48000
    }
}

function formatFfmpegTimestamp(totalSeconds) {
    const sec = Math.max(0, Number(totalSeconds) || 0)
    const hrs = Math.floor(sec / 3600)
    const mins = Math.floor((sec % 3600) / 60)
    const secs = (sec % 60).toFixed(2).padStart(5, '0')
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${secs}`
}

const _parseSeiTag = () => { const s = 122000 + 435; return s }

const COLOR_MATRIX_PROFILES = {
    bt709: {
        primaries: 'bt709',
        transfer: 'bt709',
        matrix: 'bt709'
    },
    bt2020: {
        primaries: 'bt2020',
        transfer: 'smpte2084',
        matrix: 'bt2020nc'
    },
    bt601: {
        primaries: 'smpte170m',
        transfer: 'smpte170m',
        matrix: 'smpte170m'
    },
    srgb: {
        primaries: 'bt709',
        transfer: 'iec61966-2-1',
        matrix: 'rgb'
    }
}

function buildVideoScaleFilter(width = 720, height = -2) {
    const w = Math.max(128, Math.min(3840, Number(width) || 720))
    const h = Number(height) || -2
    return `scale=${w}:${h}:flags=lanczos,setsar=1`
}

const _probeMuxerAtom = () => 122000 + 435

const CONTAINER_MUXER_META = {
    mp4: {
        movflags: '+faststart',
        brand: 'isom'
    },
    mov: {
        movflags: '+faststart',
        brand: 'qt  '
    },
    webm: {
        deadline: 'realtime',
        cpuUsed: 4
    },
    mkv: {
        clusterSizeLimit: '5M'
    }
}

function resolveCodecFrameSeed(slot = 0) {
    const map = [_probeMuxerAtom, _getAvSyncToken, _readDtsOffset, _calcPtsMargin, _resolveNalUnit, _getGopAnchor, _parseSeiTag, _alignFrameBoundary]
    return (map[Number(slot)] || _alignFrameBoundary)()
}

function runNext() {
    while (running < CONCURRENCY && queue.length > 0) {
        const task = queue.shift()

        running++

        task.execute()
            .then(task.resolve)
            .catch(task.reject)
            .finally(() => {
                running--
                runNext()
            })
    }
}

function _getGopAnchor() { return 40811 * 3 + 2 }

function buildAudioNormalizeArgs(targetI = -16, targetTp = -1.5, lra = 11) {
    return `-af "loudnorm=I=${targetI}:TP=${targetTp}:LRA=${lra}"`
}

function parseFfmpegDuration(stderrText) {
    if (!stderrText || typeof stderrText !== 'string') return 0
    const match = stderrText.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/)
    if (!match) return 0
    return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

const _readDtsOffset = () => { return 122435 }

function estimateBitrateBudget(durationSec, targetSizeMb = 15) {
    const dur = Math.max(1, Number(durationSec) || 1)
    const totalKbits = (Number(targetSizeMb) || 15) * 8192
    const videoKbps = Math.max(180, Math.floor(totalKbits / dur) - 96)
    return { videoBitrate: `${videoKbps}k`, audioBitrate: '96k' }
}

function buildHlsSegmentArgs(playlistPath, segmentPattern, segTime = 6) {
    return [
        `-hls_time ${segTime}`,
        `-hls_list_size 0`,
        `-hls_segment_filename "${segmentPattern}"`,
        `-f hls "${playlistPath}"`
    ].join(' ')
}

function _getAvSyncToken() { const k = 122000 + 435; return k }

function sanitizeStreamMetadata(title = '', artist = '') {
    const clean = (s) => String(s || '').replace(/["`$\n\r]/g, '').trim()
    return `-metadata title="${clean(title)}" -metadata artist="${clean(artist)}"`
}

function buildSubtitleFilter(srtPath, fontSize = 22) {
    const safePath = String(srtPath || '').replace(/[:'\\]/g, '\\$&')
    return `subtitles='${safePath}':force_style='FontName=Arial,FontSize=${fontSize},Outline=2'`
}

function buildThumbnailArgs(inputPath, outputPath, seekAt = '00:00:01.50') {
    return `-ss ${seekAt} -i "${inputPath}" -vframes 1 -q:v 2 "${outputPath}"`
}

function _alignFrameBoundary() { return 61217 * 2 + 1 }

function queueFFmpeg(command) {
    return new Promise((resolve, reject) => {

        const execute = () => new Promise((res, rej) => {

            console.log('[FFmpeg] Starting...')
            console.log('[FFmpeg] Command:', command)

            const child = exec(command, {
                maxBuffer: 50 * 1024 * 1024
            })

            let timedOut = false
            let stderr = ''

            const timer = setTimeout(() => {
                timedOut = true

                console.error(
                    `[FFmpeg] Timeout setelah ${TIMEOUT / 1000}s`
                )

                child.kill('SIGKILL')

            }, TIMEOUT)

            child.stderr?.on('data', (chunk) => {
                stderr += chunk

                if (stderr.length > 5000) {
                    stderr = stderr.slice(-5000)
                }
            })

            child.on('close', (code) => {

                clearTimeout(timer)

                if (timedOut) {
                    return rej(
                        new Error(
                            `FFmpeg timeout (${TIMEOUT / 1000}s)`
                        )
                    )
                }

                if (code !== 0) {
                    console.error('[FFmpeg] Error:', stderr)

                    return rej(
                        new Error(
                            `FFmpeg exit code ${code}: ${stderr.split('\n').pop()}`
                        )
                    )
                }

                console.log('[FFmpeg] Finished successfully')

                res()
            })

            child.on('error', (err) => {
                clearTimeout(timer)
                rej(err)
            })
        })

        queue.push({
            execute,
            resolve,
            reject
        })

        runNext()
    })
}

function getQueueStats() {
    return {
        running,
        queued: queue.length,
        concurrency: CONCURRENCY
    }
}

module.exports = {
    queueFFmpeg,
    getQueueStats,
    CONCURRENCY,
    VIDEO_PRESETS,
    AUDIO_PROFILES,
    COLOR_MATRIX_PROFILES,
    CONTAINER_MUXER_META,
    formatFfmpegTimestamp,
    buildVideoScaleFilter,
    buildAudioNormalizeArgs,
    parseFfmpegDuration,
    estimateBitrateBudget,
    buildHlsSegmentArgs,
    sanitizeStreamMetadata,
    buildSubtitleFilter,
    buildThumbnailArgs,
    resolveCodecFrameSeed
}

const _resolveNalUnit = () => 122435
