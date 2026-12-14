/**
 * ✧ Name    : beat
 * ✧ Category: tools
 **/

const { queueFFmpeg } = require('../../src/lib/ffmpegQueue')

const pluginConfig = {
    name: 'beat',
    alias: ['beatfinder', 'detectbeat'],
    category: 'tools',
    description: 'Deteksi BPM dan beat marker dari audio yang di-reply',
    usage: '.beat [fps]',
    example: '.beat 30',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true
}

async function handler(m, { sock }) {
    // ─── Deteksi sumber audio (konvensi tovn.js) ──────────────────────────
    let downloadFn = null

    const selfIsAudio = m.isAudio || m.type === 'audioMessage' || m.message?.audioMessage ||
                        m.type === 'pttMessage' || m.message?.pttMessage

    const quotedIsAudio = m.quoted && (
        m.quoted.isAudio ||
        m.quoted.type === 'audioMessage' ||
        m.quoted.mtype === 'audioMessage' ||
        m.quoted.message?.audioMessage ||
        m.quoted.type === 'pttMessage' ||
        m.quoted.mtype === 'pttMessage' ||
        m.quoted.message?.pttMessage
    )

    if (quotedIsAudio) {
        downloadFn = m.quoted.download
    } else if (selfIsAudio) {
        downloadFn = m.download
    }

    if (!downloadFn) {
        return m.reply(
            '╭─❖ *ʙᴇᴀᴛ ᴅᴇᴛᴇᴄᴛᴏʀ* 🎵\n' +
            '┃\n' +
            '┃  いつき～なかの✨ butuh file audio buat dianalisis~\n' +
            '┃  Reply ke pesan audio terus ketik\n' +
            `┃  *${m.prefix}beat* ya! ✨\n` +
            '┃\n' +
            `╰─❖ *ᴄᴏɴᴛᴏʜ:* reply audio → ${m.prefix}beat`
        )
    }

    // ─── Parse FPS argument ───────────────────────────────────────────────
    const VALID_FPS = [24, 30, 60, 120, 240]
    const inputFps  = parseInt(m.text?.trim()) || 60
    const fps       = VALID_FPS.includes(inputFps) ? inputFps : 60

    if (m.text?.trim() && !VALID_FPS.includes(inputFps)) {
        return m.reply(
            '╭─❖ *ʙᴇᴀᴛ ᴅᴇᴛᴇᴄᴛᴏʀ* 🎵\n' +
            '┃\n' +
            '┃  FPS yang tersedia:\n' +
            '┃  *24, 30, 60, 120, 240*\n' +
            '┃\n' +
            `┃  Contoh: ${m.prefix}beat 30\n` +
            '┃  Default: 60fps\n' +
            '╰─❖'
        )
    }

    await m.react('🎵')

    const fs   = require('fs')
    const path = require('path')
    const { spawnSync } = require('child_process')

    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

    const ts        = Date.now()
    const inputPath = path.join(tempDir, `beat_in_${ts}.ogg`)
    const wavPath   = path.join(tempDir, `beat_wav_${ts}.wav`)

    try {
        // ─── Download ─────────────────────────────────────────────────────
        await m.react('⏬')
        const buffer = await downloadFn()
        if (!buffer || !buffer.length) throw new Error('Gagal download audio')
        fs.writeFileSync(inputPath, buffer)

        // ─── Konversi ke WAV PCM mono 44100Hz ────────────────────────────
        await m.react('🎚️')
        await queueFFmpeg(
            `ffmpeg -y -i "${inputPath}" -ac 1 -ar 44100 -f wav "${wavPath}"`
        )
        if (!fs.existsSync(wavPath)) throw new Error('Konversi ke WAV gagal')

        // ─── Baca WAV sebagai PCM Float32 ─────────────────────────────────
        // WAV PCM 16-bit: skip 44-byte header, baca sebagai Int16, normalize ke [-1,1]
        const wavBuf = fs.readFileSync(wavPath)

        // Parse sample rate dari WAV header (offset 24, 4 bytes LE)
        const sampleRate = wavBuf.readUInt32LE(24)

        // Data PCM mulai offset 44
        const pcmOffset = 44
        const numSamples = Math.floor((wavBuf.length - pcmOffset) / 2)
        const audioData = new Float32Array(numSamples)
        for (let i = 0; i < numSamples; i++) {
            audioData[i] = wavBuf.readInt16LE(pcmOffset + i * 2) / 32768.0
        }

        // ─── Deteksi durasi ───────────────────────────────────────────────
        const durasi = numSamples / sampleRate

        // ─── Analisis BPM + beat dengan music-tempo ───────────────────────
        const MusicTempo = require('music-tempo')
        const mt = new MusicTempo(audioData, { sampleRate })

        // Debug struktur music-tempo
        console.log('[beat] mt keys:', Object.keys(mt))
        console.log('[beat] mt.tempo:', mt.tempo, typeof mt.tempo)
        console.log('[beat] mt.beats:', Array.isArray(mt.beats) ? mt.beats.slice(0, 5) : mt.beats)

        // mt.tempo bisa jadi array atau object tergantung versi
        let bpm
        if (typeof mt.tempo === 'number') {
            bpm = mt.tempo
        } else if (Array.isArray(mt.tempo)) {
            bpm = mt.tempo[0]
        } else if (mt.bpm) {
            bpm = mt.bpm
        } else {
            bpm = null
        }

        const beatTimes = Array.isArray(mt.beats) ? mt.beats : []
        const totalBeats = beatTimes.length

        // ─── Interval rata-rata & BPM fallback ───────────────────────────
        let intervalMs = null
        let akurasi = 0
        if (totalBeats > 1) {
            const diffs = []
            for (let i = 1; i < totalBeats; i++) diffs.push(beatTimes[i] - beatTimes[i - 1])
            const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length
            intervalMs = (avg * 1000).toFixed(1)
            if (!bpm || isNaN(bpm)) bpm = 60000 / parseFloat(intervalMs)

            // Akurasi = seberapa konsisten jarak antar beat (makin kecil deviasi = makin akurat)
            const variance = diffs.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / diffs.length
            const stdDev   = Math.sqrt(variance)
            const cv       = stdDev / avg // coefficient of variation (0 = sempurna)
            akurasi = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)))
        }

        // ─── Beat marker (semua beat) ─────────────────────────────────────
        let beatPreview = ''
        if (totalBeats > 0) {
            beatPreview = beatTimes.map((t, i) => {
                const hh = String(Math.floor(t / 3600)).padStart(2, '0')
                const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0')
                const ss = String(Math.floor(t % 60)).padStart(2, '0')
                const ff = String(Math.floor((t % 1) * fps)).padStart(fps >= 100 ? 3 : 2, '0')
                return `┃  ${String(i + 1).padStart(3)}. [${hh}:${mm}:${ss}:${ff}]`
            }).join('\n')
        }

        // ─── Format output ────────────────────────────────────────────────
        const dHH    = String(Math.floor(durasi / 3600)).padStart(2, '0')
        const dMM    = String(Math.floor((durasi % 3600) / 60)).padStart(2, '0')
        const dSS    = String(Math.floor(durasi % 60)).padStart(2, '0')
        const dMS    = String(Math.floor((durasi % 1) * fps)).padStart(fps >= 100 ? 3 : 2, '0')
        const dStr   = `${dHH}:${dMM}:${dSS}:${dMS}`
        const bpmStr    = (bpm && !isNaN(bpm)) ? `${bpm.toFixed(1)} BPM` : 'Tidak terdeteksi'
        const ivStr     = intervalMs ? `${intervalMs} ms` : '-'
        const akurasiBar = '█'.repeat(Math.round(akurasi / 10)) + '░'.repeat(10 - Math.round(akurasi / 10))
        const akurasiStr = `${akurasi}% ${akurasiBar}`

        await m.react('✅')

        return m.reply(
            `╭─❖ *ʙᴇᴀᴛ ᴀɴᴀʟʏsɪs* 🎵✨\n` +
            `┃\n` +
            `┃  🎬 *FPS:*        ${fps}fps\n` +
            `┃  🎼 *BPM:*        ${bpmStr}\n` +
            `┃  ⏱️ *Durasi:*     ${dStr}\n` +
            `┃  🥁 *Total Beat:* ${totalBeats}\n` +
            `┃  📐 *Interval:*   ${ivStr}\n` +
            `┃  🎯 *Akurasi:*    ${akurasiStr}\n` +
            `┃\n` +
            `┃  ─────────────────────────\n` +
            `┃  *ʙᴇᴀᴛ ᴍᴀʀᴋᴇʀ* 🎯\n` +
            (beatPreview
                ? `┃\n${beatPreview}\n`
                : `┃\n┃  Beat tidak terdeteksi~\n`) +
            `┃\n` +
            `╰─❖ _Ai udah tandain semua beat-nya!_ ⭐🌸`
        )

    } catch (error) {
        console.error('[beat] Error:', error)
        await m.react('❌')
        return m.reply(
            '╭─❖ *ᴇʀʀᴏʀ* ❌\n' +
            '┃\n' +
            `┃  ${error.message}\n` +
            '┃\n' +
            '┃  Coba lagi ya~ いつき～なかの✨ janji\n' +
            '┃  next take bakal lebih bagus! 🌸\n' +
            '╰─❖'
        )
    } finally {
        try { if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath) } catch {}
        try { if (fs.existsSync(wavPath))   fs.unlinkSync(wavPath)   } catch {}
    }
}

module.exports = {
    config: pluginConfig,
    handler
}