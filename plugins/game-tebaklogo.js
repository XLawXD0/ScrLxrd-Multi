import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebaklogo = conn.tebaklogo || {}
  let id = m.chat

  if (id in conn.tebaklogo) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal tebak logo yang belum terjawab',
      conn.tebaklogo[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebaklogo?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result

    let caption = `
🧩 *TEBAK LOGO*

┌─⊷ *SOAL*
▢ Petunjuk : *${json.deskripsi || '-'}*
▢ Timeout  : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward   :
▢ ⭐ ${poin} XP
▢ ⚡ 1–3 limit
▢ Ketik *${usedPrefix}hlogo* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebaklogo[id] = [
      await conn.sendFile(m.chat, json.img, 'tebaklogo.jpg', caption, m),
      json,
      poin,
      setTimeout(() => {
        if (conn.tebaklogo[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${json.jawaban}*`,
            conn.tebaklogo[id][0]
          )
        }
        delete conn.tebaklogo[id]
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal tebak logo.', m)
  }
}

handler.help = ['tebaklogo']
handler.tags = ['game']
handler.command = /^tebaklogo$/i
handler.game = true

export default handler