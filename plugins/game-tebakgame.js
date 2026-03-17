import fetch from 'node-fetch'

const timeout = 120000
const poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakgames = conn.tebakgames || {}
  let id = m.chat

  if (id in conn.tebakgames) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebakgames[id][0]
    )
  }

  try {

    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakgame?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()

    if (!data.status) throw 'API Error'

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1
    const jawaban = (json.jawaban || '').toLowerCase()

    const caption = `
≡ *TEBAK GAME*

┌─⊷ *SOAL*
▢ Logo apakah ini?
▢ Timeout : ${timeout / 1000} detik
▢ Reward
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} Limit
▢ Bantuan : ketik *${usedPrefix}hgame*
▢ Reply gambar ini untuk menjawab
└──────────────
`.trim()

    const msg = await conn.sendFile(
      m.chat,
      json.img,
      'logo.jpg',
      caption,
      m
    )

    conn.tebakgames[id] = [
      msg,
      jawaban,
      { exp: poin, limit: bonusLimit },
      setTimeout(() => {
        if (conn.tebakgames[id]) {
          conn.reply(
            m.chat,
            `⏰ Waktu habis!\nJawaban: *${json.jawaban}*`,
            msg
          )
          delete conn.tebakgames[id]
        }
      }, timeout)
    ]

  } catch (e) {
    console.log(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal dari API.', m)
  }
}

handler.help = ['tebakgame']
handler.tags = ['game']
handler.command = /^tebakgame$/i
handler.register = true
handler.group = true

export default handler