import fetch from 'node-fetch'

let timeout = 120000
let exp = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakkpop = conn.tebakkpop || {}
  let id = m.chat

  if (id in conn.tebakkpop) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebakkpop[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakpop?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const caption = `
≡ *TEBAK K-POP*

┌─⊷ *SOAL*
▢ ${json.deskripsi}
▢ Timeout: *${(timeout / 1000).toFixed(0)} detik*
▢ Reward:
▢ ✨ ${exp} XP
▢ ⚡ Limit random (1–3)
▢ Ketik *${usedPrefix}hkpop* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakkpop[id] = [
      await conn.sendFile(
        m.chat,
        json.img,
        'tebakkpop.jpg',
        caption,
        m
      ),
      json,
      exp,
      setTimeout(() => {
        if (conn.tebakkpop[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.tebakkpop[id][0]
          )
        }
        delete conn.tebakkpop[id]
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal tebak K-Pop.', m)
  }
}

handler.help = ['tebakkpop']
handler.tags = ['game']
handler.command = /^tebakkpop$/i
handler.group = true
handler.game = true

export default handler