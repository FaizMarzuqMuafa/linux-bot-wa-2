export function analyzeVirtex(input, options = {}) {
  const value = String(input ?? '');
  if (!value) return { detected: false, score: 0, reasons: [], length: 0, invisible: 0, combining: 0, controls: 0, newlines: 0 };

  const minScore = Number.isFinite(Number(options.minScore)) ? Math.max(1, Number(options.minScore)) : 6;
  const reasons = [];
  let score = 0;

  const count = (regex) => (value.match(regex) || []).length;
  const invisible = count(/[\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/gu);
  const combining = count(/[\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]/gu);
  const controls = count(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/gu);
  const bidi = count(/[\u202A-\u202E\u2066-\u2069]/gu);
  const replacement = count(/\uFFFD/gu);
  const newlines = count(/\n/gu);

  if (invisible >= 100) {
    score += 7;
    reasons.push(`karakter invisible/format sangat berlebihan (${invisible.toLocaleString('id-ID')})`);
  } else if (invisible >= 40) {
    score += 5;
    reasons.push(`banyak karakter invisible/format (${invisible.toLocaleString('id-ID')})`);
  }

  if (combining >= 300) {
    score += 7;
    reasons.push(`combining mark/Zalgo berlebihan (${combining.toLocaleString('id-ID')})`);
  } else if (combining >= 100) {
    score += 5;
    reasons.push(`combining mark tidak wajar (${combining.toLocaleString('id-ID')})`);
  } else if (combining >= 40 && value.length <= combining * 3) {
    score += 6;
    reasons.push(`teks didominasi combining mark/Zalgo (${combining.toLocaleString('id-ID')})`);
  }

  if (controls >= 8) {
    score += 7;
    reasons.push(`karakter kontrol non-teks berlebihan (${controls.toLocaleString('id-ID')})`);
  } else if (controls >= 3) {
    score += 5;
    reasons.push(`terdapat karakter kontrol non-teks (${controls.toLocaleString('id-ID')})`);
  }

  if (bidi >= 8) {
    score += 5;
    reasons.push(`arah teks dipaksa berulang kali (${bidi.toLocaleString('id-ID')})`);
  }

  if (replacement >= 20) {
    score += 5;
    reasons.push(`karakter pengganti Unicode berulang (${replacement.toLocaleString('id-ID')})`);
  }

  if (value.length >= 50000) {
    score += 4;
    reasons.push(`payload sangat panjang (${value.length.toLocaleString('id-ID')} karakter)`);
  } else if (value.length >= 20000) {
    score += 2;
    reasons.push(`payload panjang (${value.length.toLocaleString('id-ID')} karakter)`);
  }

  const sample = Array.from(value.slice(0, 50000));
  if (sample.length >= 3000) {
    const frequencies = new Map();
    let mostFrequent = 0;
    for (const char of sample) {
      const next = (frequencies.get(char) || 0) + 1;
      frequencies.set(char, next);
      if (next > mostFrequent) mostFrequent = next;
    }
    const ratio = mostFrequent / sample.length;
    if (sample.length >= 5000 && ratio >= 0.95) {
      score += 7;
      reasons.push(`satu karakter mendominasi ${(ratio * 100).toFixed(1)}% payload`);
    } else if (ratio >= 0.88) {
      score += 5;
      reasons.push(`karakter berulang tidak wajar (${(ratio * 100).toFixed(1)}%)`);
    }
  }

  return {
    detected: score >= minScore,
    score,
    reasons,
    length: value.length,
    invisible,
    combining,
    controls,
    bidi,
    replacement,
    newlines
  };
}

export default { analyzeVirtex };
