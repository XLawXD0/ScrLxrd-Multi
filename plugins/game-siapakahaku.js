import fetch from 'node-fetch'

const timeout = 60000
const poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.siapakahaku = conn.siapakahaku || {}
  let id = m.chat

  if (id in conn.siapakahaku) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal yang belum dijawab di chat ini.',
      conn.siapakahaku[id][0]
    )
  }

  try {

    const res = await fetch(`${APIs.scrlxrd}/api/game/siapakahaku?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()

    if (!data.status) throw 'API Error'

    const json = data.result
    const limit = Math.floor(Math.random() * 3) + 1

    const caption = `
┌─⊷ *SIAPAKAH AKU*
▢ ${json.soal}

▢ Timeout : ${timeout / 1000} detik
▢ Bantuan : ketik *${usedPrefix}who*
▢ Bonus : ${poin} XP
▢ Bonus : ${limit} Limit
▢ Reply pesan ini untuk menjawab
└──────────────
`.trim()

    const msg = await conn.reply(m.chat, caption, m)

    conn.siapakahaku[id] = [
      msg,
      json.jawaban.toLowerCase(),
      poin,
      limit,
      setTimeout(() => {
        if (conn.siapakahaku[id]) {
          conn.reply(
            m.chat,
            `⏰ Waktu habis!\nJawaban: *${json.jawaban}*`,
            msg
          )
          delete conn.siapakahaku[id]
        }
      }, timeout)
    ]

  } catch (e) {
    console.log(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal dari API.', m)
  }
}

handler.help = ['siapakahaku']
handler.tags = ['game']
handler.command = /^siapa(kah)?aku$/i
handler.register = true

export default handler