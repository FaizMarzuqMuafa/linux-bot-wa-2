/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const axios = require('axios');
const { searchYoutube } = require('./youtubeSearch.js');
const { youtubeNeoxr } = require('./ytneoxr.js');
const { durasiKeDetik, detikKeTeks, durasiDariBerkas, alirkanFmp4, hitungAnggaran, ambilSlotFfmpeg, statusFfmpeg } = require('./ytPadat.js');

let neoxrKeyValue = null;
async function getNeoxrKey() {
    if (neoxrKeyValue) return neoxrKeyValue;
    const candidates = [
        process.env.NEOXR_API_KEY,
        global.neoxrApiKey,
        global.xeryuuApiKeys && global.xeryuuApiKeys.neoxrApiKey,
        global.apikey && typeof global.apikey === 'object' ? global.apikey.neoxr : ''
    ];
    for (let value of candidates) {
        if (Array.isArray(value)) value = value[0] || '';
        const key = String(value || '').trim();
        if (key) { neoxrKeyValue = key; return key; }
    }
    return '';
}

const YTLIVE_PORT = parseInt(process.env.YTLIVE_PORT || '3942', 10);
const YT_MAKS_PESAN = 400 * 1024;
const YT_BONGKAH = 120 * 1024;
const YT_MAKS_DETIK = parseInt(process.env.YTLIVE_MAKS_MENIT || '30', 10) * 60;
const YT_MAKS_UNDUH = 250 * 1024 * 1024;
const YT_MAKS_KIRIM = 60 * 1024 * 1024;
const YT_AMBANG_PADAT = 30 * 1024 * 1024;
const YT_MAKS_HASIL = 20;

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function ytBingkai(opcode, payload) {
    const len = payload.length;
    let head;
    if (len < 126) {
        head = Buffer.allocUnsafe(2);
        head[1] = len;
    } else if (len < 65536) {
        head = Buffer.allocUnsafe(4);
        head[1] = 126;
        head.writeUInt16BE(len, 2);
    } else {
        head = Buffer.allocUnsafe(10);
        head[1] = 127;
        head.writeUInt32BE(0, 2);
        head.writeUInt32BE(len, 6);
    }
    head[0] = 0x80 | opcode;
    return Buffer.concat([head, payload]);
}

