const FRAMES = ['▢▢▢▢▢', '▣▢▢▢▢', '▣▣▢▢▢', '▣▣▣▢▢', '▣▣▣▣▢', '▣▣▣▣▣'];
const paint = (value, code) => process.env.NO_COLOR ? String(value) : `\u001b[${code}m${String(value)}\u001b[0m`;
const greenBold = value => paint(value, '1;32');
const redBold = value => paint(value, '1;31');

let interval = null;
let frameIndex = 0;
let active = false;
let rendered = false;
let finished = false;

function drawFrame() {
  if (!active || finished || !process.stdout.writable) return;
  const frame = FRAMES[frameIndex % FRAMES.length];
  frameIndex += 1;
  const line = greenBold(`${frame} Menginstall module penting...`);
  if (process.stdout.isTTY) {
    process.stdout.write(`\r\u001b[2K${line}`);
  } else if (!rendered) {
    process.stdout.write(`${line}\n`);
  }
  rendered = true;
}

export async function startInstallAnimation() {
  if (process.env.XERYUU_SKIP_INSTALL_NOTICE === '1') return false;
  if (active) return true;
  active = true;
  finished = false;
  frameIndex = 0;
  rendered = false;
  drawFrame();
  if (process.stdout.isTTY) interval = setInterval(drawFrame, 180);
  return true;
}

export function stopInstallAnimation(success = true) {
  if (!active && finished) return false;
  if (interval) clearInterval(interval);
  interval = null;
  active = false;
  finished = true;
  if (!rendered) return true;
  const message = success
    ? greenBold('▣▣▣▣▣ Module penting siap digunakan.')
    : redBold('Instalasi module belum berhasil. Periksa pesan error di console.');
  if (process.stdout.isTTY) process.stdout.write(`\r\u001b[2K${message}\n`);
  else process.stdout.write(`${message}\n`);
  return true;
}

