const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = items => items[Math.floor(Math.random() * items.length)];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const waitReply = async (ctx, message) => {
  const send = ctx.replyV1 || ctx.reply || ctx.__legacyEnv?.replyV1 || ctx.__legacyEnv?.reply;
  if (typeof send !== 'function') throw new Error('Fungsi reply tidak tersedia');
  return send(message);
};

const getPlayer = jid => globalThis.db?.users?.[jid];
const getRpgState = jid => globalThis.db?.erpg?.[jid];
const save = async ctx => {
  const fn = ctx.saveGlobalDb || ctx.__legacyEnv?.saveDB;
  if (typeof fn === 'function') await fn(globalThis.db);
};

// ==========================================
// FITUR 1: WIKWIK DUEL (Yang dicari wikwik.js)
// ==========================================
export async function runWikwikDuel(ctx) {
  const m = ctx.m || {};
  const jid = m.sender;
  const state = getRpgState(jid);
  const player = getPlayer(jid);
  const cmd = ctx.command || 'wikwik';
  
  // Ambil nama lawan dari args atau text
  const args = Array.isArray(ctx.args) ? ctx.args : [];
  const q = String(ctx.text || args.join(' ') || '').trim();
  const rivalName = args[0] || q;

  // 1. Cek Setting & State RPG
  if (globalThis.setting?.rpgsetStats) return waitReply(ctx, 'Fitur rpg dimatikan oleh owner');
  if (!state?.rpg) return waitReply(ctx, '*Join RPG Terlebih Dahulu*\n\nketik _.joinrpg_');
  if (!player) return waitReply(ctx, 'Data pemain belum tersedia.');
  
  // 2. Cek Stamina (Sesuai kode legacy: <= 15)
  if (Number(state.stamina || 0) <= 15) {
    return waitReply(ctx, `Kamu tidak bisa ewe anak orang, stamina kamu ${Number(state.stamina || 0)}%\n\nPulihkan stamina menggunakan potion,\nContoh : .heal`);
  }

  // 3. Cek Target
  if (!rivalName) return waitReply(ctx, `Contoh: ${cmd} sock`);

  // 4. Logika Pertarungan
  const totalRounds = 8;
  let ronde = 1;
  let nyawaPetarung1 = 200;
  let nyawaPetarung2 = 200;
  
  const playerName = player.nama || m.pushName || 'Kamu';
  let result = `🫶 Wikwik antara ${playerName} dan ${rivalName} dimulai!\n\n`;

  while (ronde <= totalRounds && nyawaPetarung1 > 0 && nyawaPetarung2 > 0) {
    const pukulan = [
      'ajul gedang', 'gaya marmot', 'gaya roket', 'gaya kucing', 'gaya katak'
    ];

    const pilihanPetarung1 = pukulan[Math.floor(Math.random() * pukulan.length)];
    const pilihanPetarung2 = pukulan[Math.floor(Math.random() * pukulan.length)];

    const damagePetarung1 = Math.floor(Math.random() * 50) + 1;
    const damagePetarung2 = Math.floor(Math.random() * 50) + 1;

    result += `💦 Ronde ${ronde}\n`;
    result += `${playerName} stamina: ${nyawaPetarung1}\n`;
    result += `${rivalName} stamina: ${nyawaPetarung2}\n`;
    result += `${playerName}: ${pilihanPetarung1}\n`;
    result += `${rivalName}: ${pilihanPetarung2}\n\n`;

    if (pilihanPetarung1 === pilihanPetarung2) {
      result += `⚔️ Wikwik sedang berlangsung melakukan gaya yang sama! blom ada yang keluar sama sekali.\n\n--------------------------------------------------\n`;
    } else {
      result += `💦 ${playerName} melakukan ${pilihanPetarung1} dan ${rivalName} melakukan ${pilihanPetarung2}!\n`;
      
      // Logika damage legacy
      nyawaPetarung1 -= pilihanPetarung2 === 'jab' ? damagePetarung1 : damagePetarung1 + 10;
      nyawaPetarung2 -= pilihanPetarung1 === 'jab' ? damagePetarung2 : damagePetarung2 + 10;
      
      result += `💔 ${playerName} menerima jilmek ${nyawaPetarung1 >= 0 ? damagePetarung1 : 0}!\n`;
      result += `💔 ${rivalName} menerima spong ${nyawaPetarung2 >= 0 ? damagePetarung2 : 0}!\n\n--------------------------------------------------\n`;
    }

    ronde++;
  }

  // 5. Hasil Akhir
  result += `\n⏱️ Wikwik akhirnya berakhir!\n`;
  result += `${playerName} stamina akhir: ${nyawaPetarung1}\n`;
  result += `${rivalName} stamina akhir: ${nyawaPetarung2}\n`;

  if (nyawaPetarung1 > nyawaPetarung2) {
    result += `👙 ${playerName} memenangkan pertandingan dengan keluar cairan yang lebih banyak!\n`;
  } else if (nyawaPetarung2 > nyawaPetarung1) {
    result += `🩲 ${rivalName} memenangkan pertandingan dengan keluar cairan yang lebih banyak!\n`;
  } else {
    result += `👙💦 Pertandingan berakhir imbang! Kedua yang wikwik memiliki stamina yang sama.\n`;
  }

  // 6. Potong Stamina & Simpan
  state.stamina = Number(state.stamina || 0) - 50;
  await save(ctx);

  // 7. Kirim Hasil (Pakai Mention jika bisa)
  if (ctx.conn && m.chat) {
    const mentions = [jid];
    if (m.mentionedJid && m.mentionedJid.length > 0) mentions.push(m.mentionedJid[0]);
    else if (m.quoted && m.quoted.sender) mentions.push(m.quoted.sender);

    await ctx.conn.sendMessage(m.chat, { text: result, mentions }, { quoted: m });
  } else {
    await waitReply(ctx, result);
  }

  return true;
}
// ==========================================
// FITUR 2: RESCUE MISSION (Yang dicari ewepaksa.js)
// ==========================================
export async function pelerr(ctx) {
  const m = ctx.m || {};
  const jid = m.sender;
  const state = getRpgState(jid);
  const player = getPlayer(jid);
  if (!m.isGroup) return waitReply(ctx, 'Perintah misi ini hanya tersedia di grup.');
  if (!state?.rpg) return waitReply(ctx, '*Gabung RPG terlebih dahulu*\n\nKetik `.joinrpg`.');
  
  const now = Date.now();
  const last = Number(state.lastewe || 0);
  const cooldown = 12 * 60 * 60 * 1000;
  if (now - last < cooldown) return waitReply(ctx, `Misi berikutnya bisa dilakukan nanti.`);

  const money = randomInt(3000, 19000);
  const exp = randomInt(3444, 7897);
  if (!player) return waitReply(ctx, 'Data pemain belum tersedia.');
  
  player.saldo = Number(player.saldo || 0) + money;
  player.exp = Number(player.exp || 0) + exp;
  state.lastewe = now;
  await save(ctx);
  return waitReply(ctx, `🧭 *MISI PENYELAMATAN SELESAI*\n\n💰 Hadiah: ${money}\n✨ EXP: ${exp}`);
}