function ytSoket(socket) {
    const ws = new EventEmitter();
    ws.readyState = 1;
    ws.alive = true;

    let sisa = Buffer.alloc(0);
    let fragOp = 0;
    let fragBuf = [];
    let fragLen = 0;

    const tulis = (buf) => { try { if (!socket.destroyed) socket.write(buf); } catch (e) { } };

    ws.send = (teks) => {
        if (ws.readyState !== 1) return;
        tulis(ytBingkai(1, Buffer.from(String(teks), 'utf8')));
    };

    ws.soket = socket;
    ws.antreanTulis = () => (socket.destroyed ? 0 : socket.writableLength || 0);
    ws.ping = () => { if (ws.readyState === 1) tulis(ytBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(ytBingkai(8, p));
        ws.readyState = 3;
        try { socket.end(); } catch (e) { }
    };
    ws.terminate = () => { ws.readyState = 3; try { socket.destroy(); } catch (e) { } };

    const tutupPaksa = (kode) => { try { ws.close(kode); } catch (e) { } ws.terminate(); };

    const pesanUtuh = (opcode, data) => {
        if (opcode === 1) ws.emit('message', data.toString('utf8'));
    };

    socket.on('data', (chunk) => {
        sisa = sisa.length ? Buffer.concat([sisa, chunk]) : chunk;
        while (true) {
            if (sisa.length < 2) break;
            const b0 = sisa[0], b1 = sisa[1];
            const fin = (b0 & 0x80) !== 0;
            const opcode = b0 & 0x0f;
            const bermask = (b1 & 0x80) !== 0;
            let len = b1 & 0x7f;
            let off = 2;

            if (len === 126) {
                if (sisa.length < 4) break;
                len = sisa.readUInt16BE(2); off = 4;
            } else if (len === 127) {
                if (sisa.length < 10) break;
                if (sisa.readUInt32BE(2) !== 0) return tutupPaksa(1009);
                len = sisa.readUInt32BE(6); off = 10;
            }

            if (len > YT_MAKS_PESAN) return tutupPaksa(1009);
            if (!bermask) return tutupPaksa(1002);
            if (sisa.length < off + 4) break;

            const total = off + 4 + len;
            if (sisa.length < total) break;

            const mask = sisa.slice(off, off + 4);
            const mentah = sisa.slice(off + 4, total);
            const data = Buffer.allocUnsafe(len);
            for (let i = 0; i < len; i++) data[i] = mentah[i] ^ mask[i & 3];
            sisa = sisa.slice(total);

            if (opcode === 8) return tutupPaksa(1000);
            if (opcode === 9) { tulis(ytBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > YT_MAKS_PESAN) return tutupPaksa(1009);
                fragBuf.push(data);
                if (fin) {
                    const gabung = Buffer.concat(fragBuf, fragLen);
                    const op = fragOp;
                    fragOp = 0; fragBuf = []; fragLen = 0;
                    pesanUtuh(op, gabung);
                }
                continue;
            }

            if (opcode === 1 || opcode === 2) {
                if (fin) { pesanUtuh(opcode, data); continue; }
                fragOp = opcode; fragBuf = [data]; fragLen = len;
                continue;
            }

            return tutupPaksa(1002);
        }
    });

    const selesai = () => {
        if (ws.readyState === 3 && ws.sudahTutup) return;
        ws.sudahTutup = true;
        ws.readyState = 3;
        ws.emit('close');
    };
    socket.on('close', selesai);
    socket.on('end', selesai);
    socket.on('error', () => { try { socket.destroy(); } catch (e) { } selesai(); });

    return ws;
}

function ytKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

let ytHookJatah = null;

function ytPasangJatah(hook) {
    ytHookJatah = (hook && typeof hook.cek === 'function') ? hook : null;
}

const YT_JATAH_BEBAS = { bebas: true, sisa: Infinity, batas: Infinity, nama: '' };

function ytCekJatah(bot) {
    if (!ytHookJatah) return YT_JATAH_BEBAS;
    try {
        const j = ytHookJatah.cek(String(bot || ''));
        if (!j || j.bebas) return YT_JATAH_BEBAS;
        return {
            bebas: false,
            sisa: Math.max(0, Number(j.sisa) || 0),
            batas: Math.max(0, Number(j.batas) || 0),
            nama: String(j.nama || 'Free')
        };
    } catch (e) {
        console.error('[YTLIVE] hook cek jatah gagal:', e && e.message);
        return YT_JATAH_BEBAS;
    }
}

function ytPakaiJatah(bot) {
    if (!ytHookJatah || typeof ytHookJatah.pakai !== 'function') return;
    try { ytHookJatah.pakai(String(bot || '')); }
    catch (e) { console.error('[YTLIVE] hook pakai jatah gagal:', e && e.message); }
}

function ytKirimJatah(ws) {
    const j = ytCekJatah(ws.ytBot);
    ytKirim(ws, {
        t: 'yl_jatah',
        bebas: j.bebas,
        sisa: j.bebas ? -1 : j.sisa,
        batas: j.bebas ? -1 : j.batas,
        nama: j.nama
    });
}

async function ytAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 60000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte,
        headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    return Buffer.from(res.data);
}

const ytThumbCache = new Map();
const YT_THUMB_CACHE_MAKS = 400;

