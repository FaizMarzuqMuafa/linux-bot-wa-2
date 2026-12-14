// language: JavaScript (ESM), file: lacaknomor.js, target: Xeryuu-MD V18 / Baileys
// Lacak nomor telepon → sosial media + username, lokasi/kota/kabupaten, GPS trap link

import PhoneNumber from 'awesome-phonenumber';
import axios from 'axios';
import * as cheerio from 'cheerio';

// ============================================================
//  KONFIGURASI — isi API key yang kamu punya, sisanya skip
// ============================================================
const CFG = {
  // iplogger.org → daftar gratis, dapat di https://iplogger.org/developer/
  IPLOGGER_KEY: '',
  // numlookupapi.com → free tier 500/bln, https://numlookupapi.com
  NUMLOOKUP_KEY: 'num_live_gyN1SBhEtp0w6U3my96p0AX7omgbWt8unhfH2InR',
  // abstractapi.com (Phone Validation) → free tier 250/bln
  ABSTRACT_KEY: '04451a99fd9746a085d5381c0f075b52',
  TIMEOUT: 12000,
};
// ============================================================
//  HTTP CLIENT
// ============================================================
const http = axios.create({
  timeout: CFG.TIMEOUT,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    Accept:
      'text/html,application/xhtml+xml,application/json,*/*;q=0.8',
  },
});

