import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999
let bonusLimit = 2

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.game = conn.game || {}
  let id = 'tebaktebakan-' + m.chat

  if (id in conn.game)
    return conn.reply(m.chat, '❗ Masih ada soal belum terjawab di chat ini', conn.game[id][0])

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebaktebakan?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()

    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result

    const caption = `
≡ *TEBAK TEBAKAN*

┌─⊷ *SOAL*
▢ ${json.soal}
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hkan* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.game[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.game[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.game[id][0]
          )
          delete conn.game[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebaktebakan']
handler.tags = ['game']
handler.command = /^tebaktebakan$/i
handler.game = true

export default handler