async function ytAmbilThumb(url) {
    if (!url) return null;
    if (ytThumbCache.has(url)) return ytThumbCache.get(url);
    try {
        const buf = await ytAmbilBytes(url, 1.5 * 1024 * 1024);
        const b64 = 'data:image/jpeg;base64,' + buf.toString('base64');
        if (ytThumbCache.size >= YT_THUMB_CACHE_MAKS) ytThumbCache.delete(ytThumbCache.keys().next().value);
        ytThumbCache.set(url, b64);
        return b64;
    } catch (e) {
        ytThumbCache.set(url, null);
        return null;
    }
}

async function ytTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return ytKirim(ws, { t: 'yl_err', m: 'Ketik kata kunci dulu.' });
    try {
        const hasil = await searchYoutube(query);
        const list = hasil.slice(0, YT_MAKS_HASIL);
        ws.ytHasil = list;
        ws.ytQuery = query;

        const thumbs = await Promise.all(list.map((v) => ytAmbilThumb(v.thumbnail)));

        ytKirim(ws, {
            t: 'yl_hasil',
            q: query,
            list: list.map((v, i) => ({
                i,
                title: v.title,
                channel: v.channel,
                duration: v.duration,
                views: v.views,
                datePassed: v.datePassed,
                thumb: thumbs[i] || null
            }))
        });
    } catch (e) {
        console.error('[YTLIVE] gagal cari:', e && e.message);
        ytKirim(ws, { t: 'yl_err', m: 'Pencarian gagal. Coba kata kunci lain.' });
    }
}

async function ytAmbilKeBerkas(video, tujuan) {
    const neoxrKey = await getNeoxrKey();
    if (!neoxrKey) {
        throw new Error('NEOXR_API_KEY belum diisi. Tambahkan key Neoxr milik sendiri pada settings.js atau environment variable.');
    }
    const neo = await youtubeNeoxr(video.url, { quality: '360p', apikey: neoxrKey });
    await ytUnduhUrlKeBerkas(neo.download_url, tujuan, YT_MAKS_UNDUH);
    return { title: neo.title || video.title, sumber: 'neoxr' };
}

function ytUnduhUrlKeBerkas(url, tujuan, maksByte) {
    return new Promise((selesai, gagal) => {
        axios.get(url, {
            responseType: 'stream',
            timeout: 60000,
            headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        }).then((res) => {
            let total = 0;
            let batal = false;
            const keluar = fs.createWriteStream(tujuan);
            res.data.on('data', (d) => {
                total += d.length;
                if (total > maksByte && !batal) {
                    batal = true;
                    try { res.data.destroy(); } catch (e) { }
                    keluar.destroy();
                    gagal(new Error('maxContentLength: sumber melebihi batas ukuran.'));
                }
            });
            res.data.on('error', (e) => { if (!batal) { batal = true; gagal(e); } });
            keluar.on('error', (e) => { if (!batal) { batal = true; gagal(e); } });
            keluar.on('finish', () => { if (!batal) selesai({ bytes: total }); });
            res.data.pipe(keluar);
        }).catch(gagal);
    });
}

const YT_DIR_TMP = path.join(process.cwd(), '.ytlive-tmp');

function ytBersihkanSisa() {
    try {
        if (!fs.existsSync(YT_DIR_TMP)) return;
        let n = 0;
        for (const nama of fs.readdirSync(YT_DIR_TMP)) {
            fs.rmSync(path.join(YT_DIR_TMP, nama), { recursive: true, force: true });
            n++;
        }
        if (n) console.log(`[YTLIVE] ${n} sisa berkas sementara dibersihkan.`);
    } catch (e) { }
}

const YT_BONGKAH_MENTAH = 90 * 1024;
const YT_ANTREAN_MAKS = 2 * 1024 * 1024;

