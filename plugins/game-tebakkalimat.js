import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.tebakkalimat = conn.tebakkalimat || {}
  let id = m.chat

  if (id in conn.tebakkalimat)
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebakkalimat[id][0]
    )

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakkalimat?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const caption = `
≡ *TEBAK KALIMAT*

┌─⊷ *SOAL*
▢ Lengkapi kalimat berikut:
▢ *"${json.soal}"*
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hkal* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakkalimat[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebakkalimat[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.tebakkalimat[id][0]
          )
          delete conn.tebakkalimat[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebakkalimat']
handler.tags = ['game']
handler.command = /^tebakkalimat$/i
handler.group = true
handler.register = true

export default handler