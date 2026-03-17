import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.game = conn.game || {}
  let id = 'tebakgambar-' + m.chat

  if (id in conn.game)
    return conn.reply(m.chat, '❗ Masih ada soal belum terjawab di chat ini', conn.game[id][0])

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakgambar?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw new Error('Gagal mengambil soal')

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const caption = `
≡ *TEBAK GAMBAR*

┌─⊷ *SOAL*
▢ Deskripsi: *${json.deskripsi}*
▢ Timeout: *${(timeout / 1000).toFixed(0)} detik*
▢ Reward:
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hgamb* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    const sent = await conn.sendMessage(
      m.chat,
      {
        image: { url: json.img },
        fileName: 'tebakgambar.jpg',
        mimetype: 'image/jpeg',
        caption
      },
      { quoted: m }
    )

    conn.game[id] = [
      sent,
      json,
      { exp: poin, limit: bonusLimit },
      setTimeout(async () => {
        if (conn.game[id]) {
          await conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${(json.jawaban || '').toUpperCase()}*`,
            conn.game[id][0]
          )
          delete conn.game[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    await conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal tebak gambar.', m)
  }
}

handler.help = ['tebakgambar']
handler.tags = ['game']
handler.command = /^tebakgambar$/i
handler.onlyprem = true
handler.game = true

export default handler