function ytAlirkan(ws, idx, q, anak, batasByte) {
    return new Promise((selesai, gagal) => {
        let sisa = Buffer.alloc(0);
        let nomor = 0;
        let total = 0;
        let beres = false;
        let dijeda = false;
        let galat = '';

        const tutup = (err) => {
            if (beres) return;
            beres = true;
            try { anak.kill('SIGKILL'); } catch (e) { }
            err ? gagal(err) : selesai({ potongan: nomor, bytes: total });
        };

        const kirimPotongan = (buf) => {
            ytKirim(ws, { t: 'yl_media_bongkah', i: idx, c: nomor++, data: buf.toString('base64'), q });
        };

        anak.stdout.on('data', (d) => {
            if (beres) return;
            if (ws.readyState !== 1) return tutup(new Error('Kartu menutup sambungan.'));

            total += d.length;
            if (total > batasByte) return tutup(new Error('maxContentLength: aliran melebihi batas ukuran.'));

            sisa = sisa.length ? Buffer.concat([sisa, d]) : d;

            while (sisa.length >= YT_BONGKAH_MENTAH) {
                const ambil = Math.floor(YT_BONGKAH_MENTAH / 3) * 3;
                kirimPotongan(sisa.subarray(0, ambil));
                sisa = sisa.subarray(ambil);
            }

            if (ws.antreanTulis && !dijeda && ws.antreanTulis() > YT_ANTREAN_MAKS) {
                dijeda = true;
                anak.stdout.pause();
                const periksa = () => {
                    if (beres) return;
                    if (ws.readyState !== 1) return tutup(new Error('Kartu menutup sambungan.'));
                    if (ws.antreanTulis() <= YT_ANTREAN_MAKS / 2) {
                        dijeda = false;
                        anak.stdout.resume();
                    } else {
                        setTimeout(periksa, 30);
                    }
                };
                setTimeout(periksa, 30);
            }
        });

        anak.stderr.on('data', (d) => { galat += d.toString(); if (galat.length > 4000) galat = galat.slice(-4000); });
        anak.on('error', (e) => tutup(new Error(`ffmpeg tidak bisa dijalankan: ${e.message}`)));
        anak.on('close', (kode) => {
            if (beres) return;
            if (kode !== 0) {
                const baris = galat.trim().split('\n').filter(Boolean).pop() || `kode ${kode}`;
                return tutup(new Error(`ffmpeg gagal: ${baris}`));
            }
            if (sisa.length) kirimPotongan(sisa);
            if (!total) return tutup(new Error('ffmpeg tidak mengeluarkan data apa pun.'));
            tutup(null);
        });
    });
}

