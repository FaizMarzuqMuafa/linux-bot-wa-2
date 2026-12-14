export function createOsintMessageGuard({ ttlMs = 5 * 60 * 1000, maxEntries = 4096, now = Date.now } = {}) {
  const seen = new Map();

  return function claimOsintMessage(message) {
    const id = String(message?.key?.id || '').trim();
    if (!id) return true;

    const currentTime = Number(now());
    for (const [cachedId, seenAt] of seen) {
      if (currentTime - seenAt > ttlMs) seen.delete(cachedId);
    }

    if (seen.has(id)) return false;
    seen.set(id, currentTime);

    while (seen.size > maxEntries) {
      const oldestId = seen.keys().next().value;
      if (oldestId === undefined) break;
      seen.delete(oldestId);
    }
    return true;
  };
}

export default { createOsintMessageGuard };