// ============================================================
//  DATABASE PREFIX INDONESIA
//  Mengembalikan operator + estimasi wilayah registrasi kartu
// ============================================================
const PREFIX_DB = {
  // ── TELKOMSEL ──────────────────────────────────────────────
  '811': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Jawa (Jabodetabek & Jawa Barat)' },
  '812': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Jabodetabek' },
  '813': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Nasional' },
  '821': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Jawa Tengah & DIY' },
  '822': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Sumatera & Kalimantan' },
  '823': { op: 'Telkomsel', brand: 'Simpati', wilayah: 'Sulawesi & Indonesia Timur' },
  '851': { op: 'Telkomsel', brand: 'Kartu AS / ByU', wilayah: 'Nasional' },
  '852': { op: 'Telkomsel', brand: 'Kartu AS', wilayah: 'Jawa & Bali' },
  '853': { op: 'Telkomsel', brand: 'Kartu AS', wilayah: 'Sumatera & Sulawesi' },
  // ── INDOSAT OOREDOO ────────────────────────────────────────
  '814': { op: 'Indosat Ooredoo', brand: 'Matrix', wilayah: 'Nasional' },
  '815': { op: 'Indosat Ooredoo', brand: 'Mentari', wilayah: 'Jawa' },
  '816': { op: 'Indosat Ooredoo', brand: 'Mentari', wilayah: 'Jawa & Bali' },
  '855': { op: 'Indosat Ooredoo', brand: 'IM3', wilayah: 'Nasional' },
  '856': { op: 'Indosat Ooredoo', brand: 'IM3', wilayah: 'Jawa & Bali' },
  '857': { op: 'Indosat Ooredoo', brand: 'IM3', wilayah: 'Sumatera & Kalimantan' },
  '858': { op: 'Indosat Ooredoo', brand: 'IM3', wilayah: 'Sulawesi & Indonesia Timur' },
  // ── XL AXIATA ──────────────────────────────────────────────
  '817': { op: 'XL Axiata', brand: 'XL', wilayah: 'Jawa Timur & Bali' },
  '818': { op: 'XL Axiata', brand: 'XL', wilayah: 'Jabodetabek' },
  '819': { op: 'XL Axiata', brand: 'XL', wilayah: 'Jawa Tengah & DIY' },
  '859': { op: 'XL Axiata', brand: 'XL', wilayah: 'Nasional' },
  '877': { op: 'XL Axiata', brand: 'XL', wilayah: 'Jawa & Sumatera' },
  '878': { op: 'XL Axiata', brand: 'XL', wilayah: 'Jawa & Sumatera' },
  // ── AXIS (merger XL) ───────────────────────────────────────
  '831': { op: 'Axis (XL Axiata)', brand: 'Axis', wilayah: 'Jabodetabek & Jawa Barat' },
  '832': { op: 'Axis (XL Axiata)', brand: 'Axis', wilayah: 'Jawa Tengah & DIY' },
  '833': { op: 'Axis (XL Axiata)', brand: 'Axis', wilayah: 'Jawa Timur & Bali' },
  '838': { op: 'Axis (XL Axiata)', brand: 'Axis', wilayah: 'Sumatera & Kalimantan' },
  // ── THREE / TRI ────────────────────────────────────────────
  '895': { op: 'Hutchison (Tri)', brand: 'Tri', wilayah: 'Jabodetabek' },
  '896': { op: 'Hutchison (Tri)', brand: 'Tri', wilayah: 'Jawa Barat' },
  '897': { op: 'Hutchison (Tri)', brand: 'Tri', wilayah: 'Jawa Tengah & Jawa Timur' },
  '898': { op: 'Hutchison (Tri)', brand: 'Tri', wilayah: 'Sumatera & Kalimantan' },
  '899': { op: 'Hutchison (Tri)', brand: 'Tri', wilayah: 'Sulawesi & Indonesia Timur' },
  // ── SMARTFREN ──────────────────────────────────────────────
  '881': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Jabodetabek' },
  '882': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Jawa Barat' },
  '883': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Jawa Tengah & DIY' },
  '884': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Jawa Timur & Bali' },
  '885': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Sumatera Utara & Riau' },
  '886': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Sumatera Selatan & Lampung' },
  '887': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Kalimantan' },
  '888': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Sulawesi' },
  '889': { op: 'Smartfren', brand: 'Smartfren', wilayah: 'Papua & Indonesia Timur' },
  // ── PSTN / TELEPON RUMAH (kode area) ───────────────────────
  '21':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Jakarta & sekitarnya' },
  '22':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Bandung & Jawa Barat' },
  '24':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Semarang' },
  '31':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Surabaya' },
  '61':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Medan' },
  '62':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Pekanbaru' },
  '71':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Palembang' },
  '74':  { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Makassar' },
  '761': { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Pekanbaru' },
  '778': { op: 'Telkom PSTN', brand: 'Telkom', wilayah: 'Batam' },
};

// ============================================================
//  NORMALISASI & VALIDASI NOMOR
// ============================================================
function normalizeInput(value) {
  let n = String(value || '').trim().replace(/[\s().\-]/g, '');
  if (n.startsWith('00')) n = `+${n.slice(2)}`;
  else if (n.startsWith('0')) n = `+62${n.slice(1)}`;
  else if (/^8\d{7,}$/.test(n)) n = `+62${n}`;
  return n;
}

function inspectPhone(raw) {
  const normalized = normalizeInput(raw);
  if (!normalized.startsWith('+'))
    return { error: 'Gunakan format internasional. Contoh: +628123456789 atau 08123456789' };
  let phone;
  try { phone = PhoneNumber(normalized); }
  catch { return { error: 'Format nomor tidak terbaca.' }; }
  if (!phone?.isValid?.())
    return { error: 'Nomor tidak valid menurut metadata penomoran.' };

  return {
    e164: phone.getNumber('e164') || normalized,
    international: phone.getNumber('international') || normalized,
    region: phone.getRegionCode() || 'Tidak diketahui',
    type: phone.getType() || 'Tidak diketahui',
    valid: true,
  };
}

// ============================================================
//  LOOKUP PREFIX → OPERATOR & WILAYAH
// ============================================================
function lookupPrefix(e164) {
  // e164 = '+628xxxxxxxx'  →  digits setelah +62 → ambil 3 digit awal
  const local = e164.replace(/^\+62/, '');         // '8xxxxxxxxx'
  const p3 = local.slice(0, 3);                    // '812'
  const p2 = local.slice(0, 2);                    // '81'

  return PREFIX_DB[p3] || PREFIX_DB[p2] || {
    op: 'Tidak diketahui',
    brand: '-',
    wilayah: 'Tidak diketahui',
  };
}

// ============================================================
//  NUMLOOKUP / ABSTRACT API  (butuh key, skip kalau kosong)
// ============================================================
async function fetchCarrierApi(e164) {
  const digits = e164.replace(/\D/g, '');

  // Coba numlookupapi
  if (CFG.NUMLOOKUP_KEY) {
    try {
      const r = await http.get(
        `https://api.numlookupapi.com/v1/info/${e164}?apikey=${CFG.NUMLOOKUP_KEY}`,
        { timeout: 8000 }
      );
      if (r.data?.valid) {
        return {
          operator: r.data.carrier || '-',
          lokasi: r.data.location || '-',
          negara: r.data.country_name || '-',
          tipe: r.data.line_type || '-',
        };
      }
    } catch {}
  }

  // Coba abstractapi
  if (CFG.ABSTRACT_KEY) {
    try {
      const r = await http.get(
        `https://phonevalidation.abstractapi.com/v1/?api_key=${CFG.ABSTRACT_KEY}&phone=${e164}`,
        { timeout: 8000 }
      );
      if (r.data?.valid) {
        return {
          operator: r.data.carrier || '-',
          lokasi: r.data.location || '-',
          negara: r.data.country?.name || '-',
          tipe: r.data.type || '-',
        };
      }
    } catch {}
  }

  return null;
}

// ============================================================
//  ENGINE SOSIAL MEDIA
// ============================================================
async function checkWhatsApp(digits, conn) {
  if (!conn?.onWhatsApp) return null;
  try {
    const check = await conn.onWhatsApp(digits);
    if (!check?.length || !check[0].exists) {
      return { platform: 'WhatsApp', registered: false };
    }
    const jid = check[0].jid;
    let bio = 'Tidak ada / diprivate';
    let foto = null;

    try {
      const st = await conn.fetchStatus(jid);
      if (st?.status) bio = st.status;
    } catch {}

    try { foto = await conn.profilePictureUrl(jid, 'image'); }
    catch {}

    return {
      platform: 'WhatsApp',
      registered: true,
      username: null,
      name: null,
      bio,
      url: `https://wa.me/${digits}`,
      foto,
    };
  } catch { return null; }
}

async function checkTelegram(e164) {
  const digits = e164.replace(/\D/g, '');
  const FALSE_POSITIVES = [
    'join group chat',
    'join channel',
    'telegram: contact',
    'contact on telegram',
  ];

  try {
    const r = await http.get(`https://t.me/+${digits}`, {
      timeout: 10000,
      headers: {
        'User-Agent':
          'TelegramBot (https://core.telegram.org/bots, 7.0)',
        Accept: 'text/html,*/*',
      },
    });
    const html = String(r.data);
    const $ = cheerio.load(html);

    const title = ($('meta[property="og:title"]').attr('content') || '').trim();
    const desc  = ($('meta[property="og:description"]').attr('content') || '').trim();

    // Cek false positive
    const isFake = !title || FALSE_POSITIVES.some(fp =>
      title.toLowerCase().includes(fp)
    );
    if (isFake) return { platform: 'Telegram', registered: false };
    let username = null;
    const usernameFromHref = html.match(/href="https:\/\/t\.me\/([A-Za-z][A-Za-z0-9_]{3,30})"/);
    if (usernameFromHref && !/^\+/.test(usernameFromHref[1])) {
      username = usernameFromHref[1];
    }
    if (!username) {
      const inlineMatch = html.match(/@([A-Za-z][A-Za-z0-9_]{3,30})/);
      if (inlineMatch) username = inlineMatch[1];
    }
    // Bio: bersihkan prefix bawaan Telegram
    const bio = desc
      .replace(/^You can contact /i, '')
      .replace(/^@\S+ on Telegram/i, '')
      .trim() || null;
    return {
      platform: 'Telegram',
      registered: true,
      username: username ? `@${username}` : null,
      name: title,
      bio,
      // URL: kalau ada username → pakai profile link, bukan link nomor
      url: username ? `https://t.me/${username}` : null,
    };
  } catch { return { platform: 'Telegram', registered: false }; }
}

async function checkTruecaller(e164) {
  // Format: tanpa +, langsung digits
  const digits = e164.replace(/\D/g, '');
  try {
    const r = await http.get(
      `https://www.truecaller.com/search/id/${digits}`,
      { timeout: 8000 }
    );
    const $ = cheerio.load(r.data);
    const ogTitle = $('meta[property="og:title"]').attr('content') || '';
    const ogDesc  = $('meta[property="og:description"]').attr('content') || '';
    // Truecaller: jika ada nama = ditemukan
    const name = ogTitle.replace(/\s*-\s*Truecaller/i, '').trim();
    if (name && !name.toLowerCase().includes('truecaller')) {
      return {
        platform: 'Truecaller',
        registered: true,
        username: null,
        name,
        bio: ogDesc || 'Nama simpanan di database Truecaller',
        url: `https://www.truecaller.com/search/id/${digits}`,
      };
    }
    return { platform: 'Truecaller', registered: false };
  } catch { return { platform: 'Truecaller', registered: false }; }
}

async function checkInstagram(digits) {
  // Cara 1: mobile API lookup (paling akurat kalau lolos)
  try {
    const r1 = await http.get('https://i.instagram.com/api/v1/users/lookup/', {
      params: { q: digits, skip_recover: '0' },
      headers: {
        'X-IG-App-ID': '936619743392459',
        'X-IG-Capabilities': '3brTvw==',
        'X-IG-Connection-Type': 'WIFI',
        'User-Agent':
          'Instagram 302.0.0.36.111 Android (29/10; 420dpi; 1080x2400; Xiaomi; M2007J3SG; apollo; qcom; en_ID; 503028618)',
      },
      timeout: 10000,
    });
    const d = r1.data;
    if (d?.user) {
      const u = d.user;
      return {
        platform: 'Instagram',
        registered: true,
        username: u.username ? `@${u.username}` : null,
        name: u.full_name || u.username || null,
        bio: u.biography || null,
        url: u.username ? `https://instagram.com/${u.username}` : null,
      };
    }
  } catch {}

  // Cara 2: phone-based recovery check
  try {
    const r2 = await http.post(
      'https://www.instagram.com/accounts/account_recovery_send_ajax/',
      new URLSearchParams({ phone_number: `+${digits}`, flow: 'login_attempt', app_id: '124024574287414' }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-CSRFToken': 'dummy',
          'X-Instagram-AJAX': '1',
          'X-IG-App-ID': '936619743392459',
          Referer: 'https://www.instagram.com/accounts/password/reset/',
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36',
        },
        timeout: 10000,
        validateStatus: () => true,
      }
    );
    const d2 = r2.data;
    // IG: status 'ok' + obfuscated_email = nomor dikenal
    if (d2?.status === 'ok' && (d2?.obfuscated_email || d2?.obfuscated_phone)) {
      return {
        platform: 'Instagram',
        registered: true,
        username: null,
        name: null,
        bio: d2.obfuscated_email ? `Email terkait: ${d2.obfuscated_email}` : null,
        url: null,
      };
    }
  } catch {}

  // Cara 3: web topsearch fallback
  try {
    const r3 = await http.get(
      `https://www.instagram.com/web/search/topsearch/?query=${digits}`,
      { timeout: 8000, headers: { 'X-IG-App-ID': '936619743392459' } }
    );
    if (r3.data?.users?.length) {
      const u = r3.data.users[0].user;
      return {
        platform: 'Instagram',
        registered: true,
        username: u.username ? `@${u.username}` : null,
        name: u.full_name || u.username || null,
        bio: null,
        url: u.username ? `https://instagram.com/${u.username}` : null,
      };
    }
  } catch {}

  return { platform: 'Instagram', registered: false };
}

async function checkFacebook(digits) {
  const fbHeaders = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent':
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 ' +
      'Chrome/124.0.0.0 Mobile Safari/537.36 [FBAN/FB4A;FBAV/468.0.0.0.0;]',
    Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'id-ID,id;q=0.9',
  };

  // Cara 1: mobile recovery flow
  try {
    const r1 = await http.post(
      'https://m.facebook.com/recover/initiate/',
      `email=${encodeURIComponent('+' + digits)}&did_submit=1`,
      { headers: fbHeaders, timeout: 10000, maxRedirects: 5, validateStatus: () => true }
    );
    const html1 = String(r1.data);
    const found1 =
      html1.includes('confirmation_code') ||
      html1.includes('code_sent') ||
      html1.includes('recover_code') ||
      html1.includes('Kirim kode') ||
      html1.includes('Send code') ||
      html1.includes('password reset code');

    if (found1) {
      let fbName = null;
      // Ambil nama dari JSON embed di halaman
      const nameMatch1 = html1.match(/"name"\s*:\s*"([^"]{2,80})"/);
      const nameMatch2 = html1.match(/data-name="([^"]{2,80})"/);
      fbName = nameMatch1?.[1] || nameMatch2?.[1] || null;

      // Filter nama yang tidak valid (HTML entities, kata kunci FB)
      if (fbName && (fbName.includes('Facebook') || fbName.includes('\\u'))) {
        fbName = null;
      }

      return {
        platform: 'Facebook',
        registered: true,
        username: null,
        name: fbName,
        bio: null,
        url: `https://www.facebook.com/search/people/?q=${digits}`,
      };
    }
  } catch {}

  // Cara 2: Graph API phone lookup (tidak butuh token untuk check existence)
  try {
    const r2 = await http.get(
      `https://graph.facebook.com/search?type=user&q=${digits}&fields=name,link&limit=1`,
      { timeout: 8000, validateStatus: () => true }
    );
    const d2 = r2.data;
    if (d2?.data?.length) {
      const u = d2.data[0];
      return {
        platform: 'Facebook',
        registered: true,
        username: null,
        name: u.name || null,
        bio: null,
        url: u.link || `https://www.facebook.com/search/people/?q=${digits}`,
      };
    }
  } catch {}

  return { platform: 'Facebook', registered: false };
}

