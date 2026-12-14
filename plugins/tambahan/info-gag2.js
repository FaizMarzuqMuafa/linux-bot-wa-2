import axiosImport from 'axios';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const pluginConfig = {
  name: "gag2",
  alias: ["growagarden2"],
  category: "info",
  description: "Cek stock Grow a Garden dengan fitur watch",
  usage: ".gag2 [watch] [item]",
  example: ".gag2 watch seed",
  cooldown: 15,
  energi: 1,
  isEnabled: true,
};

const API = "https://api.rifkyshre.biz.id";
const ROUTE = "/scrape/gag2-stock";

async function gag2Fetch() {
  const res = await axiosInterop.default.get(`${API}${ROUTE}`, {
    timeout: 30000,
    validateStatus: () => true,
    headers: {
      Accept: "application/json",
      Origin: "https://code.rifkyshre.biz.id",
      Referer: "https://code.rifkyshre.biz.id/",
    },
  });
  if (!optionalChain([res, 'access', value => value.data, 'optionalAccess', value => value.status])) {
    return {
      ok: false,
      error: nullishCoalesce(optionalChain([res, 'access', value => value.data, 'optionalAccess', value => value.error]), () => ( `HTTP ${res.status}`)),
    };
  }
  return { ok: true, data: res.data.data };
}

function emojiForItem(name) {
  const n = name.toLowerCase();
  if (n.includes("seed")) return "🌱";
  if (n.includes("watering") || n.includes("hose") || n.includes("sprinkler")) return "💧";
  if (n.includes("crate") || n.includes("box")) return "📦";
  if (n.includes("egg")) return "🥚";
  return "•";
}

function formatStock(d) {
  const lines = [];
  lines.push(`*${d.message}*`);
  lines.push("");
  lines.push(`- ⏰ Restock in : *${d.restockInLabel}*`);
  lines.push(`- 🔄 Rotation   : *${d.rotationId} (cycle ${d.cycleSeconds}s)*`);
  lines.push(`- 📊 Status     : *${d.status} (${d.staleness})*`);
  lines.push(`- 💾 Cache      : *${d.cache.servedFromCache ? "HIT" : "MISS"} (age ${d.cache.ageSec}s/${d.cache.ttlSec}s)*`);
  lines.push("");
  if (optionalChain([d, 'access', value => value.weather, 'optionalAccess', value => value.active])) {
    lines.push(`- ⛅ *WEATHER: ${d.weather.type.toUpperCase()}*`);
    if (Array.isArray(d.weather.effects)) {
      for (const eff of d.weather.effects) lines.push(`   - ✨ ${eff}`);
    }
    lines.push("");
  }
  if (optionalChain([d, 'access', value => value.seeds, 'optionalAccess', value => value.length])) {
    lines.push(`- 🌱 *SEEDS (${d.seeds.length}):*`);
    for (const s of d.seeds) lines.push(`   - ${s.name} × ${s.quantity}`);
    lines.push("");
  }
  if (optionalChain([d, 'access', value => value.gear, 'optionalAccess', value => value.length])) {
    lines.push(`- ⚙️ *GEAR (${d.gear.length}):*`);
    for (const g of d.gear) lines.push(`   - ${g.name} × ${g.quantity}`);
    lines.push("");
  }
  if (optionalChain([d, 'access', value => value.crates, 'optionalAccess', value => value.length])) {
    lines.push(`- 📦 *CRATES (${d.crates.length}):*`);
    for (const c of d.crates) lines.push(`   - ${c.name} × ${c.quantity}`);
  }
  return lines.join("\n");
}

async function modeStock(m) {
  const r = await gag2Fetch();
  if (!r.ok) {
    return m.reply(`❌ ${r.error}`);
  }
  return m.reply(formatStock(r.data));
}

async function modeWatch(watchItems, m, sock) {
  const wants = watchItems.map((w) => w.toLowerCase());
  await m.reply(`👀 *Watching for:* ${watchItems.join(", ")}\n> Max 5 iterations (~2.5 menit). Re-run buat extend.`);

  for (let i = 1; i <= 5; i++) {
    const r = await gag2Fetch();
    if (!r.ok) {
      await new Promise((res) => setTimeout(res, 30000));
      continue;
    }
    const d = r.data;
    const allItems = [...(nullishCoalesce(d.seeds, () => ( []))), ...(nullishCoalesce(d.gear, () => ( []))), ...(nullishCoalesce(d.crates, () => ( [])))];
    const hits = allItems.filter((item) =>
      wants.some((w) => item.name.toLowerCase().includes(w)),
    );

    if (hits.length > 0) {
      let msg = `🎯 *[iter ${i}] FOUND ${hits.length} watched item(s)!*\n\n`;
      for (const h of hits) {
        msg += `- ${emojiForItem(h.name)} *${h.name} × ${h.quantity}*\n`;
      }
      msg += `\n` + formatStock(d);
      await sock.sendMessage(m.chat, { text: msg }, { quoted: m });
      return;
    }

    if (i < 5) await new Promise((res) => setTimeout(res, 30000));
  }
  
  await sock.sendMessage(m.chat, { text: `⏱️ 5 iterations done, no match. Re-run buat lanjut.` }, { quoted: m });
}

async function handler(m, { sock, args }) {
  m.react("🕕");
  try {
    const isWatch = optionalChain([args, 'access', value => value[0], 'optionalAccess', value => value.toLowerCase, 'call', value => value()]) === "watch";
    if (isWatch) {
      const items = args.slice(1);
      if (items.length === 0) {
        return m.reply("❌ Masukkan nama item yang ingin dipantau. Contoh: `.gag2 watch seed apple`");
      }
      m.react("✅");
      await modeWatch(items, m, sock);
    } else {
      await modeStock(m);
      m.react("✅");
    }
  } catch (err) {
    console.error("[Gag2]", err.message);
    m.react("☢");
    m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:gag2",
  commands: ["gag2", "growagarden2"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
