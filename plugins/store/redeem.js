import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "redeem":
{

db.redeem = db.redeem || {
        isRedeem: false,
        code: "",
        user: [],
        maxRedeem: 0
      }
      if (!db.redeem.isRedeem) return replyV1('Tidak ada redeem yang di berikan')
      if (!text) return replyV1('Masukan kode!')
      if (db.redeem.isRedeem) {
        let code = text.toLowerCase()
        let redeem = db.redeem.code.toLowerCase()
        if (code !== redeem) return replyV1('Kode kamu gak valid!')
        if (db.redeem.maxRedeem < 1) return replyV1('Kode udah abiss cokk')
        if (db.redeem.user.includes(m.sender)) return replyV1('Kamu sudah claim kode ini!')
        let uang = await randomNomor(100000, 3000000)
        let expgt = await randomNomor(3000, 8000)
        let limiter = await randomNomor(1000, 5000)
        let glimiter = await randomNomor(1000, 7000)
        db.redeem.user.push(m.sender)
        db.redeem.maxRedeem -= 1
        db.users[m.sender].saldo += uang
        db.users[m.sender].exp += expgt
        db.users[m.sender].limit += limiter
        db.users[m.sender].glimit += glimiter
        let teks = \`*CONGRATULATION 🥳*

*Kamu Mendapatkan* :
-  Rp \${toRupiah(uang)} Balance
-  \${expgt} Exp
-  \${limiter} Limit
-  \${glimiter} Game Limit\`
        await replyV1(teks)
        if (db.redeem.maxRedeem < 1) {
          const exhaustedRedeemCode = db.redeem.code;
          setTimeout(() => {
            try {
              if (db.redeem && db.redeem.code === exhaustedRedeemCode && Number(db.redeem.maxRedeem) < 1) {
                delete db.redeem;
                saveDB(global.db);
              }
            } catch (cleanupError) {
              console.error('[REDEEM CLEANUP]', cleanupError?.message || cleanupError);
            }
          }, 10 * 60 * 1000);
        }
      } else {
        await replyV1("*Gak ada redeem yang di berikan 😓*")
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:redeem",
  commands: ["redeem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