async function ytTanganiMedia(ws, i, q) {
    const idx = Number(i);
    const daftar = ws.ytHasil || [];
    const video = daftar[idx];
    if (!video) return ytKirim(ws, { t: 'yl_err', m: 'Video tidak ditemukan, coba cari ulang.' });

    if (ws.ytSibuk) {
        return ytKirim(ws, { t: 'yl_err', i: idx, q, m: 'Masih ada video yang sedang diunduh. Tunggu sampai selesai.' });
    }

    const kunciVideo = String(video.url || ('#' + idx));
    const sudahDibayar = !!(ws.ytDibayar && ws.ytDibayar.has(kunciVideo));

    const jatah = ytCekJatah(ws.ytBot);
    if (!jatah.bebas && !sudahDibayar && jatah.sisa <= 0) {
        return ytKirim(ws, { t: 'yl_limit', i: idx, q, batas: jatah.batas, nama: jatah.nama });
    }

    ws.ytSibuk = true;
    fs.mkdirSync(YT_DIR_TMP, { recursive: true });
    const dir = fs.mkdtempSync(path.join(YT_DIR_TMP, 'v-'));
    const berkas = path.join(dir, 'sumber.mp4');
    const bersihkan = () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } };

    ytKirim(ws, { t: 'yl_media_proses', i: idx, q });
    try {
        let detik = durasiKeDetik(video.duration);
        if (detik && detik > YT_MAKS_DETIK) {
            bersihkan();
            return ytKirim(ws, {
                t: 'yl_err',
                i: idx,
                m: `Video ${detikKeTeks(detik)} - batasnya ${Math.round(YT_MAKS_DETIK / 60)} menit. Coba video lain.`
            });
        }

        const sumber = await ytAmbilKeBerkas(video, berkas);
        const ukuran = fs.statSync(berkas).size;

        if (!jatah.bebas && !sudahDibayar) {
            ytPakaiJatah(ws.ytBot);
            if (!ws.ytDibayar) ws.ytDibayar = new Set();
            ws.ytDibayar.add(kunciVideo);
            ytKirimJatah(ws);
        }

        let opsi, mutu;
        if (ukuran <= YT_AMBANG_PADAT) {
            opsi = { salin: true };
            mutu = '360p';
        } else {
            if (!detik) {
                console.log(`[YTLIVE] durasi "${video.duration}" tidak terbaca, dibaca dari berkasnya.`);
                detik = await durasiDariBerkas(berkas);
            }
            if (!detik) throw new Error('Durasi video tidak terbaca dari berkasnya, tidak bisa hitung bitrate.');
            const anggaran = hitungAnggaran(detik, YT_MAKS_KIRIM);
            opsi = { salin: false, videoKbps: anggaran.videoKbps, tinggi: anggaran.tinggi };
            mutu = `${anggaran.tinggi}p`;
            console.log(`[YTLIVE] ${Math.round(ukuran / 1048576)} MB (${sumber.sumber}), dialirkan sambil dipadatkan ke ${anggaran.tinggi}p @ ${anggaran.videoKbps}kbps ...`);
        }

        ytKirim(ws, {
            t: 'yl_media_meta',
            i: idx,
            mime: 'video/mp4; codecs="avc1.42E01E,mp4a.40.2"',
            title: sumber.title || video.title,
            channel: video.channel,
            quality: mutu,
            alir: true,
            q
        });

        let lepasSlot = null;
        if (!opsi.salin) {
            const antrean = statusFfmpeg();
            if (antrean.jalan >= antrean.maks) {
                console.log(`[YTLIVE] menunggu slot encode (${antrean.jalan}/${antrean.maks} jalan, ${antrean.antre} mengantre) ...`);
            }
            lepasSlot = await ambilSlotFfmpeg();
        }

        try {
            const anak = alirkanFmp4(berkas, opsi);
            const hasil = await ytAlirkan(ws, idx, q, anak, YT_MAKS_KIRIM);
            ytKirim(ws, { t: 'yl_media_selesai', i: idx, total: hasil.potongan, q });
            console.log(`[YTLIVE] selesai: ${hasil.potongan} potongan, ${Math.round(hasil.bytes / 1048576)} MB`);
        } finally {
            if (lepasSlot) lepasSlot();
        }
    } catch (e) {
        console.error('[YTLIVE] gagal ambil video:', e && e.message);
        const kelewatBatas = /maxContentLength|maxBodyLength|terlalu panjang/i.test(String(e && e.message));
        ytKirim(ws, {
            t: 'yl_err',
            i: idx,
            m: kelewatBatas ? 'Video ini kepanjangan/kebesaran buat diputar di kartu. Coba video lain.' : 'Video gagal diambil. Coba video lain.'
        });
    } finally {
        ws.ytSibuk = false;
        bersihkan();
    }
}

const YT_UMUR_KUNCI = 30 * 60 * 1000;
const YT_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const ytKunci = new Map();

function ytBuatKunci(botNumber, opts) {
    ytBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = crypto.randomBytes(9).toString('base64url');
    ytKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + YT_UMUR_KUNCI,
        buang: Date.now() + (bebas ? YT_UMUR_KUNCI_BEBAS : YT_UMUR_KUNCI)
    });
    return kunci;
}

function ytBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of ytKunci) if ((v.buang || v.sampai) < now) ytKunci.delete(k);
}

