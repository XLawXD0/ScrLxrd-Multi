import fetch from 'node-fetch'

let timeout = 60000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakkata = conn.tebakkata || {}
  let id = m.chat

  if (id in conn.tebakkata) {
    conn.reply(m.chat, '❗ Masih ada soal belum terjawab di chat ini', conn.tebakkata[id][0])
    throw false
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakkata?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw new Error('Gagal mengambil soal')

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const caption = `
≡ *TEBAK KATA*

┌─⊷ *SOAL*
▢ ${json.soal}
▢ Timeout: *${(timeout / 1000).toFixed(0)} detik*
▢ Reward:
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}teka* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    const sent = await conn.reply(m.chat, caption, m)

    conn.tebakkata[id] = [
      sent,
      json,
      { exp: poin, limit: bonusLimit },
      setTimeout(async () => {
        if (conn.tebakkata[id]) {
          await conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${(json.jawaban || '').toUpperCase()}*`,
            conn.tebakkata[id][0]
          )
          delete conn.tebakkata[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    await conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal tebakkata.', m)
  }
}

handler.help = ['tebakkata']
handler.tags = ['game']
handler.command = /^tebakkata$/i
handler.register = true
handler.group = true

export default handler