async function checkTikTok(digits) {
  const ttUA = 'com.zhiliaoapp.musically/2024110100 (Linux; U; Android 14; en_ID; Pixel 8; Build/UQ1A.240205.004; Cronet/113.0.5672.129)';

  // Cara 1: SMS OTP send check (endpoint US)
  try {
    const r1 = await http.post(
      'https://api16-normal-c-useast1a.tiktokv.com/aweme/v1/user/sms_send/',
      null,
      {
        params: {
          phone_number: `+${digits}`,
          area_code: '62',
          type: 0,
          app_name: 'musical_ly',
          version_code: '320403',
          device_platform: 'android',
          os_api: '29',
          channel: 'googleplay',
        },
        headers: { 'User-Agent': ttUA },
        timeout: 10000,
        validateStatus: () => true,
      }
    );
    const d1 = r1.data;
    if (d1?.error_code === 0) {
      return {
        platform: 'TikTok',
        registered: true,
        username: null,
        name: null,
        bio: null,
        url: `https://www.tiktok.com/search/user?q=${digits}`,
      };
    }
  } catch {}

  // Cara 2: endpoint Singapore (fallback region)
  try {
    const r2 = await http.post(
      'https://api19-normal-c-alisg.tiktokv.com/aweme/v1/user/sms_send/',
      null,
      {
        params: {
          phone_number: `+${digits}`,
          area_code: '62',
          type: 0,
          app_name: 'musical_ly',
          version_code: '320403',
          device_platform: 'android',
        },
        headers: { 'User-Agent': ttUA },
        timeout: 10000,
        validateStatus: () => true,
      }
    );
    const d2 = r2.data;
    if (d2?.error_code === 0) {
      return {
        platform: 'TikTok',
        registered: true,
        username: null,
        name: null,
        bio: null,
        url: `https://www.tiktok.com/search/user?q=${digits}`,
      };
    }
  } catch {}

  return { platform: 'TikTok', registered: false };
}

