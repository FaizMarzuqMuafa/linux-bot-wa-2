import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPluginLoader } from '../library/pluginLoader.js';
import { XERYUU_COMMAND_NAMES } from '../library/commandManifest.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const pluginDir = path.join(projectRoot, 'plugins');
const errorsFromLoader = [];

const loader = createPluginLoader({
  pluginDir,
  logger: {
    log() {},
    warn() {},
    error(message) { errorsFromLoader.push(String(message)); }
  }
});
await loader.loadPlugins();

const loadReport = loader.getLoadReport();
const activeCommands = new Set(loader.getPlugins().flatMap(plugin => plugin.commands));
const manifestCommands = new Set(XERYUU_COMMAND_NAMES.map(command => String(command || '').trim().toLowerCase()).filter(Boolean));
const manifestMissing = [...activeCommands].filter(command => !manifestCommands.has(command)).sort();
const manifestStale = [...manifestCommands].filter(command => !activeCommands.has(command)).sort();

const pluginFiles = [];
async function collect(directory, relative = '') {
  for (const entry of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const abs = path.join(directory, entry.name);
    const rel = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) await collect(abs, rel);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.js')) pluginFiles.push({ abs, rel });
  }
}
await collect(pluginDir);

const missingSources = [];
for (const file of pluginFiles) {
  const source = await fs.readFile(file.abs, 'utf8');
  const isLegacyAdapter = source.includes('createLegacyHandlerPlugin');
  const isXeryuuAdapter = source.includes('createXeryuuPlugin');
  if (!isLegacyAdapter && !isXeryuuAdapter) continue;
  for (const match of source.matchAll(/sourceFile\s*:\s*['"]([^'"]+)['"]/g)) {
    const relativeSource = match[1];
    const base = isLegacyAdapter ? path.join(projectRoot, 'legacy') : path.join(projectRoot, 'legacy', 'xeryuu');
    const target = path.resolve(base, relativeSource);
    if (!target.startsWith(base + path.sep)) {
      missingSources.push({ plugin: file.rel, sourceFile: relativeSource, issue: 'path keluar dari folder sumber yang diizinkan' });
    } else {
      try { await fs.access(target); }
      catch { missingSources.push({ plugin: file.rel, sourceFile: relativeSource, issue: 'file sumber tidak ditemukan' }); }
    }
  }
}

const output = {
  projectRoot,
  pluginFilesOnDisk: pluginFiles.length,
  discoveredByLoader: loadReport.discoveredFiles,
  loadedPluginFiles: loadReport.loadedPluginFiles,
  registeredCommandsAndAliases: loadReport.registeredCommands,
  duplicateCommandCollisions: loadReport.duplicateCommandCount,
  fullySkippedDuplicateFiles: loadReport.fullySkippedFiles,
  failedPluginImports: loadReport.failedFiles,
  missingAdapterSourceFiles: missingSources,
  manifestMissingCommands: manifestMissing,
  manifestStaleCommands: manifestStale,
  loaderErrors: errorsFromLoader
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(output, null, 2));
} else {
  console.log('=== Xeryuu-MD Plugin Audit ===');
  console.log(`Plugin .js ditemukan di disk : ${output.pluginFilesOnDisk}`);
  console.log(`File yang discan loader       : ${output.discoveredByLoader}`);
  console.log(`File plugin dengan command   : ${output.loadedPluginFiles}`);
  console.log(`Command + alias terdaftar    : ${output.registeredCommandsAndAliases}`);
  console.log(`Konflik command/alias        : ${output.duplicateCommandCollisions}`);
  console.log(`Import plugin gagal          : ${output.failedPluginImports.length}`);
  console.log(`Source adapter hilang        : ${output.missingAdapterSourceFiles.length}`);
  console.log(`Command belum masuk manifest : ${output.manifestMissingCommands.length}`);
  console.log(`Command manifest sudah basi  : ${output.manifestStaleCommands.length}`);
  if (loadReport.fullySkippedFiles.length) {
    console.log('\nFile yang tidak diberi command karena semua alias sudah dimiliki plugin lain:');
    for (const item of loadReport.fullySkippedFiles) {
      const owners = [...new Set(item.conflicts.map(conflict => `${conflict.command} → ${conflict.ownerFilename}`))];
      console.log(`- ${item.filename}: ${owners.join('; ')}`);
    }
  }
  if (loadReport.failedFiles.length) {
    console.log('\nPlugin yang gagal diimpor:');
    for (const item of loadReport.failedFiles) console.log(`- ${item.filename}: ${item.error.split('\n')[0]}`);
  }
  if (missingSources.length) {
    console.log('\nFile sumber adapter yang tidak ditemukan:');
    for (const item of missingSources) console.log(`- ${item.plugin} → ${item.sourceFile} (${item.issue})`);
  }
}

const failed = loadReport.failedFiles.length > 0 || missingSources.length > 0 || manifestMissing.length > 0 || manifestStale.length > 0 || errorsFromLoader.length > 0;
if (failed) process.exitCode = 1;
