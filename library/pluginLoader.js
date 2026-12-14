import fs from 'node:fs/promises';
import { rincianError } from './rincianError.js';
import { isMediaUnavailableError, mediaUnavailableNotice } from './mediaFallback.js';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { consumeCommandQuota, sendQuotaReport, hasCommandInput, judgeRun, trackConnSends } from './toolsLimit.js';
import { purgeExpiredPremium } from './premiumExpiry.js';

// Mencatat balasan yang dikirim lewat m.reply selama sebuah command berjalan, supaya kegagalan yang
// dibalas lewat jalur ini ikut terdeteksi. Mengembalikan fungsi pemulih; bila m.reply tidak bisa
// diganti dengan aman, tidak ada yang diubah.
function trackMessageReply(m, sink) {
  try {
    if (!m || typeof m !== 'object' || typeof m.reply !== 'function') return () => {};
    const own = Object.getOwnPropertyDescriptor(m, 'reply');
    if (own && (own.get || own.set || !own.writable)) return () => {};
    const original = m.reply;
    m.reply = function trackedMessageReply(...args) {
      sink.push(args[0]);
      return original.apply(this, args);
    };
    return () => {
      try {
        if (own) Object.defineProperty(m, 'reply', own);
        else delete m.reply;
      } catch {}
    };
  } catch {
    return () => {};
  }
}

