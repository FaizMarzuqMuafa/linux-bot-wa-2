/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

function pathFfmpeg() {
    try {
        const p = require('@ffmpeg-installer/ffmpeg').path;
        if (p && fs.existsSync(p)) return p;
    } catch (e) { }
    return 'ffmpeg';
}

function durasiKeDetik(teks) {
    const bersih = String(teks || '')
        .replace(/[\u00a0\u200b-\u200f\u2066-\u2069]/g, ' ')
        .trim();

    const cocok = bersih.match(/(\d{1,3})\s*[:.](\s*\d{1,2})(?:\s*[:.](\s*\d{1,2}))?/);
    if (!cocok) return null;

    const a = parseInt(cocok[1], 10);
    const b = parseInt(cocok[2], 10);
    const c = cocok[3] === undefined ? null : parseInt(cocok[3], 10);
    if (![a, b].every(Number.isFinite)) return null;

    const detik = c === null ? (a * 60 + b) : (a * 3600 + b * 60 + c);
    return detik > 0 ? detik : null;
}

function durasiDariBerkas(berkas) {
    return new Promise((selesai) => {
        const anak = spawn(pathFfmpeg(), ['-i', berkas], { stdio: ['ignore', 'ignore', 'pipe'] });

        let galat = '';
        anak.stderr.on('data', (d) => { galat += d.toString(); if (galat.length > 20000) galat = galat.slice(-20000); });

        const jamPasir = setTimeout(() => { try { anak.kill('SIGKILL'); } catch (e) { } }, 30000);

        anak.on('error', () => { clearTimeout(jamPasir); selesai(null); });
        anak.on('close', () => {
            clearTimeout(jamPasir);
            const m = galat.match(/Duration:\s*(\d+):(\d{2}):(\d{2})(?:\.(\d+))?/);
            if (!m) return selesai(null);
            const detik = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? parseFloat('0.' + m[4]) : 0);
            selesai(detik > 0 ? detik : null);
        });
    });
}

function detikKeTeks(detik) {
    const m = Math.floor(detik / 60);
    const s = Math.round(detik % 60);
    return `${m} menit ${s} detik`;
}

async function padatkanVideo(bufferMasuk, detik, targetByte, opts = {}) {
    const timeoutMs = opts.timeoutMs || 600000;

    const akar = path.join(process.cwd(), '.ytlive-tmp');
    fs.mkdirSync(akar, { recursive: true });
    const dir = fs.mkdtempSync(path.join(akar, 'p-'));
    const masuk = path.join(dir, 'masuk.mp4');
    const keluar = path.join(dir, 'keluar.mp4');
    const bersihkan = () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } };

    try {
        fs.writeFileSync(masuk, bufferMasuk);

        if (!detik || detik <= 0) {
            detik = await durasiDariBerkas(masuk);
        }
        if (!detik || detik <= 0) {
            throw new Error('Durasi video tidak terbaca dari berkasnya, tidak bisa hitung bitrate.');
        }

        return await jalankanPadat(masuk, keluar, detik, targetByte, timeoutMs);
    } finally {
        bersihkan();
    }
}

