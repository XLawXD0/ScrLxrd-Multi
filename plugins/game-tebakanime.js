import fetch from 'node-fetch'

let timeout = 120000
let poin = 500

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakanime = conn.tebakanime || {}
  let id = m.chat

  if (id in conn.tebakanime) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal yang belum terjawab di chat ini',
      conn.tebakanime[id][0]
    )
  }

  try {
    let res = await fetch(`${APIs.scrlxrd}/api/game/tebakanime?apikey=${APIKeys[APIs.scrlxrd]}`)
    let json = await res.json()

    if (!json.status || !json.result) throw 'Gagal mengambil soal'
    let soal = json.result

    let caption = `
┌─⊷ *SOAL TEBAK ANIME*
▢ Timeout *${(timeout / 1000).toFixed(0)} detik*
▢ Ketik ${usedPrefix}wa untuk bantuan
▢ Bonus: ${poin} XP
▢ Bonus Limit: random 1–3
▢ *Balas / reply soal ini untuk menjawab*
└──────────────
    `.trim()

    conn.tebakanime[id] = [
      await conn.sendFile(
        m.chat,
        soal.image,
        'tebakanime.jpg',
        caption,
        m
      ),
      soal,
      poin,
      setTimeout(async () => {
        if (conn.tebakanime[id]) {
          await conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${soal.answer}*`,
            conn.tebakanime[id][0]
          )
          delete conn.tebakanime[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebakanime']
handler.tags = ['game']
handler.command = /^tebakanime$/i
handler.group = true

export default handler