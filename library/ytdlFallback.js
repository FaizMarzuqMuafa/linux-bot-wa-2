import axios from 'axios';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import * as childProcess from 'node:child_process';
import * as util from 'node:util';
const axiosInterop = { default: axios }, cryptoInterop = { default: crypto }, fsInterop = { default: fs }, pathInterop = { default: path };
function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }


const YOUTUBE_ID_REGEX =
  /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
const run = util.promisify.call(void 0, childProcess.exec);

function extractVideoId(url) {
  return optionalChain([String, 'call', value => value(url || ""), 'access', value => value.match, 'call', value => value(YOUTUBE_ID_REGEX), 'optionalAccess', value => value[1]]) || null;
}

async function fallbackToMp3Buffer(url) {
  const tempDir = pathInterop.default.join(process.cwd(), "temp");
  if (!fsInterop.default.existsSync(tempDir)) fsInterop.default.mkdirSync(tempDir, { recursive: true });

  const id = cryptoInterop.default.randomBytes(6).toString("hex");
  const inputPath = pathInterop.default.join(tempDir, `ytfb_${id}.bin`);
  const outputPath = pathInterop.default.join(tempDir, `ytfb_${id}.mp3`);

  try {
    const { data } = await axiosInterop.default.get(url, {
      responseType: "arraybuffer",
      timeout: 60000,
    });

    const buffer = Buffer.from(data);
    if (!buffer.length) {
      throw new Error("Audio fallback kosong");
    }

    fsInterop.default.writeFileSync(inputPath, buffer);

    await run(
      `ffmpeg -y -i "${inputPath}" -vn -map_metadata -1 -ac 2 -ar 44100 -c:a libmp3lame -b:a 192k "${outputPath}"`,
      { timeout: 120000 },
    );

    const mp3Buffer = fsInterop.default.readFileSync(outputPath);
    if (!mp3Buffer.length) {
      throw new Error("Konversi fallback ke MP3 gagal");
    }

    return mp3Buffer;
  } finally {
    try {
      if (fsInterop.default.existsSync(inputPath)) fsInterop.default.unlinkSync(inputPath);
    } catch (e2) {}
    try {
      if (fsInterop.default.existsSync(outputPath)) fsInterop.default.unlinkSync(outputPath);
    } catch (e3) {}
  }
}

async function ytdl(url, format = "mp3") {
  try {
    const videoId = extractVideoId(url);

    if (!videoId) {
      return {
        status: false,
        mess: "Format URL tidak dikenali atau bukan link YouTube yang valid.",
      };
    }

    const normalizedFormat =
      String(format || "mp3").toLowerCase() === "mp4" ? "mp4" : "mp3";

    const client = axiosInterop.default.create({
      timeout: 60000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 16; NX729J) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7271.123 Mobile Safari/537.36",
        Referer: "https://id.ytmp3.mobi/",
      },
    });

    const { data: init } = await client.get("https://d.ymcdn.org/api/v1/init", {
      params: {
        p: "y",
        23: "1llum1n471",
        _: Math.random(),
      },
    });

    if (!optionalChain([init, 'optionalAccess', value => value.convertURL])) {
      return {
        status: false,
        mess: "Gagal menginisialisasi server (Init failed).",
      };
    }

    const { data: convert } = await client.get(init.convertURL, {
      params: {
        v: videoId,
        f: normalizedFormat,
        _: Math.random(),
      },
    });

    if (!optionalChain([convert, 'optionalAccess', value => value.progressURL]) || !optionalChain([convert, 'optionalAccess', value => value.downloadURL])) {
      return {
        status: false,
        mess: "Gagal mendapatkan data konversi.",
      };
    }

    let progress = 0;
    let title = convert.title || "";
    let attempts = 0;
    const maxAttempts = 20;

    while (progress < 3 && attempts < maxAttempts) {
      const { data } = await client.get(convert.progressURL);

      if ((optionalChain([data, 'optionalAccess', value => value.error]) || 0) > 0) {
        return {
          status: false,
          mess: `Error dari server: ${data.error}`,
        };
      }

      progress = Number(optionalChain([data, 'optionalAccess', value => value.progress]) || 0);
      title = optionalChain([data, 'optionalAccess', value => value.title]) || title;

      if (progress < 3) {
        attempts += 1;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }

    if (attempts >= maxAttempts && progress < 3) {
      return {
        status: false,
        mess: "Request timeout (proses terlalu lama).",
      };
    }

    return { status: true, title, dl: convert.downloadURL };
  } catch (e) {
    return { status: false, mess: `System Error: ${e.message}` };
  }
}

class Youtube {
  constructor() {
    this.CREATED_BY = "Ditzzy";
    this.NOTE = "Thank you for using this scrape";
  }

  wrapResponse(data) {
    return {
      created_by: this.CREATED_BY,
      note: this.NOTE,
      results: data,
    };
  }

  async download(url, format = "audio") {
    const outputFormat = ["video", "mp4"].includes(
      String(format || "audio").toLowerCase(),
    )
      ? "mp4"
      : "mp3";
    const result = await ytdl(url, outputFormat);

    if (!optionalChain([result, 'optionalAccess', value => value.status]) || !optionalChain([result, 'optionalAccess', value => value.dl])) {
      throw new Error(optionalChain([result, 'optionalAccess', value => value.mess]) || "Gagal mengunduh konten YouTube");
    }

    return this.wrapResponse({
      title: result.title,
      download: result.dl,
      url: result.dl,
      format: outputFormat,
    });
  }
}


export { ytdl, Youtube, fallbackToMp3Buffer };
export default ytdl;