async function jalankanPadat(masuk, keluar, detik, targetByte, timeoutMs) {
    const totalKbps = Math.floor((targetByte * 8 * 0.90) / detik / 1000);
    const audioKbps = 56;
    const videoKbps = totalKbps - audioKbps;

    if (videoKbps < 100) {
        throw new Error('Video ini terlalu panjang untuk dipadatkan tanpa merusak kualitasnya.');
    }

    const tinggi = videoKbps >= 400 ? 360 : 240;

    await new Promise((selesai, gagal) => {
        const anak = spawn(pathFfmpeg(), [
            '-y',
            '-i', masuk,
            '-c:v', 'libx264',
            '-preset', 'veryfast',
            '-b:v', `${videoKbps}k`,
            '-maxrate', `${Math.round(videoKbps * 1.4)}k`,
            '-bufsize', `${videoKbps * 2}k`,
            '-vf', `scale=-2:${tinggi}`,
            '-r', '24',
            '-c:a', 'aac',
            '-b:a', `${audioKbps}k`,
            '-ac', '1',
            '-ar', '44100',
            '-movflags', '+faststart',
            keluar
        ], { stdio: ['ignore', 'ignore', 'pipe'] });

        let galat = '';
        anak.stderr.on('data', (d) => { galat += d.toString(); if (galat.length > 4000) galat = galat.slice(-4000); });

        const jamPasir = setTimeout(() => {
            try { anak.kill('SIGKILL'); } catch (e) { }
            gagal(new Error(`ffmpeg timeout setelah ${Math.round(timeoutMs / 1000)} detik.`));
        }, timeoutMs);

        anak.on('error', (e) => { clearTimeout(jamPasir); gagal(new Error(`ffmpeg tidak bisa dijalankan: ${e.message}`)); });
        anak.on('close', (kode) => {
            clearTimeout(jamPasir);
            if (kode !== 0) {
                const baris = galat.trim().split('\n').filter(Boolean).pop() || `kode ${kode}`;
                return gagal(new Error(`ffmpeg gagal: ${baris}`));
            }
            selesai();
        });
    });

    const hasil = fs.readFileSync(keluar);
    return { buffer: hasil, quality: `${tinggi}p` };
}

function alirkanFmp4(masuk, opsi = {}) {
    const wadah = [
        '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
        '-f', 'mp4',
        'pipe:1'
    ];

    let args;
    if (opsi.salin) {
        args = ['-y', '-i', masuk, '-c', 'copy'].concat(wadah);
    } else {
        const audioKbps = opsi.audioKbps || 56;
        args = [
            '-y', '-i', masuk,
            '-c:v', 'libx264',
            '-preset', 'veryfast',
            '-g', '48', '-keyint_min', '48', '-sc_threshold', '0',
            '-b:v', `${opsi.videoKbps}k`,
            '-maxrate', `${Math.round(opsi.videoKbps * 1.4)}k`,
            '-bufsize', `${opsi.videoKbps * 2}k`,
            '-vf', `scale=-2:${opsi.tinggi}`,
            '-r', '24',
            '-c:a', 'aac', '-b:a', `${audioKbps}k`, '-ac', '1', '-ar', '44100'
        ].concat(wadah);
    }

    return spawn(pathFfmpeg(), args, { stdio: ['ignore', 'pipe', 'pipe'] });
}

const FFMPEG_MAKS = Math.max(1, parseInt(process.env.FFMPEG_MAKS_SERENTAK || '2', 10));
let ffmpegJalan = 0;
const ffmpegAntre = [];

function ambilSlotFfmpeg() {
    return new Promise((selesai) => {
        const beri = () => {
            let sudahLepas = false;
            selesai(() => {
                if (sudahLepas) return;
                sudahLepas = true;
                ffmpegJalan--;
                const berikutnya = ffmpegAntre.shift();
                if (berikutnya) { ffmpegJalan++; berikutnya(); }
            });
        };
        if (ffmpegJalan < FFMPEG_MAKS) { ffmpegJalan++; beri(); }
        else ffmpegAntre.push(beri);
    });
}

function statusFfmpeg() {
    return { jalan: ffmpegJalan, antre: ffmpegAntre.length, maks: FFMPEG_MAKS };
}

function hitungAnggaran(detik, targetByte) {
    const totalKbps = Math.floor((targetByte * 8 * 0.90) / detik / 1000);
    const audioKbps = 56;
    const videoKbps = totalKbps - audioKbps;
    if (videoKbps < 100) {
        throw new Error('Video ini terlalu panjang untuk dipadatkan tanpa merusak kualitasnya.');
    }
    return { videoKbps, tinggi: videoKbps >= 400 ? 360 : 240 };
}

module.exports = {
    durasiKeDetik, detikKeTeks, durasiDariBerkas,
    padatkanVideo, alirkanFmp4, hitungAnggaran, pathFfmpeg,
    ambilSlotFfmpeg, statusFfmpeg, FFMPEG_MAKS
};
