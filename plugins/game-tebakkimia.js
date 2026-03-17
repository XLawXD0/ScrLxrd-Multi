import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.tebakkimia = conn.tebakkimia || {}
  let id = m.chat

  if (id in conn.tebakkimia)
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebakkimia[id][0]
    )

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakkimia?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result // { nama, lambang }
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const caption = `
≡ *TEBAK KIMIA*

┌─⊷ *SOAL*
▢ Tebak *NAMA* unsur dari lambang berikut:
▢ Lambang: *${json.lambang}*
▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hkim* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakkimia[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebakkimia[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya adalah *${json.nama}* ( ${json.lambang} )`,
            conn.tebakkimia[id][0]
          )
          delete conn.tebakkimia[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebakkimia']
handler.tags = ['game']
handler.command = /^tebakkimia$/i
handler.group = true
handler.register = true

export default handler