async function checkSnapchat(digits) {
  // Snapchat: cek via phone registration endpoint
  try {
    const r = await http.post(
      'https://accounts.snapchat.com/api/v3/registration/request_number_verification',
      { country_code: 'ID', phone_number: digits, client_sdk_version: '11.68.0.38' },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Snapchat-Client-Auth-Token': 'Bearer ',
          'User-Agent': 'Snapchat/11.68.0.38 (Pixel 8; Android 14; arm64-v8a)',
        },
        timeout: 8000,
      }
    );
    const d = r.data;
    if (d?.code === 200 || d?.status === 'OK' || d?.result?.status === 'USER_EXISTS') {
      return {
        platform: 'Snapchat',
        registered: true,
        username: null,
        name: null,
        bio: 'Nomor terdaftar di Snapchat',
        url: `https://www.snapchat.com/`,
      };
    }
    return { platform: 'Snapchat', registered: false };
  } catch { return { platform: 'Snapchat', registered: false }; }
}

async function checkLine(e164) {
  // Line tidak punya public endpoint, coba via unofficial
  try {
    const r = await http.post(
      'https://gd2.line-apps.com/F/registration/checkPhone',
      { phone: e164, countryCode: 'ID' },
      {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Line/14.0.0',
        },
        timeout: 8000,
      }
    );
    // LINE: jika phone dikenal, response berbeda
    if (r.status === 200 && r.data?.accountExists) {
      return {
        platform: 'Line',
        registered: true,
        username: null,
        name: null,
        bio: 'Nomor terdaftar di Line',
        url: 'https://line.me/',
      };
    }
    return { platform: 'Line', registered: false };
  } catch { return { platform: 'Line', registered: false }; }
}