// ==========================================
// FITUR 3: EWE-PAKSA (Dari kode lo)
// ==========================================
export async function runRescueMission(ctx) {
  const m = ctx.m || {};
  const jid = m.sender;
  const state = getRpgState(jid);
  const player = getPlayer(jid);
  const prefix = ctx.prefix || '.';

  if (!m.isGroup) return waitReply(ctx, 'Perintah ini hanya tersedia di grup.');
  if (!state?.rpg) return waitReply(ctx, '*Join RPG Terlebih Dahulu*\n\nKetik `.joinrpg`.');
  if (Number(state.stamina || 0) < 1) return waitReply(ctx, `Kamu Lemah, stamina kamu ${Number(state.stamina || 0)}%.`);

  const targetJid = m.mentionedJid?.[0] || m.quoted?.sender;
  const textTarget = String((ctx.args || []).join(' ').trim() || ctx.text || '').replace(/[^0-9]/g, '');
  if (!targetJid && !textTarget) return waitReply(ctx, `*Tag/Reply Target!*\n\nContoh :\n${prefix}ewe-paksa @0`);

  const now = Date.now();
  const last = Number(state.lastewe || 0);
  if (now - last < 12 * 60 * 60 * 1000) return waitReply(ctx, `Tunggu cooldown selesai.`);

  const money = randomInt(3000, 19000);
  const exp = randomInt(3444, 7897);
  if (!player) return waitReply(ctx, 'Data pemain belum tersedia.');

  await waitReply(ctx, 'kamu membawa nya ke kamar dan membuka paksa baju nya...');
  await sleep(3000);
  await waitReply(ctx, 'Ehh Mau Ngapainn 😣😣...');
  await sleep(3000);
  await waitReply(ctx, 'Ahhh Pelan Pelann, Sakittt😖😖😖....\nAHHH...AHHHH...Pelan Pelan...😖😖😖');
  await sleep(3000);
  await waitReply(ctx, 'Ahhhh, Sakitttt!! >////<\nPlok...Plokkk...Plokkkk😩😖');
  await sleep(3000);
  await waitReply(ctx, '😖Ahhhh.... Penuhhh.... Angettt😖');
  await sleep(3000);

  player.saldo = Number(player.saldo || 0) + money;
  player.exp = Number(player.exp || 0) + exp;
  state.lastewe = now;
  await save(ctx);

  return waitReply(ctx, `*—[ Hasil Ewe ${player.nama || m.pushName || 'Kamu'} ]—* \n➤ 💰 Uang = [ ${money} ] \n➤ ✨ Exp = [ ${exp} ] \n➤ 🎗️ Tugas Selesai = +1`);
}

