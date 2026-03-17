import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999
let bonusLimit = 2

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.tekateki = conn.tekateki || {}
  let id = m.chat

  if (id in conn.tekateki)
    return conn.reply(m.chat, '❗ Masih ada soal belum terjawab di chat ini', conn.tekateki[id][0])

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tekateki?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result

    const caption = `
≡ *TEKA TEKI*

┌─⊷ *SOAL*
▢ ${json.pertanyaan}
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}htek* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tekateki[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tekateki[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.tekateki[id][0]
          )
          delete conn.tekateki[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal teka-teki, coba lagi nanti.', m)
  }
}

handler.help = ['tekateki']
handler.tags = ['game']
handler.command = /^tekateki$/i
handler.register = true

export default handler