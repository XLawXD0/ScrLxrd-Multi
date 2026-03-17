import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.tebakjkt48 = conn.tebakjkt48 || {}
  let id = m.chat

  if (id in conn.tebakjkt48)
    return conn.reply(m.chat, '❗ Masih ada soal belum terjawab di chat ini', conn.tebakjkt48[id][0])

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakjkt48?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const caption = `
≡ *TEBAK JKT48*

┌─⊷ *SOAL*
▢ Siapakah ini?
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hjkt* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakjkt48[id] = [
      await conn.sendFile(m.chat, json.img, 'tebakjkt48.jpg', caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebakjkt48[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.tebakjkt48[id][0]
          )
          delete conn.tebakjkt48[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebakjkt48']
handler.tags = ['game']
handler.command = /^tebakjkt48$/i
handler.register = true
handler.group = true

export default handler