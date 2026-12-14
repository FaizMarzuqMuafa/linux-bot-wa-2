/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const http = require('http');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const axios = require('axios');
const { searchTrack, downloadTrack } = require('./spotify.js');

const MUSIK_PORT = parseInt(process.env.MUSIK_PORT || '3940', 10);
const MUSIK_MAKS_PESAN = 400 * 1024;
const MUSIK_BONGKAH = 120 * 1024;
const MUSIK_MAKS_ANGGOTA = 10;
const MUSIK_JEDA_KOSONG = 300000;
const MUSIK_MAKS_AUDIO = 15 * 1024 * 1024;

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function musikBingkai(opcode, payload) {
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

function musikSoket(socket) {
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
        tulis(musikBingkai(1, Buffer.from(String(teks), 'utf8')));
    };
    ws.ping = () => { if (ws.readyState === 1) tulis(musikBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(musikBingkai(8, p));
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

            if (len > MUSIK_MAKS_PESAN) return tutupPaksa(1009);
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
            if (opcode === 9) { tulis(musikBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > MUSIK_MAKS_PESAN) return tutupPaksa(1009);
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

function musikKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

async function musikAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte
    });
    return Buffer.from(res.data);
}

const musikSampul = new Map();
const MUSIK_SAMPUL_MAKS = 300;

async function musikAmbilSampul(url) {
    if (!url) return null;
    if (musikSampul.has(url)) return musikSampul.get(url);
    try {
        const { data, headers } = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
        const jenis = (headers && headers['content-type']) || 'image/jpeg';
        const b64 = 'data:' + jenis + ';base64,' + Buffer.from(data).toString('base64');
        if (musikSampul.size >= MUSIK_SAMPUL_MAKS) musikSampul.delete(musikSampul.keys().next().value);
        musikSampul.set(url, b64);
        return b64;
    } catch (e) {
        musikSampul.set(url, null);
        return null;
    }
}

let musikHookJatah = null;

function musikPasangJatah(hook) {
    musikHookJatah = (hook && typeof hook.cek === 'function') ? hook : null;
}

const MUSIK_JATAH_BEBAS = { bebas: true, sisa: Infinity, batas: Infinity, nama: '' };

function musikCekJatah(bot) {
    if (!musikHookJatah) return MUSIK_JATAH_BEBAS;
    try {
        const j = musikHookJatah.cek(String(bot || ''));
        if (!j || j.bebas) return MUSIK_JATAH_BEBAS;
        return {
            bebas: false,
            sisa: Math.max(0, Number(j.sisa) || 0),
            batas: Math.max(0, Number(j.batas) || 0),
            nama: String(j.nama || 'Free')
        };
    } catch (e) {
        console.error('[SPOTIFYLIVE] hook cek jatah gagal:', e && e.message);
        return MUSIK_JATAH_BEBAS;
    }
}

function musikPakaiJatah(bot) {
    if (!musikHookJatah || typeof musikHookJatah.pakai !== 'function') return;
    try { musikHookJatah.pakai(String(bot || '')); }
    catch (e) { console.error('[SPOTIFYLIVE] hook pakai jatah gagal:', e && e.message); }
}

function musikKirimJatah(ws) {
    const j = musikCekJatah(ws.musikBot);
    musikKirim(ws, {
        t: 'm_jatah',
        bebas: j.bebas,
        sisa: j.bebas ? -1 : j.sisa,
        batas: j.bebas ? -1 : j.batas,
        nama: j.nama
    });
}

function musikPengikut(ws) {
    const r = ws.musikKode ? musikRuangan.get(ws.musikKode) : null;
    return !!(r && r.host !== ws);
}

function musikSiarkanKeRuangan(ws, pesan, hanyaHost = true) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (hanyaHost && r.host !== ws) return;
    r.sentuh = Date.now();
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, pesan);
    }
}

