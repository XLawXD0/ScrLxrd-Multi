import fetch from 'node-fetch'

let timeout = 120000
let poin = 500

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakbendera = conn.tebakbendera || {}
  let id = m.chat

  if (id in conn.tebakbendera) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal yang belum terjawab di chat ini',
      conn.tebakbendera[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakbendera?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw new Error('Gagal mengambil soal')

    const json = data.result
    const bendera = json.bendera || '🏳️'

    let caption = `
┌─⊷ *SOAL TEBAK BENDERA*
▢ ${bendera}
▢ Bendera apakah ini?
▢ Timeout *${(timeout / 1000).toFixed(0)} detik*
▢ Ketik ${usedPrefix}tebe untuk bantuan
▢ Bonus: ${poin} XP
▢ Bonus Limit: random 1–3
▢ *Balas / reply soal ini untuk menjawab*
└──────────────
    `.trim()

    const sent = await conn.reply(m.chat, caption, m)

    conn.tebakbendera[id] = [
      sent,
      json,
      poin,
      setTimeout(async () => {
        if (conn.tebakbendera[id]) {
          const ans = (json.jawaban || json.name || '').toString()
          await conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${ans}*`,
            conn.tebakbendera[id][0]
          )
          delete conn.tebakbendera[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    await conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal.', m)
  }
}

handler.help = ['tebakbendera']
handler.tags = ['game']
handler.command = /^tebakbendera$/i
handler.register = true

export default handler