import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPluginLoader } from '../library/pluginLoader.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const pluginDir = path.join(projectRoot, 'plugins');
const manifestPath = path.join(projectRoot, 'library', 'commandManifest.js');
const loaderErrors = [];

const loader = createPluginLoader({
  pluginDir,
  logger: {
    log() {},
    warn() {},
    error(message) { loaderErrors.push(String(message)); }
  }
});

await loader.loadPlugins();
const report = loader.getLoadReport();
if (loaderErrors.length || report.failedFiles.length) {
  console.error('Tidak mengubah commandManifest.js karena ada plugin yang gagal diimpor.');
  for (const error of loaderErrors) console.error(error);
  for (const file of report.failedFiles) console.error(`${file.filename}: ${file.error}`);
  process.exitCode = 1;
} else {
  const commands = [...new Set(loader.getPlugins()
    .flatMap(plugin => plugin.commands)
    .map(command => String(command || '').trim().toLowerCase())
    .filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en'));

  const lines = [
    '// Generated from commands that are actually registered by the ESM plugin loader.',
    '// Run `npm run sync:commands` after adding or renaming plugin commands. Do not edit manually.',
    'export const XERYUU_COMMAND_NAMES = Object.freeze([',
    ...commands.map(command => `  ${JSON.stringify(command)},`),
    ']);',
    '',
    'export default XERYUU_COMMAND_NAMES;',
    ''
  ];
  await fs.writeFile(manifestPath, lines.join('\n'), 'utf8');
  console.log(`Command manifest diperbarui: ${commands.length} command/alias terdaftar dari ${report.loadedPluginFiles} file plugin aktif.`);
  if (report.fullySkippedFiles.length) {
    console.log(`${report.fullySkippedFiles.length} file tidak didaftarkan karena semua command-nya sudah dimiliki plugin yang lebih dahulu diprioritaskan.`);
  }
}