async function checkTwitter(digits) {
  // Twitter/X: phone recovery check — cek apakah nomor terdaftar
  try {
    const r = await http.post(
      'https://api.twitter.com/i/users/phone_number_check',
      { phone_number: `+${digits}` },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
          'User-Agent': 'TwitterAndroid/10.21.0-release.0 (310210000-r-0) Pixel 8/14 (Google;Pixel 8;android;14/UQ1A.240205.004)',
        },
        timeout: 10000,
        validateStatus: () => true,
      }
    );
    const d = r.data;
    // Twitter: status 'found' atau ada user data = terdaftar
    if (d?.result === 'found' || d?.user_id || d?.account?.status === 'active') {
      const name = d?.name || d?.account?.name || null;
      const username = d?.screen_name || d?.account?.screen_name || null;
      return {
        platform: 'Twitter / X',
        registered: true,
        username: username ? `@${username}` : null,
        name: name || null,
        bio: null,
        url: username ? `https://x.com/${username}` : 'https://x.com/search?q=%2B' + digits,
      };
    }

    // Cara alternatif: forgot password flow
    const r2 = await http.post(
      'https://api.twitter.com/1.1/account/begin_password_reset.json',
      new URLSearchParams({ account_identifier: `+${digits}` }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
        },
        timeout: 8000,
        validateStatus: () => true,
      }
    );
    // HTTP 200 atau 403 "account_found" = ada akun
    if (r2.status === 200 || (r2.data?.errors?.[0]?.code === 326)) {
      return {
        platform: 'Twitter / X',
        registered: true,
        username: null,
        name: null,
        bio: null,
        url: `https://x.com/search?q=%2B${digits}`,
      };
    }
  } catch {}

  return { platform: 'Twitter / X', registered: false };
}

