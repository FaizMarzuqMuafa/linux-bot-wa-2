/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const http = require('http');
const pinHttp = http;
const crypto = require('crypto');
const pinCrypto = crypto;
const { EventEmitter: pinEventsEmitter } = require('events');
const pinEvents = { EventEmitter: pinEventsEmitter };
const axios = require('axios');
const { searchPinterest } = require('./pinterest.js');

const PINLIVE_PORT = parseInt(process.env.PINLIVE_PORT || '3941', 10);
const PIN_MAKS_PESAN = 400 * 1024;
const PIN_BONGKAH = 120 * 1024;
const PIN_MAKS_GAMBAR = 8 * 1024 * 1024;
const PIN_MAKS_VIDEO = 20 * 1024 * 1024;
const PIN_MAKS_HASIL = 20;
const PIN_BATAS_TOTAL_SESI = 200;

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function pinBingkai(opcode, payload) {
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

function pinSoket(socket) {
    const ws = new pinEvents.EventEmitter();
    ws.readyState = 1;
    ws.alive = true;

    let sisa = Buffer.alloc(0);
    let fragOp = 0;
    let fragBuf = [];
    let fragLen = 0;

    const tulis = (buf) => { try { if (!socket.destroyed) socket.write(buf); } catch (e) { } };

    ws.send = (teks) => {
        if (ws.readyState !== 1) return;
        tulis(pinBingkai(1, Buffer.from(String(teks), 'utf8')));
    };
    ws.ping = () => { if (ws.readyState === 1) tulis(pinBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(pinBingkai(8, p));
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

            if (len > PIN_MAKS_PESAN) return tutupPaksa(1009);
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
            if (opcode === 9) { tulis(pinBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > PIN_MAKS_PESAN) return tutupPaksa(1009);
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

function pinKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

async function pinAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte,
        headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    return Buffer.from(res.data);
}

const pinThumbCache = new Map();
const PIN_THUMB_CACHE_MAKS = 400;

async function pinAmbilThumb(url) {
    if (!url) return null;
    if (pinThumbCache.has(url)) return pinThumbCache.get(url);
    try {
        const buf = await pinAmbilBytes(url, 1.5 * 1024 * 1024);
        const b64 = 'data:image/jpeg;base64,' + buf.toString('base64');
        if (pinThumbCache.size >= PIN_THUMB_CACHE_MAKS) pinThumbCache.delete(pinThumbCache.keys().next().value);
        pinThumbCache.set(url, b64);
        return b64;
    } catch (e) {
        pinThumbCache.set(url, null);
        return null;
    }
}

function pinSaranTag(query) {
    const q = String(query || '').trim();
    if (!q) return [];
    const dasar = q.split(/\s+/)[0];
    return [`${q} aesthetic`, `${q} wallpaper`, `${q} hd`, `${dasar} art`].slice(0, 4);
}

async function pinTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return pinKirim(ws, { t: 'pl_err', m: 'Ketik kata kunci dulu.' });
    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL });
        if (!hasil.result.length) {
            return pinKirim(ws, { t: 'pl_kosong', q: query });
        }

        ws.pinHasil = hasil.result;
        ws.pinQuery = query;
        ws.pinBookmark = hasil.bookmark || null;
        ws.pinIdSet = new Set(hasil.result.map((p) => p.id).filter(Boolean));

        const thumbs = await Promise.all(hasil.result.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil',
            q: query,
            tags: pinSaranTag(query),
            habis: !ws.pinBookmark,
            list: hasil.result.map((p, i) => ({
                i,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[i] || null,
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] gagal cari:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Pencarian gagal. Coba kata kunci lain.' });
    }
}

async function pinTanganiLanjut(ws, q) {
    const query = String(q || '').trim();
    if (!query || query !== ws.pinQuery) return;

    if (!ws.pinBookmark || (ws.pinHasil || []).length >= PIN_BATAS_TOTAL_SESI) {
        return pinKirim(ws, { t: 'pl_habis', q: query });
    }

    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL, bookmark: ws.pinBookmark });
        if (query !== ws.pinQuery) return;

        ws.pinBookmark = hasil.bookmark || null;

        const baru = hasil.result.filter((p) => p.id && !ws.pinIdSet.has(p.id));
        if (!baru.length) {
            return pinKirim(ws, { t: 'pl_habis', q: query });
        }

        const offsetMulai = ws.pinHasil.length;
        baru.forEach((p) => ws.pinIdSet.add(p.id));
        ws.pinHasil = ws.pinHasil.concat(baru);

        const thumbs = await Promise.all(baru.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil_tambahan',
            q: query,
            habis: !ws.pinBookmark,
            list: baru.map((p, k) => ({
                i: offsetMulai + k,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[k] || null,
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] gagal muat lanjutan:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Gagal memuat foto berikutnya. Coba gulir lagi.' });
    }
}

async function pinTanganiMedia(ws, i, kind, karenaGagal, q) {
    const idx = Number(i);
    const daftar = ws.pinHasil || [];
    const pin = daftar[idx];
    if (!pin) return pinKirim(ws, { t: 'pl_err', m: 'Pin tidak ditemukan, coba cari ulang.' });

    const mauVideo = kind === 'video' && !!pin.video;
    const fallbackDariVideo = !!karenaGagal || (kind === 'video' && !pin.video);

    if (!mauVideo && !pin.image) {
        return pinKirim(ws, { t: 'pl_err', m: 'Pin ini tidak punya media yang bisa ditampilkan.' });
    }

    const sumber = mauVideo ? pin.video : pin.image;
    const kindAkhir = mauVideo ? 'video' : 'image';
    const mime = mauVideo ? 'video/mp4' : 'image/jpeg';
    const batas = mauVideo ? PIN_MAKS_VIDEO : PIN_MAKS_GAMBAR;

    pinKirim(ws, { t: 'pl_media_proses', i: idx, kind: kindAkhir, q });
    try {
        const buf = await pinAmbilBytes(sumber, batas);
        const b64 = buf.toString('base64');
        const totalBongkah = Math.ceil(b64.length / PIN_BONGKAH) || 1;

        pinKirim(ws, {
            t: 'pl_media_meta',
            i: idx,
            kind: kindAkhir,
            mime,
            title: pin.title,
            pinner: pin.pinner,
            link: pin.link,
            media: sumber,
            fallback: fallbackDariVideo,
            totalBongkah,
            q
        });

        for (let c = 0; c < totalBongkah; c++) {
            if (ws.readyState !== 1) return;
            pinKirim(ws, { t: 'pl_media_bongkah', i: idx, kind: kindAkhir, c, data: b64.slice(c * PIN_BONGKAH, (c + 1) * PIN_BONGKAH), q });
        }
        pinKirim(ws, { t: 'pl_media_selesai', i: idx, kind: kindAkhir, q });
    } catch (e) {
        console.error('[PINLIVE] gagal ambil media penuh (' + kindAkhir + '):', e && e.message);
        if (mauVideo && pin.image) {
            return pinTanganiMedia(ws, i, 'image', true, q);
        }
        pinKirim(ws, { t: 'pl_err', m: (mauVideo ? 'Video' : 'Gambar') + ' gagal diambil. Coba pin lain.' });
    }
}

const PIN_UMUR_KUNCI = 30 * 60 * 1000;
const PIN_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const pinKunci = new Map();

function pinBuatKunci(botNumber, opts) {
    pinBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = pinCrypto.randomBytes(9).toString('base64url');
    pinKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + PIN_UMUR_KUNCI,
        buang: Date.now() + (bebas ? PIN_UMUR_KUNCI_BEBAS : PIN_UMUR_KUNCI)
    });
    return kunci;
}

function pinBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of pinKunci) if ((v.buang || v.sampai) < now) pinKunci.delete(k);
}

