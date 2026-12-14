import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "adventure":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].darahuser < 1) return replyV1('Kamu Lemah, Silahkan Sembuhkan Menggunakan Ramuan/Makanan\\n\\nKetik _.heal_')
      if (global.db.erpg[m.sender].stamina < 1) return replyV1(\`Kamu Lemah, stamina kamu \${global.db.erpg[m.sender].stamina}%\\n\\nKetik _.heal_\`)
      var tuju = args.join(" ")
      let obj = ["villager", "zombie", "ghasts", "wither", "skeleton", "wolves"]
      let obje = await pickRandom(obj)
      let kayu = await randomNomor(15)
      let besi = await randomNomor(10)
      let rank = await randomNomor(100)
      let saldo = await randomNomor(2000)
      let perak = await randomNomor(10)
      let emerald = await randomNomor(5)
      let mythic = await randomNomor(7)
      let uncommon = await randomNomor(15)
      let common = await randomNomor(10)
      let diamond = await randomNomor(5)
      let legendary = await randomNomor(3)
      if (tuju === "savanah") {
        global.db.erpg[m.sender].darahuser -= 20
        let thumbadv = "https://telegra.ph/file/1b27b199f440cd69be0aa.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -20*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
      } else if (tuju === "dessert") {
        global.db.erpg[m.sender].darahuser -= 20
        let thumbadv = "https://telegra.ph/file/760e27568c0b2ccf07231.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -20*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
      } else if (tuju === "boreal forest") {
        global.db.erpg[m.sender].darahuser -= 20
        let thumbadv = "https://telegra.ph/file/1a528cf0c7e1eb0e74976.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -20*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
      } else if (tuju === "tropical forest") {
        global.db.erpg[m.sender].darahuser -= 20
        let thumbadv = "https://telegra.ph/file/bbc4d8eb053479d69e5f7.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -20*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
      } else if (tuju === "underground") {
        global.db.erpg[m.sender].darahuser -= 30
        let thumbadv = "https://telegra.ph/file/b7f11f5383cc421ff0ce8-93abbbb8e9f5ca6dc2.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -30*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
      } else if (tuju === "shadownland") {
        global.db.erpg[m.sender].darahuser -= 40
        let thumbadv = "https://telegra.ph/file/e70bbe68c4bad74b43311-006005796ede87da36.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -40*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
      } else if (tuju === "dragons peak") {
        global.db.erpg[m.sender].darahuser -= 55
        let thumbadv = "https://telegra.ph/file/514c00efd64770a6f9a0c-b16de076ca5d6870c0.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Mythic: \${mythic}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -55*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
        global.db.erpg[m.sender].mythic += mythic
      } else if (tuju === "dark abyss") {
        global.db.erpg[m.sender].darahuser -= 70
        let thumbadv = "https://telegra.ph/file/e46f1188841f2e285e5dc-b6e1799986b286d808.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Besi: \${besi}
  \${vircion} • Mythic: \${mythic}
  \${vircion} • Uncommon: \${uncommon}
  \${vircion} • Common: \${common}
  \${vircion} • Legendary: \${legendary}
  \${vircion} • Diamond: \${diamond}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -70*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
        global.db.erpg[m.sender].mythic += mythic
        global.db.erpg[m.sender].uncommon += uncommon
        global.db.erpg[m.sender].common += common
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].diamond += diamond
        global.db.erpg[m.sender].legendary += legendary
      } else if (tuju === "sacred altar") {
        global.db.erpg[m.sender].darahuser -= 70
        let thumbadv = "https://telegra.ph/file/2ffa90f11d36532a7b698-8dc80a97f65d8846a2.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Besi: \${besi}
  \${vircion} • Mythic: \${mythic}
  \${vircion} • Uncommon: \${uncommon}
  \${vircion} • Common: \${common}
  \${vircion} • Legendary: \${legendary}
  \${vircion} • Diamond: \${diamond}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -70*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
        global.db.erpg[m.sender].mythic += mythic
        global.db.erpg[m.sender].uncommon += uncommon
        global.db.erpg[m.sender].common += common
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].diamond += diamond
        global.db.erpg[m.sender].legendary += legendary
      } else if (tuju === "infinity gate") {
        global.db.erpg[m.sender].darahuser -= 97
        let thumbadv = "https://telegra.ph/file/9468ed2e8c321ae27c92f-c32f8bf1a3394ea80e.jpg"
        let {
          key
        } = await conn.sendMessage(m.chat, {
          text: 'Berpetualang, Mohon Tunggu...'
        }, {
          quoted: qtoko
        })
        await sleep(3000)
        await conn.sendMessage(m.chat, {
          text: \`Kamu bertemu dengan \${obje}\`,
          edit: key
        });
        await sleep(5000)
        await conn.sendMessage(m.chat, {
          text: \`Menjelajah...\`,
          edit: key
        });
        await sleep(3000)
        let adv = \`---------- » *ADVENTURE* « ----------

*📍 \${text}*
  \${vircion} • Kayu: \${kayu}
  \${vircion} • Besi: \${besi}
  \${vircion} • Rank: \${rank}
  \${vircion} • Emerald: \${emerald}
  \${vircion} • Perak: \${perak}
  \${vircion} • Besi: \${besi}
  \${vircion} • Mythic: \${mythic}
  \${vircion} • Uncommon: \${uncommon}
  \${vircion} • Common: \${common}
  \${vircion} • Legendary: \${legendary}
  \${vircion} • Diamond: \${diamond}
  \${vircion} • Uang: Rp \${saldo}

*Stamina berkurang -97*\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
        global.db.erpg[m.sender].kayu += kayu
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].rank += rank
        db.users[m.sender].saldo += saldo
        global.db.erpg[m.sender].emerald += emerald
        global.db.erpg[m.sender].perak += perak
        global.db.erpg[m.sender].mythic += mythic
        global.db.erpg[m.sender].uncommon += uncommon
        global.db.erpg[m.sender].common += common
        global.db.erpg[m.sender].besi += besi
        global.db.erpg[m.sender].diamond += diamond
        global.db.erpg[m.sender].legendary += legendary
      } else {
        let thumbadv = "https://telegra.ph/file/6b9482a4ed6bd79c7a03e.jpg"
        let adv = \`---------- » *ADVENTURE* « ----------

*Pilih Lokasi Jelajahmu📍*
  \${vircion} • savanah
  \${vircion} • dessert
  \${vircion} • boreal forest
  \${vircion} • tropical forest
  \${vircion} • underground
  \${vircion} • shadownland
  \${vircion} • dragons peak
  \${vircion} • dark abyss (High)
  \${vircion} • sacred altar (High)
  \${vircion} • infinity gate (High)

*Contoh:*
.adventure dragons peak\`
        await conn.sendMessage(m.chat, {
          text: adv,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - ADVENTURE",
              body: 'Adventure exploring the world',
              thumbnailUrl: thumbadv,
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:adventure",
  commands: ["adventure"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