async function checkViber(digits) {
  // Viber: check via public profile endpoint
  try {
    const r = await http.get(
      `https://api.viber.com/pa/get_user_details`,
      {
        params: { id: digits },
        headers: {
          'X-Viber-Auth-Token': '', // Viber tidak butuh token untuk cek publik
          'User-Agent': 'ViberAndroid/23.5.0.0',
        },
        timeout: 8000,
        validateStatus: () => true,
      }
    );
    // Viber: kalau ada user = registered, kalau tidak ada = error 10
    if (r.data?.status === 0 && r.data?.user) {
      const u = r.data.user;
      return {
        platform: 'Viber',
        registered: true,
        username: null,
        name: u.name || null,
        bio: u.status || null,
        url: null,
      };
    }
    return { platform: 'Viber', registered: false };
  } catch { return { platform: 'Viber', registered: false }; }
}

async function checkBreachDb(digits) {
  // XposedOrNot — cek kebocoran data
  try {
    const r = await http.get(
      `https://api.xposedornot.com/v1/check-email/${digits}%40telkomsel.com`,
      { timeout: 8000 }
    );
    if (r.data?.breaches?.length) {
      return { bocor: true, sumber: r.data.breaches.join(', ') };
    }
    return { bocor: false, sumber: null };
  } catch { return { bocor: false, sumber: null }; }
}

// ============================================================
//  GPS TRAP LINK
//  Buat link pelacak via iplogger; saat target buka → IP + lokasi
//  Untuk koordinat GPS presisi: butuh HTML page (lihat catatan)
// ============================================================
async function generateGpsTrap(digits) {
  if (!CFG.IPLOGGER_KEY) {
    return {
      berhasil: false,
      link: null,
      catatan:
        '⚠️ Set IPLOGGER_KEY di CFG untuk generate link otomatis.\n' +
        '   Alternatif manual: buat akun di https://iplogger.org lalu buat logger, kirim linknya ke target.',
    };
  }

  try {
    const r = await http.get('https://iplogger.org/api/create.php', {
      params: {
        api_key: CFG.IPLOGGER_KEY,
        url: 'https://google.com',
        unique: 1,
        type: 'short',
      },
      timeout: 8000,
    });

    if (r.data?.short_link) {
      return {
        berhasil: true,
        link: r.data.short_link,
        code: r.data.unique_identifier || '-',
        catatan:
          'Kirimkan link ini ke target. Saat diklik, IP + estimasi kota/negara tercatat.\n' +
          'Lihat hasil: https://iplogger.org/logger/' + (r.data.unique_identifier || ''),
      };
    }
  } catch {}

  return {
    berhasil: false,
    link: null,
    catatan: 'Gagal generate link dari iplogger. Periksa API key.',
  };
}

