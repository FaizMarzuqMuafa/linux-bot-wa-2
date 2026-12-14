import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "anonymouschat":
{
    const action = (args[0] || 'start').toLowerCase()
    switch (action) {
        case 'start':
            await startAnonymous(conn, m.chat)
            break
        case 'stop':
            await stopAnonymous(conn, m.chat)
            break
        case 'status': {
            const partner = anonymousSessions.get(m.chat)
            if (partner) {
                await conn.sendMessage(m.chat, {
                    text: '🟢 Kamu sedang terhubung dengan pasangan anonymous.'
                })
            } else if (anonymousQueue.includes(m.chat)) {
                await conn.sendMessage(m.chat, {
                    text: '⏳ Kamu sedang menunggu pasangan.'
                })
            } else {
                await conn.sendMessage(m.chat, {
                    text: '⚪ Kamu tidak sedang menggunakan anonymous chat.'
                })
            }
            break
        }
        default:
            await conn.sendMessage(m.chat, {
                text:
\`
\\\`ANONYMOUS CHAT\\\`
 ⪩ .anon start
 ⪩ .anon stop
 ⪩ .anon status
\`
            })
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:anonymouschat",
  commands: ["anonymouschat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
