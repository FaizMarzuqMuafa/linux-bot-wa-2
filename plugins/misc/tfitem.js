import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tfitem":
{

if (isPremium) return replyV1(\`User Premium Tidak Dapat Mentransfer.\`);

    try {
        if (!text) return replyV1(\`Format: \${command}transfer [saldo/limit/glimit] [@tag/nomor] [jumlah]\\nContoh: \${command}transfer limit @628123456789 1000\`);

        const args = text.split(' ');
        if (args.length < 3) return replyV1(\`Format salah!\\nGunakan: \${command}transfer [jenis] [target] [jumlah]\`);

        const tfType = args[0].toLowerCase();
        const target = args[1];
        const nominal = args[2];

        if (!target) return replyV1(\`Tag/Masukkan Nomor Target\\nContoh: \${command}\${args[0]} @tag/628123456789 1000\`);

        if (isNaN(nominal)) return replyV1('Nominal harus berupa angka!');
        const amount = parseInt(nominal);
        if (amount <= 0) return replyV1('Jumlah transfer harus lebih dari 0!');

        const maxTransfer = 1000000;
        if (amount > maxTransfer) return replyV1(\`Maksimal transfer adalah Rp. \${toRupiah(maxTransfer)}\`);

        const receiver = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        if (!db.users[receiver]) return replyV1('Penerima tidak terdaftar!');

        if (!db.users[m.sender]) db.users[m.sender] = {};
        if (!db.users[receiver]) db.users[receiver] = {};

        switch (tfType) {
            case 'saldo': {

        if (typeof db.users[m.sender].saldo === 'undefined') db.users[m.sender].saldo = 0;
                if (typeof db.users[receiver].saldo === 'undefined') db.users[receiver].saldo = 0;

                const senderBalance = db.users[m.sender].saldo;
                if (senderBalance < amount) return replyV1(\`Saldo tidak cukup! Saldo Anda: Rp. \${toRupiah(senderBalance)}\`);

                db.users[m.sender].saldo -= amount;
                db.users[receiver].saldo += amount;

                return conn.sendMessage(m.chat, {
    text: \`✅ *TRANSFER SALDO BERHASIL*\\n\\n\` +
        \`• Pengirim: @\${m.sender.split('@')[0]}\\n\` +
        \`• Penerima: @\${receiver.split('@')[0]}\\n\` +
        \`• Jumlah: Rp. \${toRupiah(amount)}\\n\` +
        \`• Saldo Anda: Rp. \${toRupiah(db.users[m.sender].saldo)}\`,
    mentions: [m.sender, receiver]
}, { quoted: m });
            }

            case 'limit': {

        if (typeof db.users[m.sender].limit === 'undefined') db.users[m.sender].limit = 0;
                if (typeof db.users[receiver].limit === 'undefined') db.users[receiver].limit = 0;

                const senderLimit = db.users[m.sender].limit;
                if (senderLimit < amount) return replyV1(\`Limit tidak cukup! Limit Anda: \${senderLimit}\`);

                db.users[m.sender].limit -= amount;
                db.users[receiver].limit += amount;

                return conn.sendMessage(m.chat, {
    text: \`✅ *TRANSFER LIMIT BERHASIL*\\n\\n\` +
        \`• Pengirim: @\${m.sender.split('@')[0]}\\n\` +
        \`• Penerima: @\${receiver.split('@')[0]}\\n\` +
        \`• Jumlah: \${amount} limit\\n\` +
        \`• Limit Anda: \${db.users[m.sender].limit}\`,
    mentions: [m.sender, receiver]
}, { quoted: m });
            }

            case 'limitgame':
            case 'gamelimit':
            case 'glimit': {

        if (typeof db.users[m.sender].glimit === 'undefined') db.users[m.sender].glimit = 0;
                if (typeof db.users[receiver].glimit === 'undefined') db.users[receiver].glimit = 0;

                const senderGLimit = db.users[m.sender].glimit;
                if (senderGLimit < amount) return replyV1(\`Game limit tidak cukup! Limit Anda: \${senderGLimit}\`);

                db.users[m.sender].glimit -= amount;
                db.users[receiver].glimit += amount;

                return conn.sendMessage(m.chat, {
    text: \`✅ *TRANSFER GAME LIMIT BERHASIL*\\n\\n\` +
        \`• Pengirim: @\${m.sender.split('@')[0]}\\n\` +
        \`• Penerima: @\${receiver.split('@')[0]}\\n\` +
        \`• Jumlah: \${amount} game limit\\n\` +
        \`• Game Limit Anda: \${db.users[m.sender].glimit}\`,
    mentions: [m.sender, receiver]
}, { quoted: m });
            }

            default:
                return replyV1(\`Jenis Transfer Tidak Valid\\n\\n\` +
                    \`Tersedia:\\n\` +
                    \`• saldo\\n\` +
                    \`• limit\\n\` +
                    \`• glimit\\n\\n\` +
                    \`Contoh: \${command} limit @tag 1000\`);
        }
    } catch (err) {
        console.error('Transfer Error:', err);
        return replyV1('Terjadi kesalahan saat memproses transfer!');
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tfitem",
  commands: ["tfitem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