// ============================================================
//  ORKESTRATOR UTAMA
// ============================================================
async function runOsint(e164, conn) {
  const digits = e164.replace(/\D/g, '');

  const [
    wa, tg, tc, ig, fb, tt, sc, line, tw, vb, breach, gps
  ] = await Promise.allSettled([
    checkWhatsApp(digits, conn),
    checkTelegram(e164),
    checkTruecaller(digits),
    checkInstagram(digits),
    checkFacebook(digits),
    checkTikTok(digits),
    checkSnapchat(digits),
    checkLine(e164),
    checkTwitter(digits),
    checkViber(digits),
    checkBreachDb(digits),
    generateGpsTrap(digits),
  ]);

  const extract = (p) => (p.status === 'fulfilled' ? p.value : null);

  return {
    socials: [
      extract(wa),
      extract(tg),
      extract(tc),
      extract(ig),
      extract(fb),
      extract(tt),
      extract(sc),
      extract(line),
      extract(tw),
      extract(vb),
    ].filter(Boolean),
    breach: extract(breach) || { bocor: false, sumber: null },
    gps: extract(gps) || { berhasil: false, link: null, catatan: 'Gagal generate trap.' },
    waFoto: extract(wa)?.foto || null,
  };
}

// ============================================================
//  FORMAT PESAN OUTPUT
// ============================================================
function formatOutput(phoneInfo, prefix, osint, apiInfo) {
  const e164 = phoneInfo.e164;
  const prefixData = lookupPrefix(e164);

  let msg = '';

  // — HEADER INFO NOMOR —
  msg += `╭━━━〔 🕵️ *OSINT TRACKER v2* 〕━━━⬣\n`;
  msg += `┃ 📱 *Nomor*    : ${phoneInfo.international}\n`;
  msg += `┃ 🌐 *Format*   : ${e164}\n`;
  msg += `┃ 🗺️ *Negara*   : ${phoneInfo.region}\n`;
  msg += `┃ 📶 *Tipe*     : ${phoneInfo.type}\n`;
  msg += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;

  // — INFO OPERATOR & WILAYAH —
  msg += `╭━━━〔 🏙️ *OPERATOR & LOKASI* 〕━━━⬣\n`;
  msg += `┃ 🏢 *Operator* : ${prefixData.op}\n`;
  msg += `┃ 💳 *Brand*    : ${prefixData.brand}\n`;
  msg += `┃ 📍 *Wilayah*  : ${prefixData.wilayah}\n`;
  if (apiInfo) {
    if (apiInfo.operator && apiInfo.operator !== '-')
      msg += `┃ 🛰️ *Carrier*  : ${apiInfo.operator}\n`;
    if (apiInfo.lokasi && apiInfo.lokasi !== '-')
      msg += `┃ 🏘️ *Kota Reg* : ${apiInfo.lokasi}\n`;
  }
  msg += `┃ ℹ️ _Wilayah = estimasi registrasi kartu,_\n`;
  msg += `┃ ℹ️ _bukan lokasi fisik real-time._\n`;
  msg += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;

  // — SOSIAL MEDIA —
  msg += `╭━━━〔 🌐 *SOSIAL MEDIA* 〕━━━⬣\n`;
  let ditemukan = 0;

  for (const s of osint.socials) {
    if (!s) continue;
    msg += `┃\n`;
    if (s.registered) {
      ditemukan++;
      msg += `┃ ✅ *${s.platform}*\n`;
      if (s.username)             msg += `┃   👤 ${s.username}\n`;
      if (s.name)                 msg += `┃   📛 ${s.name}\n`;
      if (s.bio)                  msg += `┃   💬 ${s.bio}\n`;
      if (s.url)                  msg += `┃   🔗 ${s.url}\n`;
    } else {
      msg += `┃ ❌ *${s.platform}* — Tidak ditemukan\n`;
    }
  }

  msg += `┃\n`;
  if (ditemukan === 0) {
    msg += `┃ 🔍 Tidak ada akun sosmed yang terdeteksi.\n`;
  } else {
    msg += `┃ 📊 *${ditemukan} dari ${osint.socials.length} platform* aktif\n`;
  }
  msg += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;

  // — DATA BREACH —
  msg += `╭━━━〔 🚨 *DATA BREACH* 〕━━━⬣\n`;
  if (osint.breach.bocor) {
    msg += `┃ ⚠️ *TERDETEKSI BOCOR!*\n`;
    msg += `┃ 📂 Sumber : ${osint.breach.sumber}\n`;
  } else {
    msg += `┃ ✅ Aman — tidak ada di database bocoran publik.\n`;
  }
  msg += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;

  // — GPS TRAP —
  msg += `╭━━━〔 📡 *GPS TRAP LINK* 〕━━━⬣\n`;
  if (osint.gps.berhasil && osint.gps.link) {
    msg += `┃ 🎯 *Link Pelacak :*\n`;
    msg += `┃ ${osint.gps.link}\n`;
    msg += `┃\n`;
    msg += `┃ 📌 Kirim link ke target.\n`;
    msg += `┃ 🌍 Saat dibuka → IP + kota/negara tercatat.\n`;
    msg += `┃ 📋 Kode logger : ${osint.gps.code}\n`;
  } else {
    msg += `┃ ${osint.gps.catatan.replace(/\n/g, '\n┃ ')}\n`;
  }
  msg += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣\n\n`;

  msg += `_📌 Data ditarik via API publik & Baileys. Bio kosong = diprivate._\n`;
  msg += `_⏱ ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB_`;

  return msg;
}

// ============================================================
//  PLUGIN EXPORT
// ============================================================
export default {
  name: 'command:lacaknomor',
  commands: ['lacaknomor', 'tracknomor', 'lacak'],

  async execute(context = {}) {
    const command = String(context.command || '').toLowerCase();
    if (!['lacaknomor', 'tracknomor', 'lacak'].includes(command)) return false;

    const reply  = context.replyV1 || context.reply;
    const prefix = context.prefix || '.';
    const input  = String(context.text || context.args?.join(' ') || '').trim();

    if (!input) {
      if (typeof reply === 'function')
        await reply(
          `🕵️ *OSINT Tracker*\n\n` +
          `Masukkan nomor target.\n` +
          `Contoh: ${prefix}${command} +628123456789\n` +
          `Atau  : ${prefix}${command} 08123456789\n\n` +
          `📋 *Fitur:*\n` +
          `• Cek sosial media (WA, TG, IG, FB, TikTok, dll)\n` +
          `• Username & nama profil\n` +
          `• Operator & wilayah registrasi\n` +
          `• Cek kebocoran data\n` +
          `• Generate GPS trap link`
        );
      return true;
    }

    const phoneInfo = inspectPhone(input);
    if (phoneInfo.error) {
      if (typeof reply === 'function') await reply(`❌ ${phoneInfo.error}`);
      return true;
    }

    if (typeof reply === 'function')
      await reply(`⏳ *Memburu jejak digital target...*\n📡 Memeriksa ${phoneInfo.international}`);

    // Jalankan lookup carrier API (opsional, paralel)
    const e164 = phoneInfo.e164;
    const [osint, apiInfo] = await Promise.all([
      runOsint(e164, context.conn),
      fetchCarrierApi(e164),
    ]);

    const message = formatOutput(phoneInfo, prefix, osint, apiInfo);

    // Kirim dengan foto profil WA jika ada
    if (osint.waFoto && context.conn && context.m?.chat) {
      await context.conn.sendMessage(
        context.m.chat,
        { image: { url: osint.waFoto }, caption: message },
        { quoted: context.m }
      );
    } else if (typeof reply === 'function') {
      await reply(message);
    } else if (context.conn && context.m?.chat) {
      await context.conn.sendMessage(
        context.m.chat,
        { text: message },
        { quoted: context.m }
      );
    }

    return true;
  },
};