async function musikTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return musikKirim(ws, { t: 'm_err', m: 'Ketik judul lagu dulu.' });
    try {
        const hasil = await searchTrack(query, 8);
        const sampul = await Promise.all(hasil.map((tr) => musikAmbilSampul(tr.album && tr.album.imageSmall)));
        const pesan = {
            t: 'm_hasil',
            q: query,
            list: hasil.map((tr, i) => ({
                title: tr.name,
                artist: (tr.artists || []).join(', '),
                album: tr.album && tr.album.name,
                cover: sampul[i] || null,
                duration: tr.duration_ms,
                url: tr.url
            }))
        };
        musikKirim(ws, pesan);
        musikSiarkanKeRuangan(ws, pesan);
    } catch (e) {
        console.error('[SPOTIFYLIVE] gagal cari:', e && e.message);
        musikKirim(ws, { t: 'm_err', m: 'Pencarian gagal. Coba kata kunci lain.' });
    }
}

async function musikTanganiPutar(ws, url) {
    if (!url || !/^https?:\/\/open\.spotify\.com\//.test(url)) {
        return musikKirim(ws, { t: 'm_err', m: 'Lagu tidak valid.' });
    }

    const gratis = musikPengikut(ws);

    if (!gratis && ws.musikSibuk) {
        return musikKirim(ws, { t: 'm_err', m: 'Masih menyiapkan lagu sebelumnya. Tunggu sebentar.' });
    }

    const sudahDibayar = !!(ws.musikDibayar && ws.musikDibayar.has(url));

    const jatah = musikCekJatah(ws.musikBot);
    if (!jatah.bebas && !gratis && !sudahDibayar && jatah.sisa <= 0) {
        return musikKirim(ws, { t: 'm_limit', batas: jatah.batas, nama: jatah.nama });
    }

    if (!gratis) ws.musikSibuk = true;
    musikKirim(ws, { t: 'm_proses', m: 'Menyiapkan lagu...' });
    try {
        const info = await downloadTrack(url, 'mp3');
        if (!info || !info.download) throw new Error('Tidak ada tautan audio dari server convert.');

        if (!jatah.bebas && !gratis && !sudahDibayar) {
            musikPakaiJatah(ws.musikBot);
            if (!ws.musikDibayar) ws.musikDibayar = new Set();
            ws.musikDibayar.add(url);
            musikKirimJatah(ws);
        }

        let cover = '';
        try {
            if (info.cover) {
                const bc = await musikAmbilBytes(info.cover, 3 * 1024 * 1024);
                cover = 'data:image/jpeg;base64,' + bc.toString('base64');
            }
        } catch (e) { }

        const audioBuf = await musikAmbilBytes(info.download, MUSIK_MAKS_AUDIO);
        const b64 = audioBuf.toString('base64');
        const totalBongkah = Math.ceil(b64.length / MUSIK_BONGKAH) || 1;

        musikKirim(ws, {
            t: 'm_meta',
            title: info.title, artist: info.artist, album: info.album,
            cover, duration: info.duration, totalBongkah
        });

        for (let i = 0; i < totalBongkah; i++) {
            if (ws.readyState !== 1) return;
            musikKirim(ws, { t: 'm_bongkah', i, data: b64.slice(i * MUSIK_BONGKAH, (i + 1) * MUSIK_BONGKAH) });
        }
        musikKirim(ws, { t: 'm_selesai' });
    } catch (e) {
        console.error('[SPOTIFYLIVE] gagal putar:', e && e.message);
        musikKirim(ws, { t: 'm_err', m: 'Lagu gagal diambil/dikonversi. Coba lagu lain.' });
    } finally {
        ws.musikSibuk = false;
    }
}

const MUSIK_UMUR_KUNCI = 30 * 60 * 1000;
const MUSIK_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const musikKunci = new Map();

function buatKunci(botNumber, opts) {
    musikBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = crypto.randomBytes(9).toString('base64url');
    musikKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + MUSIK_UMUR_KUNCI,
        buang: Date.now() + (bebas ? MUSIK_UMUR_KUNCI_BEBAS : MUSIK_UMUR_KUNCI)
    });
    return kunci;
}

function musikBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of musikKunci) if ((v.buang || v.sampai) < now) musikKunci.delete(k);
}