function pinPakaiKunci(ws, kunci) {
    const v = pinKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        pinKirim(ws, { t: 'pl_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.pinBot = v.bot;
    ws.pinSampai = v.sampai;
    pinKirim(ws, { t: 'pl_kunci_ok', sampai: v.sampai });
}

function pinTangani(ws, d) {
    if (d.t === 'pl_kunci') return pinPakaiKunci(ws, d.kunci);
    if (d.t === 'pl_cari') return void pinTanganiCari(ws, d.q);
    if (d.t === 'pl_lanjut') return void pinTanganiLanjut(ws, d.q);
    if (d.t === 'pl_media') return void pinTanganiMedia(ws, d.i, d.kind === 'video' ? 'video' : 'image', false, d.q);
    if (d.t === 'pl_ping') return pinKirim(ws, { t: 'pl_pong', ts: d.ts });
}

let pinAktifFlag = false;
let pinStatus = 'belum';
let pinAntreSiap = [];
const pinSemuaSoket = new Set();

function pinTetapkanStatus(st) {
    if (pinStatus !== 'belum') return;
    pinStatus = st;
    pinAktifFlag = (st === 'aktif');
    const antre = pinAntreSiap;
    pinAntreSiap = [];
    for (const fn of antre) { try { fn(pinAktifFlag); } catch (e) { } }
}

function pinNyalakanServer() {
    const srv = pinHttp.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/pinlive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('PINLIVE ok');
        } else { res.writeHead(404); res.end(); }
    });

    srv.on('upgrade', (req, socket) => {
        const kunci = req.headers['sec-websocket-key'];
        if (!kunci || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket') {
            try { socket.destroy(); } catch (e) { }
            return;
        }
        const terima = pinCrypto.createHash('sha1').update(kunci + WS_MAGIC).digest('base64');
        socket.write(
            'HTTP/1.1 101 Switching Protocols\r\n' +
            'Upgrade: websocket\r\n' +
            'Connection: Upgrade\r\n' +
            'Sec-WebSocket-Accept: ' + terima + '\r\n\r\n'
        );
        socket.setNoDelay(true);

        const ws = pinSoket(socket);
        pinSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string' || d.t.slice(0, 3) !== 'pl_') return;
            try { pinTangani(ws, d); }
            catch (e) {
                console.error('[PINLIVE] error:', e && e.message);
                pinKirim(ws, { t: 'pl_err', m: 'Ada yang salah di server. Coba lagi.' });
            }
        });

        ws.on('close', () => { pinSemuaSoket.delete(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [PINLIVE] port ' + PINLIVE_PORT + ' sudah dipakai — fitur pin live mati, fitur lain tetap jalan.');
        } else {
            console.log('⚠️ [PINLIVE] server gagal:', e && e.message);
        }
        pinTetapkanStatus('gagal');
    });

    srv.listen(PINLIVE_PORT, () => {
        pinTetapkanStatus('aktif');
    });
    return srv;
}

function pinDetak() {
    const jantung = setInterval(() => {
        for (const ws of pinSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); pinSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of pinSemuaSoket) {
            if (ws.pesanPerDetik > 200) { ws.close(1008); pinSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const ws of pinSemuaSoket) {
            if (ws.pinSampai && ws.pinSampai < now) {
                pinKirim(ws, { t: 'pl_kunci_habis' });
                try { ws.close(); } catch (e) { }
                pinSemuaSoket.delete(ws);
            }
        }
        pinBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let pinSudahNyala = false;

function nyalakan() {
    if (pinSudahNyala) return;
    pinSudahNyala = true;
    pinNyalakanServer();
    pinDetak();
}

function saatSiap(fn) {
    if (pinStatus !== 'belum') return fn(pinAktifFlag);
    pinAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci: pinBuatKunci,
    saatSiap,
    aktif: () => pinAktifFlag,
    PORT: PINLIVE_PORT
};
