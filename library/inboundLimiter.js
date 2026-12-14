// Pelancar lonjakan pesan masuk.
//
// Kasus yang dilindungi: BANYAK user berbeda mengetik command (satu-satu, tapi hampir bersamaan).
// Pembatas per-pengirim (banjirCommand) tidak menolong di sini karena tiap user cuma kirim sedikit.
// Tanpa pelancar, semua command langsung dijalankan paralel: CPU 2 core penuh, event loop macet,
// ping WebSocket ke WhatsApp telat, lalu koneksi putus (408/428/500) dan sesi ikut rusak.
//
// Cara kerja: tiap event pesan masuk mengantre. Maksimal `startsPerSecond` event dimulai per detik,
// dengan lonjakan awal sampai `burst` event (token bucket, jadi trafik normal tidak tertunda sama sekali) dan maksimal `maxConcurrent` yang
// berjalan bersamaan. Command lambat (download dll) hanya memakai satu slot dari banyak slot.
// Kalau antrean menumpuk melewati batas, yang paling lama menunggu dibuang (sudah basi, user biasanya
// sudah mengetik ulang), dan itu dicatat di log.

export function createInboundLimiter({
  maxConcurrent = 24,
  startsPerSecond = 8,
  burst = 6,
  maxQueue = 400,
  maxAgeMs = 120_000,
  onDrop = () => {},
  now = () => Date.now()
} = {}) {
  const high = [];
  const normal = [];
  let running = 0;
  let tokens = burst;
  let lastRefill = now();
  let timer = null;
  const stats = { started: 0, dropped: 0, peakQueue: 0, peakRunning: 0, delayedMs: 0 };

  const queued = () => high.length + normal.length;

  function refill() {
    const t = now();
    tokens = Math.min(burst, tokens + ((t - lastRefill) / 1000) * startsPerSecond);
    lastRefill = t;
  }

  function dropOldest(reason) {
    const item = normal.shift() || high.shift();
    if (!item) return;
    stats.dropped += 1;
    try { onDrop(reason, item.meta); } catch {}
    item.resolve(undefined);
  }

  function pump() {
    if (timer) { clearTimeout(timer); timer = null; }
    refill();
    while (queued() > 0 && running < maxConcurrent) {
      const item = high.length ? high.shift() : normal.shift();
      if (now() - item.queuedAt > maxAgeMs) {
        stats.dropped += 1;
        try { onDrop('terlalu lama menunggu', item.meta); } catch {}
        item.resolve(undefined);
        continue;
      }
      if (tokens < 1) {
        (item.priority ? high : normal).unshift(item);
        timer = setTimeout(pump, Math.max(15, Math.ceil(((1 - tokens) / startsPerSecond) * 1000)));
        return;
      }
      tokens -= 1;
      running += 1;
      stats.started += 1;
      stats.delayedMs += now() - item.queuedAt;
      stats.peakRunning = Math.max(stats.peakRunning, running);
      Promise.resolve()
        .then(item.task)
        .then(item.resolve, item.reject)
        .finally(() => {
          running -= 1;
          pump();
        });
    }
  }

  function enqueue(task, { priority = false, meta } = {}) {
    return new Promise((resolve, reject) => {
      if (queued() >= maxQueue) dropOldest('antrean penuh');
      (priority ? high : normal).push({ task, priority, meta, queuedAt: now(), resolve, reject });
      stats.peakQueue = Math.max(stats.peakQueue, queued());
      pump();
    });
  }

  return {
    enqueue,
    snapshot: () => ({ running, queued: queued(), ...stats, avgDelayMs: stats.started ? Math.round(stats.delayedMs / stats.started) : 0 })
  };
}

export default { createInboundLimiter };
