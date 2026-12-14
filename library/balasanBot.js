

function angkaJid(jid) {
  return String(jid || '').split(':')[0].split('@')[0];
}

export function membalasPesanBot(conn, m) {
  const kutipan = m?.quoted;
  if (!kutipan) return false;
  if (kutipan.fromMe === true) return true;

  const pengirimKutipan = angkaJid(kutipan.sender || m?.msg?.contextInfo?.participant);
  if (!pengirimKutipan) return false;
  const nomorBot = [conn?.user?.id, conn?.user?.lid].map(angkaJid).filter(Boolean);
  return nomorBot.includes(pengirimKutipan);
}
