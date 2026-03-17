import fetch from 'node-fetch'

let timeout = 100000
let money = 1000

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakml = conn.tebakml || {}
  let id = m.chat

  if (id in conn.tebakml) {
    conn.reply(
      m.chat,
      '❗ Masih ada soal tebak ML yang belum terjawab',
      conn.tebakml[id][0]
    )
    throw false
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakml?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1 // 1–3

    const caption = `
≡ *TEBAK HERO MOBILE LEGENDS*

┌─⊷ *SOAL*
▢ Deskripsi : *${json.deskripsi}*
▢ Timeout   : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ 💰 ${money} money
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}tml* untuk hint
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakml[id] = [
      await conn.sendMessage(
        m.chat,
        {
          image: { url: json.fullimg },
          caption
        },
        { quoted: m }
      ),
      json,
      money,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebakml[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban.toUpperCase()}*`,
            conn.tebakml[id][0]
          )
          delete conn.tebakml[id]
        }
      }, timeout)
    ]

  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal tebak ML.', m)
  }
}

handler.help = ['tebakml']
handler.tags = ['game']
handler.command = /^tebakml$/i
handler.group = true
handler.register = true

/*
- Script : ScrLxrd MD V1
* Type : Plugin Esm
* Sumber : https://whatsapp.com/channel/0029VbC2j8JJ3juxhzZB5H2w
* Author : XLaw XD
*/

export default handler