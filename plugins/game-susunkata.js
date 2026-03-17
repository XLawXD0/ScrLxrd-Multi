import fetch from 'node-fetch'

let timeout = 180000
let money = 5000

let handler = async (m, { conn, usedPrefix }) => {
  conn.susunkata = conn.susunkata || {}
  let id = m.chat

  if (id in conn.susunkata) {
    return conn.reply(
      m.chat,
      '❗ *Masih ada soal yang belum terjawab di chat ini*',
      conn.susunkata[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/susunkata?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw new Error('Gagal mengambil soal')

    const json = data.result

    let caption = `
┌─⊷ *SOAL SUSUN KATA*
▢ Soal : *${json.soal}*
▢ Tipe : *${json.tipe}*
▢ Timeout *${(timeout / 1000).toFixed(0)} detik*
▢ Ketik ${usedPrefix}suska untuk bantuan
▢ Bonus: ${money} money
▢ Bonus Limit: random 1–3
▢ *Balas / reply soal ini untuk menjawab*
└──────────────
    `.trim()

    const sentMsg = await conn.reply(m.chat, caption, m)

    conn.susunkata[id] = [
      sentMsg,
      json,
      money,
      setTimeout(async () => {
        if (conn.susunkata[id]) {
          await conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
            sentMsg
          )
          delete conn.susunkata[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['susunkata']
handler.tags = ['game']
handler.command = /^(susunkata|sskata)$/i
handler.group = true
handler.register = true

export default handler