function ytPakaiKunci(ws, kunci) {
    const v = ytKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        ytKirim(ws, { t: 'yl_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.ytBot = v.bot;
    ws.ytSampai = v.sampai;
    ytKirim(ws, { t: 'yl_kunci_ok', sampai: v.sampai });
    ytKirimJatah(ws);
}

function ytTangani(ws, d) {
    if (d.t === 'yl_kunci') return ytPakaiKunci(ws, d.kunci);
    if (d.t === 'yl_cari') return void ytTanganiCari(ws, d.q);
    if (d.t === 'yl_media') return void ytTanganiMedia(ws, d.i, d.q);
    if (d.t === 'yl_ping') return ytKirim(ws, { t: 'yl_pong', ts: d.ts });
}

let ytAktifFlag = false;
let ytStatus = 'belum';
let ytAntreSiap = [];
const ytSemuaSoket = new Set();

function ytTetapkanStatus(st) {
    if (ytStatus !== 'belum') return;
    ytStatus = st;
    ytAktifFlag = (st === 'aktif');
    const antre = ytAntreSiap;
    ytAntreSiap = [];
    for (const fn of antre) { try { fn(ytAktifFlag); } catch (e) { } }
}

function ytNyalakanServer() {
    const srv = http.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/ytlive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('YTLIVE ok');
        } else { res.writeHead(404); res.end(); }
    });

    srv.on('upgrade', (req, socket) => {
        const kunci = req.headers['sec-websocket-key'];
        if (!kunci || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket') {
            try { socket.destroy(); } catch (e) { }
            return;
        }
        const terima = crypto.createHash('sha1').update(kunci + WS_MAGIC).digest('base64');
        socket.write(
            'HTTP/1.1 101 Switching Protocols\r\n' +
            'Upgrade: websocket\r\n' +
            'Connection: Upgrade\r\n' +
            'Sec-WebSocket-Accept: ' + terima + '\r\n\r\n'
        );
        socket.setNoDelay(true);

        const ws = ytSoket(socket);
        ytSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string' || d.t.slice(0, 3) !== 'yl_') return;
            try { ytTangani(ws, d); }
            catch (e) {
                console.error('[YTLIVE] error:', e && e.message);
                ytKirim(ws, { t: 'yl_err', m: 'Ada yang salah di server. Coba lagi.' });
            }
        });

        ws.on('close', () => { ytSemuaSoket.delete(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [YTLIVE] port ' + YTLIVE_PORT + ' sudah dipakai — fitur ytlive mati, fitur lain tetap jalan.');
        } else {
            console.log('⚠️ [YTLIVE] server gagal:', e && e.message);
        }
        ytTetapkanStatus('gagal');
    });

    srv.listen(YTLIVE_PORT, () => {
        ytTetapkanStatus('aktif');
    });
    return srv;
}

function ytDetak() {
    const jantung = setInterval(() => {
        for (const ws of ytSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); ytSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of ytSemuaSoket) {
            if (ws.pesanPerDetik > 200) { ws.close(1008); ytSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const ws of ytSemuaSoket) {
            if (ws.ytSampai && ws.ytSampai < now) {
                ytKirim(ws, { t: 'yl_kunci_habis' });
                try { ws.close(); } catch (e) { }
                ytSemuaSoket.delete(ws);
            }
        }
        ytBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let ytSudahNyala = false;

function nyalakan() {
    if (ytSudahNyala) return;
    ytSudahNyala = true;
    ytNyalakanServer();
    ytDetak();
    ytBersihkanSisa();

    getNeoxrKey().then(key => {
        if (!key) console.error('[YTLIVE] NEOXR_API_KEY belum diisi - pencarian Ytlive dapat tampil, tetapi pengambilan video belum dapat berjalan.');
        else console.log('[YTLIVE] NEOXR_API_KEY berhasil dibaca dari konfigurasi.');
    }).catch(() => {});
}

function saatSiap(fn) {
    if (ytStatus !== 'belum') return fn(ytAktifFlag);
    ytAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci: ytBuatKunci,
    pasangJatah: ytPasangJatah,
    saatSiap,
    aktif: () => ytAktifFlag,
    PORT: YTLIVE_PORT
};