// ==========================================
// FITUR 4: OPEN BO (Dari kode lo)
// ==========================================
export async function runOpenBooth(ctx) {
  const m = ctx.m || {};
  const jid = m.sender;
  const state = getRpgState(jid);
  const player = getPlayer(jid);
  const prefix = ctx.prefix || '.';

  if (!m.isGroup) return waitReply(ctx, 'Perintah ini hanya tersedia di grup.');
  if (!state?.rpg) return waitReply(ctx, '*Join RPG Terlebih Dahulu*\n\nKetik `.joinrpg`.');
  if (Number(state.stamina || 0) < 1) return waitReply(ctx, `Kamu Lemah, stamina kamu ${Number(state.stamina || 0)}%.`);

  const now = Date.now();
  const last = Number(state.lastopenbo || 0);
  if (now - last < 15 * 60 * 60 * 1000) return waitReply(ctx, `Tunggu cooldown selesai.`);

  const customers = ['Azril', 'Amba', 'MarkZukbrg', 'Mulyono', 'Andree'];
  const customer = pick(customers);
  const venueStars = randomInt(3, 6);
  const money = randomInt(7000, 34000);
  const exp = randomInt(8000, 13000);
  const limit = randomInt(20, 80);
  const staminaCost = randomInt(45, 85);
  
  if (!player) return waitReply(ctx, 'Data pemain belum tersedia.');

  await waitReply(ctx, 'Sedang Mencari Pelanggan...');
  await sleep(5000);
  await waitReply(ctx, `Kamu Mendapatkan Pelanggan Bernama ${customer} Dan Pergi Ke Hotel Bintang ${venueStars}`);
  await sleep(4000);
  await waitReply(ctx, 'Kamu Pun Mulai Melakukan Nganu Dengannya');
  await sleep(6000);
  await waitReply(ctx, 'Kamu Di Paksa Untuk Melayaninya 24 Jam');
  await sleep(4000);
  
  player.saldo = Number(player.saldo || 0) + money;
  player.exp = Number(player.exp || 0) + exp;
  player.limit = Number(player.limit || 0) + limit;
  state.stamina = Number(state.stamina || 0) - staminaCost;
  state.lastopenbo = now;
  await save(ctx);

  return waitReply(ctx, `Kamu Terbaring Lemas Karna Melakukan\nNgentod 24 Jam Dengan ${customer},\nTetapi Kamu Mendapatkan : \n\n💰 Uang : ${money}\n✨ Exp : ${exp}\n🎟️ Limit : ${limit}\n\n⚡ Stamina berkurang ${staminaCost}% (sisa ${state.stamina}%)`);
}