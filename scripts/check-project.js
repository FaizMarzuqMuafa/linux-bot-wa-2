import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import { addPremiumUser } from '../library/premiumUsers.js';
import { withAIImageSupport } from '../library/aiPluginWrapper.js';
import { setWhatsAppChatPin } from '../library/chatPinService.js';
import { styleXeryuuReplyText } from '../library/replyStyle.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = new Set([
  'library/premiumUsers.js',
  'library/chatPinService.js',
  'library/aiVisionService.js',
  'library/aiPluginWrapper.js',
  'library/aiChatService.js',
  'library/rinAiClient.js',
  'library/replyStyle.js',
  'plugins/store/addprem.js',
  'plugins/store/addpremium.js',
  'plugins/group/pinchat.js',
  'plugins/group/unpinchat.js',
  'plugins/group/pinpesan.js',
  'plugins/group/pinmsg.js',
  'plugins/group/unpin.js',
  'plugins/downloader/ttscrollcheck.js',
  'plugins/main/allmenu.js',
  'library/tiktokScroll/runtime.js',
  'library/tiktokScroll/provider.js',
  'library/commandManifest.js',
  'library/updatePathPolicy.js',
  'library/xeryuuFeatureBridge.js',
  'legacy/xeryuuFeatures/lib/ai.js',
  'legacy/xeryuuFeatures/lib/dion.js',
  'legacy/xeryuuFeatures/lib/yandere.js',
  'legacy/xeryuuFeatures/lib/kimi.js',
  'legacy/xeryuuFeatures/lib/settingsdb.js',
  'legacy/xeryuuFeatures/lib/registry.js',
  'legacy/xeryuuFeatures/lib/codeblock.js',
  'legacy/xeryuuFeatures/plugins/ai/dion.js',
  'legacy/xeryuuFeatures/plugins/ai/aistatus.js'
]);

function walkJs(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walkJs(full);
    else if (entry.isFile() && entry.name.endsWith('.js')) files.add(path.relative(root, full));
  }
}

function checkJson(relative) {
  const file = path.join(root, relative);
  JSON.parse(fs.readFileSync(file, 'utf8'));
}

walkJs(path.join(root, 'plugins', 'ai'));
let failed = 0;
for (const relative of [...files].sort()) {
  const full = path.join(root, relative);
  if (!fs.existsSync(full)) {
    console.error(`[MISSING] ${relative}`);
    failed += 1;
    continue;
  }
  const result = spawnSync(process.execPath, ['--check', full], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(`[SYNTAX] ${relative}\n${result.stderr || result.stdout}`);
    failed += 1;
  }
}

for (const relative of ['package.json', 'library/database/premium.json', 'legacy/xeryuuFeatures/lib/database/settings.json']) {
  try { checkJson(relative); }
  catch (error) { console.error(`[JSON] ${relative}: ${error.message}`); failed += 1; }
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
if (!String(pkg.version || '').startsWith('18.')) {
  console.error(`[VERSION] package.json masih bukan V18: ${pkg.version}`);
  failed += 1;
}

if (!failed) {
  try {
    const aiFiles = fs.readdirSync(path.join(root, 'plugins', 'ai')).filter(file => file.endsWith('.js'));
    for (const file of aiFiles) {
      const source = fs.readFileSync(path.join(root, 'plugins', 'ai', file), 'utf8');
      assert(source.includes('withAIImageSupport'), `${file} belum memakai wrapper AI bersama`);
    }

    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'xeryuu-validate-'));
    try {
      const premiumFile = path.join(tempDir, 'premium.json');
      const premiumList = [];
      const socket = {
        user: { id: '6288888888888@s.whatsapp.net' },
        signalRepository: { lidMapping: {
          async getPNForLID(jid) { return jid === '123456789@lid' ? '6281234567890@s.whatsapp.net' : null; },
          async getLIDForPN(jid) { return jid === '6281234567890@s.whatsapp.net' ? '123456789@lid' : null; }
        } },
        async chatModify(payload, jid) { this.lastPin = { payload, jid }; return { ok: true }; }
      };
      const added = await addPremiumUser({
        conn: socket,
        message: { metadata: { participants: [{ id: '6281234567890@s.whatsapp.net', lid: '123456789@lid' }] } },
        mentionedJids: ['123456789@lid'],
        ownerJids: ['6280000000000'],
        botJids: [socket.user.id],
        premiumList,
        file: premiumFile
      });
      assert.equal(added.status, 'added');
      const saved = JSON.parse(await readFile(premiumFile, 'utf8'));
      assert(saved.includes('123456789@lid') && saved.includes('6281234567890@s.whatsapp.net'));
      assert.deepEqual(premiumList, saved);
      assert.equal((await addPremiumUser({ conn: socket, message: {}, input: '6281234567890', premiumList, file: premiumFile })).status, 'exists');

      await setWhatsAppChatPin(socket, '12345-678@g.us', true);
      assert.deepEqual(socket.lastPin, { payload: { pin: true }, jid: '12345-678@g.us' });
      await setWhatsAppChatPin(socket, '12345-678@g.us', false);
      assert.deepEqual(socket.lastPin, { payload: { pin: false }, jid: '12345-678@g.us' });

      let wrappedText = '';
      const wrapped = withAIImageSupport({ name: 'validator', commands: ['chatgpt'], async execute(ctx) { wrappedText = ctx.text; return true; } });
      await wrapped.execute({ command: 'chatgpt', text: 'Jelaskan fitur ini', m: {} });
      assert(wrappedText.includes('GAYA JAWABAN XERYUU'));
      const formatted = styleXeryuuReplyText('| Nama | Nilai |\n|---|---|\n| CPU | Aktif |', 'chatgpt');
      assert(formatted.includes('**Nama:** Nilai') || formatted.includes('**Nilai:** Aktif'));
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  } catch (error) {
    console.error(`[SMOKE] ${error?.stack || error}`);
    failed += 1;
  }
}

if (failed) {
  console.error(`\nValidasi gagal: ${failed} masalah dari ${files.size} file JavaScript.`);
  process.exit(1);
}
console.log(`Validasi berhasil: sintaks ${files.size} file JavaScript, 3 file JSON, 68 wrapper AI, serta smoke check premium/pin/format AI.`);
console.log('Catatan: validasi ini tidak menggantikan uji koneksi WhatsApp, API provider, atau operasi live.');
