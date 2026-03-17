import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebaklagu = conn.tebaklagu || {}
  let id = m.chat

  if (id in conn.tebaklagu) {
    return conn.reply(
      m.chat,
      '❗ Masih ada soal tebak lagu yang belum terjawab',
      conn.tebaklagu[id][0]
    )
  }

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebaklagu?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result

    let caption = `
🎵 *TEBAK LAGU*

┌─⊷ *SOAL*
▢ Artis : *${json.artis}*
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ⭐ ${poin} XP
▢ ⚡ 1–3 limit
▢ Ketik *${usedPrefix}hlagu* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    const soalMsg = await conn.reply(m.chat, caption, m)

    await conn.sendFile(m.chat, json.lagu, 'tebaklagu.mp3', '', soalMsg)

    conn.tebaklagu[id] = [
      soalMsg,
      json,
      poin,
      setTimeout(() => {
        if (conn.tebaklagu[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu Habis!*\nJawabannya adalah *${json.judul}*`,
            soalMsg
          )
        }
        delete conn.tebaklagu[id]
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal tebak lagu.', m)
  }
}

handler.help = ['tebaklagu']
handler.tags = ['game']
handler.command = /^tebaklagu$/i
handler.game = true

export default handler