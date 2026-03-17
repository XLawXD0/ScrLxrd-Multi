import fetch from 'node-fetch'

let timeout = 100000
let rewardMoney = 5000
let rewardExp = 5000

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakepep = conn.tebakepep || {}
  let id = m.chat

  if (id in conn.tebakepep) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal tebak hero Free Fire yang belum terjawab di chat ini.',
      conn.tebakepep[id][0]
    )
  }

  try {
    let res = await fetch(`${APIs.scrlxrd}/api/game/tebakepep?apikey=${APIKeys[APIs.scrlxrd]}`)
    let data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal tebakepep'

    let json = data.result
    let bonusLimit = Math.floor(Math.random() * 3) + 1

    let caption = `
≡ *TEBAK HERO FREE FIRE*

┌─⊷ *SOAL*
▢ Deskripsi: *${json.deskripsi}*
▢ Timeout: *${(timeout / 1000).toFixed(0)} detik*
▢ Reward:
▢ 💰 ${rewardMoney} money
▢ ⚡ ${bonusLimit} limit
▢ ✨ ${rewardExp} exp
▢ Ketik *${usedPrefix}epec* untuk clue
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    const sent = await conn.sendFile(
      m.chat,
      json.img,
      'tebakepep.png',
      caption,
      m
    )

    conn.tebakepep[id] = [
      sent,
      json,
      { money: rewardMoney, exp: rewardExp, limit: bonusLimit },
      setTimeout(async () => {
        if (conn.tebakepep[id]) {
          await conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${(json.jawaban || '').toUpperCase()}*`,
            conn.tebakepep[id][0]
          )
          delete conn.tebakepep[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    return conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal.', m)
  }
}

handler.help = ['tebakepep']
handler.tags = ['game']
handler.command = /^tebak(epep|ff)$/i
handler.group = true
handler.register = true

export default handler