function musikPakaiKunci(ws, kunci) {
    const v = musikKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        musikKirim(ws, { t: 'm_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.musikBot = v.bot;
    ws.musikSampai = v.sampai;
    musikKirim(ws, { t: 'm_kunci_ok', sampai: v.sampai });
    musikKirimJatah(ws);
}

const MUSIK_KODE_ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const musikRuangan = new Map();

function musikKodeBaru() {
    let kode;
    do {
        const bytes = crypto.randomBytes(4);
        kode = '';
        for (let i = 0; i < 4; i++) kode += MUSIK_KODE_ALFABET[bytes[i] % MUSIK_KODE_ALFABET.length];
    } while (musikRuangan.has(kode));
    return kode;
}

function musikSiarkanAnggota(r) {
    const daftar = Array.from(r.anggota.values()).map((a) => ({ id: a.id, nama: a.nama }));
    const hostId = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).id) || null;
    const hostNama = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || null;
    for (const ws of r.anggota.keys()) musikKirim(ws, { t: 'm_anggota', anggota: daftar, host: hostNama, hostId });
}

function musikIdBaru() {
    return Math.random().toString(36).slice(2, 8);
}

function musikCariAnggota(r, id) {
    for (const [ws, a] of r.anggota) if (a.id === id) return ws;
    return null;
}

function musikPosisiSekarang(r) {
    if (!r.state) return 0;
    if (!r.state.jalan) return r.state.posisi || 0;
    return (r.state.posisi || 0) + (Date.now() - (r.state.waktu || Date.now())) / 1000;
}

function musikTutupRuangan(kode) {
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.timerKosong) clearTimeout(r.timerKosong);
    musikRuangan.delete(kode);
}

function musikJadwalTutupJikaKosong(kode) {
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.timerKosong) clearTimeout(r.timerKosong);
    r.timerKosong = setTimeout(() => {
        const masih = musikRuangan.get(kode);
        if (masih && masih.anggota.size === 0) musikTutupRuangan(kode);
    }, MUSIK_JEDA_KOSONG);
}

function musikTanganiBuat(ws, nama, opsi) {
    if (ws.musikKode) musikKeluarRuangan(ws);
    const kode = musikKodeBaru();
    const o = opsi || {};
    const r = {
        anggota: new Map(), host: ws, state: null, tendang: new Set(),
        publik: !!o.publik,
        judul: String(o.judul || '').slice(0, 30),
        maks: Math.min(MUSIK_MAKS_ANGGOTA, Math.max(2, parseInt(o.maks, 10) || MUSIK_MAKS_ANGGOTA)),
        sentuh: Date.now(), timerKosong: null
    };
    ws.musikId = musikIdBaru();
    r.anggota.set(ws, { nama: String(nama || 'Pemain').slice(0, 20), id: ws.musikId });
    musikRuangan.set(kode, r);
    ws.musikKode = kode;
    musikKirim(ws, { t: 'm_ruang', kode, host: true, saya: ws.musikId });
    musikSiarkanAnggota(r);
}

function musikKirimDaftar(ws) {
    const daftar = [];
    for (const [kode, r] of musikRuangan) {
        if (!r.publik || r.anggota.size === 0) continue;
        const host = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || 'Host';
        daftar.push({
            kode,
            judul: r.judul || (host + ' - dengerin bareng'),
            host,
            jumlah: r.anggota.size,
            maks: r.maks || MUSIK_MAKS_ANGGOTA,
            lagu: (r.state && r.state.track && r.state.track.title) || null,
            artis: (r.state && r.state.track && r.state.track.artist) || null
        });
    }
    daftar.sort((a, b) => b.jumlah - a.jumlah);
    musikKirim(ws, { t: 'm_daftar', list: daftar.slice(0, 30) });
}