export function createPluginLoader(options = {}) {
  const pluginDir = path.resolve(options.pluginDir || path.join(process.cwd(), 'plugins'));
  const logger = options.logger || console;
  let loadPromise = null;
  let loaded = false;
  let discoveredFileCount = 0;
  let categorizedFileCount = 0;
  let rootFileCount = 0;
  const plugins = [];
  const commandMap = new Map();
  const duplicateCommands = [];
  const fullySkippedFiles = [];
  const failedFiles = [];

  function logError(message, error) {
    const detail = error && (error.stack || error.message) ? (error.stack || error.message) : error;
    logger.error?.(`[XERYUU ESM PLUGIN] ${message}${detail ? `: ${detail}` : ''}`);
  }

  function normalizePlugin(namespace, filename) {
    const candidate = namespace?.default;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      throw new TypeError('Plugin ESM wajib menggunakan export default berupa object.');
    }
    const name = String(candidate.name || path.basename(filename, '.js')).trim();
    const rawCommands = candidate.commands ?? candidate.command;
    const commands = (Array.isArray(rawCommands) ? rawCommands : [rawCommands])
      .map(value => String(value || '').trim().toLowerCase())
      .filter(Boolean);
    const execute = candidate.execute || candidate.handler;
    if (!commands.length) throw new TypeError('Metadata commands wajib berupa string atau array string.');
    if (typeof execute !== 'function') throw new TypeError('Plugin wajib menyediakan execute(context).');
    return { name, commands: [...new Set(commands)], execute, filename };
  }

  async function loadOne(filename, { perCommand = false } = {}) {
    const fullPath = path.join(pluginDir, filename);
    try {
      const namespace = await import(pathToFileURL(fullPath).href);
      const plugin = normalizePlugin(namespace, filename);
      const availableCommands = [];
      const conflictsForFile = [];

      for (const command of plugin.commands) {
        const owner = commandMap.get(command);
        if (owner) {
          const conflict = {
            command,
            filename,
            pluginName: plugin.name,
            ownerFilename: owner.filename,
            ownerName: owner.name
          };
          duplicateCommands.push(conflict);
          conflictsForFile.push(conflict);
          if (!perCommand) {
            logError(`Command "${command}" bentrok; plugin "${plugin.name}" tidak mendapat command ini (pemilik: "${owner.name}")`);
          }
          continue;
        }
        commandMap.set(command, plugin);
        availableCommands.push(command);
      }

      if (availableCommands.length) {
        plugins.push({ ...plugin, commands: availableCommands });
        if (!perCommand) logger.log?.(`[XERYUU ESM PLUGIN] Loaded ${plugin.name} (${availableCommands.join(', ')})`);
      } else {
        fullySkippedFiles.push({
          filename,
          pluginName: plugin.name,
          commands: [...plugin.commands],
          conflicts: conflictsForFile
        });
        if (!perCommand) logger.warn?.(`[XERYUU ESM PLUGIN] ${filename} dilewati karena semua command bentrok.`);
      }
    } catch (error) {
      const detail = String(error?.stack || error?.message || error || 'Kesalahan tidak diketahui');
      failedFiles.push({ filename, error: detail });
      logError(`Gagal memuat ${filename}; bot tetap berjalan dan plugin ini dilewati`, error);
    }
  }

  async function loadPlugins() {
    if (loaded) return plugins;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const helperFiles = new Set([
        'xeryuu-command-engine.js',
        'coreUtilityTools.js',
        'rpgFun.js',
        'v18Addons.js'
      ]);
      try {
        const entries = await fs.readdir(pluginDir, { withFileTypes: true });
        const rootFiles = entries
          .filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.js') && !helperFiles.has(entry.name))
          .map(entry => entry.name)
          .sort((a, b) => a.localeCompare(b));

        async function collectNestedPluginFiles(directory, relativeDirectory = '') {
          const nestedEntries = await fs.readdir(directory, { withFileTypes: true });
          const collected = [];
          for (const entry of nestedEntries.sort((a, b) => a.name.localeCompare(b.name))) {
            const relativePath = path.posix.join(relativeDirectory, entry.name);
            const absolutePath = path.join(directory, entry.name);
            if (entry.isDirectory()) {
              collected.push(...await collectNestedPluginFiles(absolutePath, relativePath));
            } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.js')) {
              collected.push(relativePath);
            }
          }
          return collected;
        }

        const categoryDirs = entries
          .filter(entry => entry.isDirectory())
          .map(entry => entry.name)
          .sort((a, b) => a.localeCompare(b));
        const commandFiles = [];
        for (const category of categoryDirs) {
          commandFiles.push(...await collectNestedPluginFiles(path.join(pluginDir, category), category));
        }
        commandFiles.sort((a, b) => a.localeCompare(b));
        discoveredFileCount = rootFiles.length + commandFiles.length;
        rootFileCount = rootFiles.length;
        categorizedFileCount = commandFiles.length;

        let priorityFiles = new Set();
        try {
          const configPath = path.resolve(pluginDir, '..', 'library', 'plugin-priority.json');
          const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
          priorityFiles = new Set((Array.isArray(config.priorityPlugins) ? config.priorityPlugins : [])
            .map(value => String(value || '').replace(/\\/g, '/')));
        } catch (error) {
          if (error?.code !== 'ENOENT') logError('Tidak dapat membaca daftar prioritas plugin', error);
        }

        const prioritizedFiles = commandFiles.filter(filename => priorityFiles.has(filename));
        const regularFiles = commandFiles.filter(filename => !priorityFiles.has(filename));

        const priorityStartCount = plugins.length;
        for (const filename of prioritizedFiles) await loadOne(filename, { perCommand: true });
        const loadedPriorityPlugins = plugins.length - priorityStartCount;

        for (const filename of rootFiles) await loadOne(filename);

        const regularStartCount = plugins.length;
        for (const filename of regularFiles) await loadOne(filename, { perCommand: true });
        const loadedRegularPlugins = plugins.length - regularStartCount;
        const loadedCategorizedPlugins = loadedPriorityPlugins + loadedRegularPlugins;

        logger.log?.(`[XERYUU ESM PLUGIN] ${loadedCategorizedPlugins}/${commandFiles.length} file kategori berhasil mendaftarkan minimal satu command.`);
        if (fullySkippedFiles.length) {
          logger.warn?.(`[XERYUU ESM PLUGIN] ${fullySkippedFiles.length} file duplikat dilewati karena semua command/alias sudah dimiliki plugin lain; total ${duplicateCommands.length} bentrokan alias. Ini bukan kegagalan import.`);
        }
        if (failedFiles.length) {
          logger.warn?.(`[XERYUU ESM PLUGIN] ${failedFiles.length} plugin benar-benar gagal diimpor. Jalankan npm run check:plugins untuk daftar file dan penyebabnya.`);
        } else {
          logger.log?.('[XERYUU ESM PLUGIN] Tidak ada kegagalan import plugin.');
        }
      } catch (error) {
        if (error.code !== 'ENOENT') logError(`Tidak dapat membaca direktori plugin ${pluginDir}`, error);
      }
      loaded = true;
      return plugins;
    })();
    return loadPromise;
  }

  async function handle(command, context = {}) {
    const normalized = String(command || '').trim().toLowerCase();
    if (!normalized) return false;
    await loadPlugins();
    const plugin = commandMap.get(normalized);
    if (!plugin) return false;
    const livePremium = context.__legacyEnv?.premium;
    if (Array.isArray(livePremium)) {
      const expired = await purgeExpiredPremium(livePremium).catch(() => []);
      if (expired.length) context = { ...context, isPremium: livePremium.includes(context.m?.sender) };
    }
    const quota = consumeCommandQuota({ command: normalized, filename: plugin.filename, context });
    if (quota.blocked) {
      const replyFn = context.replyV1 || context.reply;
      if (typeof replyFn === 'function') {
        try { await replyFn(quota.message); } catch (replyError) { logError('Gagal mengirim pesan limit', replyError); }
      }
      return true;
    }
    // Command berlimit: catat semua balasan yang dikirim command ini. Dari situ ditentukan apakah command
    // benar-benar berjalan. Kalau user belum memberi input dan bot cuma membalas petunjuk pemakaian, atau
    // kalau semua balasan bermakna adalah kegagalan (link tidak valid, error, dsb.), limit dikembalikan.
    // Laporan "limit terpotong" ditunda sampai hasilnya jelas bila input kosong.
    const charged = Boolean(quota.notice);
    const noInput = charged && !hasCommandInput(context);
    const sentReplies = [];
    // Pesan yang dikirim command langsung lewat conn.sendMessage / send* (bukan lewat replyV1).
    const sentDirect = { texts: [], other: false };
    let executionContext = context;
    let restoreMessageReply = () => {};
    if (charged) {
      const trackedFor = new Map();
      const track = fn => {
        if (typeof fn !== 'function') return fn;
        if (!trackedFor.has(fn)) trackedFor.set(fn, (...args) => { sentReplies.push(args[0]); return fn(...args); });
        return trackedFor.get(fn);
      };
      const trackedConn = trackConnSends(context.conn, sentDirect).conn;
      executionContext = { ...context, conn: trackedConn, replyV1: track(context.replyV1), reply: track(context.reply) };
      // Plugin legacy membaca reply/replyV1 dari lingkungan legacy, bukan dari context di atas.
      const legacyEnv = context.__legacyEnv;
      if (legacyEnv && typeof legacyEnv === 'object') {
        const trackedEnv = Object.create(legacyEnv);
        if (legacyEnv.conn && (typeof legacyEnv.conn === 'object' || typeof legacyEnv.conn === 'function')) {
          const legacyConn = legacyEnv.conn === context.conn ? trackedConn : trackConnSends(legacyEnv.conn, sentDirect).conn;
          Object.defineProperty(trackedEnv, 'conn', { value: legacyConn, writable: true, configurable: true, enumerable: true });
        }
        for (const key of ['replyV1', 'reply']) {
          if (typeof legacyEnv[key] === 'function') {
            Object.defineProperty(trackedEnv, key, { value: track(legacyEnv[key]), writable: true, configurable: true, enumerable: true });
          }
        }
        executionContext.__legacyEnv = trackedEnv;
      }
    }
    if (charged && !noInput) {
      // Beritahu user lebih dulu bahwa limit terpotong beserta sisanya (hanya command berlimit).
      await sendQuotaReport(context, quota.notice);
    }
    if (charged) restoreMessageReply = trackMessageReply(context.m, sentReplies);
    try {
      const handled = (await plugin.execute({ ...executionContext, command: normalized })) === true;
      const verdict = charged ? judgeRun(sentReplies, { hasInput: !noInput, command: normalized, sent: sentDirect }) : 'ok';
      if (!handled) {
        quota.refund();
        if (quota.refundNotice) await sendQuotaReport(context, quota.refundNotice);
      } else if (verdict !== 'ok') {
        quota.refund(verdict);
        if (quota.refundNotice) await sendQuotaReport(context, quota.refundNotice);
        return handled;
      } else {
        if (noInput) await sendQuotaReport(context, quota.notice);
        if (quota.marker && context.conn && context.m?.key) {
          context.conn.sendMessage(context.m.chat, { react: { text: quota.marker, key: context.m.key } }).catch(() => {});
        }
      }
      return handled;
    } catch (error) {
      quota.refund();
      if (quota.refundNotice) await sendQuotaReport(context, quota.refundNotice);
      logError(`Plugin "${plugin.name}" gagal menjalankan command "${normalized}"`, error);
      const reply = context.replyV1 || context.reply;
      if (typeof reply === 'function') {
        try {
          // Media quoted tanpa data unduhan bukan bug bot: tampilkan solusi singkat, bukan stack trace.
          await reply(isMediaUnavailableError(error)
            ? mediaUnavailableNotice(context.prefix || '.', normalized)
            : `❌ Command ${normalized} (plugin ${plugin.name}) gagal.\n\n${rincianError(error)}`);
          return true;
        } catch (replyError) {
          logError(`Gagal mengirim pesan error untuk plugin "${plugin.name}"`, replyError);
        }
      }
      return false;
    } finally {
      restoreMessageReply();
    }
  }

  function getLoadReport() {
    return {
      isLoaded: loaded,
      discoveredFiles: discoveredFileCount,
      rootFiles: rootFileCount,
      categorizedFiles: categorizedFileCount,
      loadedPluginFiles: plugins.length,
      registeredCommands: commandMap.size,
      duplicateCommandCount: duplicateCommands.length,
      duplicateCommands: duplicateCommands.map(item => ({ ...item })),
      fullySkippedFiles: fullySkippedFiles.map(item => ({
        ...item,
        commands: [...item.commands],
        conflicts: item.conflicts.map(conflict => ({ ...conflict }))
      })),
      failedFiles: failedFiles.map(item => ({ ...item }))
    };
  }

  return {
    loadPlugins,
    handle,
    getPlugins: () => plugins.map(plugin => ({ name: plugin.name, commands: [...plugin.commands], filename: plugin.filename })),
    getLoadReport,
    isLoaded: () => loaded
  };
}

export default { createPluginLoader };
