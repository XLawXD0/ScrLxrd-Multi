import fetch from 'node-fetch'

let timeout = 120000
let exp = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebaklirik = conn.tebaklirik || {}
  let id = m.chat

  if (id in conn.tebaklirik) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebaklirik[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebaklirik?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const caption = `
≡ *TEBAK LIRIK*

┌─⊷ *SOAL*
▢ ${json.question}
▢ Timeout: *${(timeout / 1000).toFixed(0)} detik*
▢ Reward:
▢ ✨ ${exp} XP
▢ ⚡ Limit random (1–3)
▢ Ketik *${usedPrefix}hlirik* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebaklirik[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      exp,
      setTimeout(() => {
        if (conn.tebaklirik[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.answer}*`,
            conn.tebaklirik[id][0]
          )
        }
        delete conn.tebaklirik[id]
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal tebak lirik.', m)
  }
}

handler.help = ['tebaklirik']
handler.tags = ['game']
handler.command = /^tebaklirik$/i
handler.group = true
handler.game = true

/*
- Script : ScrLxrd MD V1
* Type : Plugin Esm
* Sumber : https://whatsapp.com/channel/0029VbC2j8JJ3juxhzZB5H2w
* Author : XLaw XD
*/

export default handler