function musikTanganiGabung(ws, kode, nama) {
    const k = String(kode || '').toUpperCase().trim();
    const r = musikRuangan.get(k);
    if (!r) return musikKirim(ws, { t: 'm_err', m: 'Kode ruangan tidak ditemukan.' });
    if (r.anggota.size >= (r.maks || MUSIK_MAKS_ANGGOTA)) return musikKirim(ws, { t: 'm_err', m: 'Ruangan penuh.' });
    if (ws.musikKode) musikKeluarRuangan(ws);

    const namaBersih = String(nama || 'Pemain').slice(0, 20);
    if (r.tendang && r.tendang.has(namaBersih.toLowerCase())) {
        return musikKirim(ws, { t: 'm_err', m: 'Kamu sudah dikeluarkan dari ruangan ini.' });
    }

    ws.musikId = musikIdBaru();
    r.anggota.set(ws, { nama: namaBersih, id: ws.musikId });
    ws.musikKode = k;
    r.sentuh = Date.now();
    if (r.timerKosong) { clearTimeout(r.timerKosong); r.timerKosong = null; }
    musikKirim(ws, { t: 'm_ruang', kode: k, host: r.host === ws, saya: ws.musikId });
    musikSiarkanAnggota(r);

    if (r.state && r.state.track) {
        musikKirim(ws, {
            t: 'm_kontrol',
            dari: (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || 'Host',
            aksi: 'ganti',
            posisi: musikPosisiSekarang(r),
            jalan: !!r.state.jalan,
            track: r.state.track
        });
    }
}

function musikKeluarRuangan(ws) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    ws.musikKode = null;
    if (!r) return;
    r.anggota.delete(ws);
    r.sentuh = Date.now();
    if (r.anggota.size === 0) { musikJadwalTutupJikaKosong(kode); return; }

    if (r.host === ws) {
        r.host = r.anggota.keys().next().value;
        r.state = null;
        musikKirim(r.host, { t: 'm_peran', host: true });
    }
    musikSiarkanAnggota(r);
}

function musikSiarkanKontrol(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.host !== ws) {
        musikKirim(ws, { t: 'm_err', m: 'Cuma host ruangan yang bisa mengatur lagu.' });
        return;
    }
    r.sentuh = Date.now();

    if (d.aksi === 'ganti') {
        r.state = { track: d.track || null, url: (d.track && d.track.url) || '', posisi: 0, jalan: true, waktu: Date.now() };
    } else if (r.state) {
        r.state.posisi = Number(d.posisi) || 0;
        r.state.waktu = Date.now();
        if (d.aksi === 'play') r.state.jalan = true;
        else if (d.aksi === 'pause') r.state.jalan = false;
    }

    const anggotaKu = r.anggota.get(ws) || {};
    const nama = anggotaKu.nama || 'Pemain';
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, {
            t: 'm_kontrol', dari: nama, aksi: d.aksi, posisi: d.posisi,
            jalan: r.state ? r.state.jalan : true,
            track: d.track
        });
    }
}

function musikSiarkanDenyut(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r || r.host !== ws) return;
    r.sentuh = Date.now();

    if (r.state) {
        r.state.posisi = Number(d.posisi) || 0;
        r.state.jalan = !!d.jalan;
        r.state.waktu = Date.now();
    }
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, { t: 'm_denyut', url: d.url, posisi: d.posisi, jalan: !!d.jalan });
    }
}

function musikSiarkanChat(ws, teks) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    const anggotaKu = r.anggota.get(ws) || {};
    const nama = anggotaKu.nama || 'Pemain';
    const idPesan = musikIdBaru();
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, { t: 'm_chat', id: idPesan, dari: anggotaKu.id, nama, m: String(teks || '').slice(0, 120) });
    }
    musikKirim(ws, { t: 'm_chat_id', id: idPesan });
}

function musikHapusChat(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    const aku = r.anggota.get(ws);
    if (!aku) return;

    const bolehSemua = r.host === ws;
    if (!bolehSemua && d.dari && d.dari !== aku.id) {
        return musikKirim(ws, { t: 'm_err', m: 'Cuma penulisnya atau host yang bisa menghapus pesan itu.' });
    }
    for (const lain of r.anggota.keys()) {
        musikKirim(lain, { t: 'm_chat_hapus', id: String(d.id || '') });
    }
}

function musikTendang(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.host !== ws) return musikKirim(ws, { t: 'm_err', m: 'Cuma host yang bisa mengeluarkan anggota.' });

    const sasaran = musikCariAnggota(r, String(d.id || ''));
    if (!sasaran || sasaran === ws) return;

    const data = r.anggota.get(sasaran) || {};
    if (data.nama) r.tendang.add(String(data.nama).toLowerCase());

    musikKirim(sasaran, { t: 'm_ditendang' });
    sasaran.musikKode = null;
    r.anggota.delete(sasaran);
    r.sentuh = Date.now();
    musikSiarkanAnggota(r);
    for (const lain of r.anggota.keys()) {
        musikKirim(lain, { t: 'm_chat', id: musikIdBaru(), dari: null, nama: '', m: (data.nama || 'Seseorang') + ' dikeluarkan host.' });
    }
}

function musikTangani(ws, d) {
    if (d.t === 'm_cari') return void musikTanganiCari(ws, d.q);
    if (d.t === 'm_kunci') return musikPakaiKunci(ws, d.kunci);
    if (d.t === 'm_putar') return void musikTanganiPutar(ws, d.url);
    if (d.t === 'm_buat') return musikTanganiBuat(ws, d.nama, { publik: d.publik, judul: d.judul, maks: d.maks });
    if (d.t === 'm_daftar') return musikKirimDaftar(ws);
    if (d.t === 'm_gabung') return musikTanganiGabung(ws, d.kode, d.nama);
    if (d.t === 'm_keluar') { musikKeluarRuangan(ws); return; }
    if (d.t === 'm_kontrol') return musikSiarkanKontrol(ws, d);
    if (d.t === 'm_denyut') return musikSiarkanDenyut(ws, d);
    if (d.t === 'm_ping') return musikKirim(ws, { t: 'm_pong', ts: d.ts });
    if (d.t === 'm_ketik') return musikSiarkanKeRuangan(ws, { t: 'm_ketik', q: String(d.q || '').slice(0, 60) });
    if (d.t === 'm_chat') return musikSiarkanChat(ws, d.m);
    if (d.t === 'm_chat_hapus') return musikHapusChat(ws, d);
    if (d.t === 'm_tendang') return musikTendang(ws, d);
}

let musikAktif = false;
let musikStatus = 'belum';
let musikAntreSiap = [];
const musikSemuaSoket = new Set();

function musikTetapkanStatus(st) {
    if (musikStatus !== 'belum') return;
    musikStatus = st;
    musikAktif = (st === 'aktif');
    const antre = musikAntreSiap;
    musikAntreSiap = [];
    for (const fn of antre) { try { fn(musikAktif); } catch (e) { } }
}

function musikNyalakanServer() {
    const srv = http.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/musiklive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('SPOTIFYLIVE ' + musikRuangan.size);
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

        const ws = musikSoket(socket);
        musikSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string') return;
            if (d.t.slice(0, 2) !== 'm_') return;
            try { musikTangani(ws, d); }
            catch (e) {
                console.error('[SPOTIFYLIVE] error:', e && e.message);
                musikKirim(ws, { t: 'm_err', m: 'Ada yang salah di server. Coba lagi.' });
            }
        });

        ws.on('close', () => { musikSemuaSoket.delete(ws); musikKeluarRuangan(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [SPOTIFYLIVE] port ' + MUSIK_PORT + ' sudah dipakai — fitur musik live mati, fitur lain tetap jalan.');
        } else {
            console.log('⚠️ [SPOTIFYLIVE] server gagal:', e && e.message);
        }
        musikTetapkanStatus('gagal');
    });

    srv.listen(MUSIK_PORT, () => {
        musikTetapkanStatus('aktif');
    });
    return srv;
}

function musikDetak() {
    const jantung = setInterval(() => {
        for (const ws of musikSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); musikSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of musikSemuaSoket) {
            if (ws.pesanPerDetik > 400) { ws.close(1008); musikSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const [kode, r] of musikRuangan) {
            if (r.anggota.size === 0 && now - r.sentuh > MUSIK_JEDA_KOSONG) musikTutupRuangan(kode);
        }
        for (const ws of musikSemuaSoket) {
            if (ws.musikSampai && ws.musikSampai < now) {
                musikKirim(ws, { t: 'm_kunci_habis' });
                try { ws.close(); } catch (e) { }
                musikSemuaSoket.delete(ws);
            }
        }
        musikBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let musikSudahNyala = false;

function nyalakan() {
    if (musikSudahNyala) return;
    musikSudahNyala = true;
    musikNyalakanServer();
    musikDetak();
}

function saatSiap(fn) {
    if (musikStatus !== 'belum') return fn(musikAktif);
    musikAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci,
    pasangJatah: musikPasangJatah,
    saatSiap,
    aktif: () => musikAktif,
    PORT: MUSIK_PORT,
    ruangan: musikRuangan
};
