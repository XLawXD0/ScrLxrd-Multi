import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

const ABCD = ['A', 'B', 'C', 'D']

let handler = async (m, { conn, usedPrefix, command }) => {
  conn.tebakkode = conn.tebakkode || {}
  let id = m.chat

  if (id in conn.tebakkode)
    return conn.reply(
      m.chat,
      '❗ Masih ada soal belum terjawab di chat ini',
      conn.tebakkode[id][0]
    )

  try {
    const res = await fetch(`${APIs.scrlxrd}/api/game/tebakkode?apikey=${APIKeys[APIs.scrlxrd]}`)
    const data = await res.json()
    if (!data.status || !data.result) throw 'Gagal mengambil soal'

    const json = data.result
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    const pilihan = Array.isArray(json.pilihan) ? json.pilihan.slice(0, 4) : []
    if (pilihan.length < 4) throw 'Pilihan tidak lengkap (butuh 4 opsi)'

    const opsiText = pilihan
      .map((v, i) => `▢ ${ABCD[i]}. ${v}`)
      .join('\n')

    const caption = `
≡ *TEBAK KODE* (${(json.bahasa || 'Code').toUpperCase()})

┌─⊷ *SOAL*
${json.soal}

${opsiText}

▢ Timeout : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hcode* untuk bantuan
▢ Jawab dengan: *A/B/C/D*
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    conn.tebakkode[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebakkode[id]) {
          conn.reply(
            m.chat,
            `⏰ *Waktu habis!*\nJawabannya: *${json.jawaban}*\n\n${json.deskripsi || ''}`.trim(),
            conn.tebakkode[id][0]
          )
          delete conn.tebakkode[id]
        }
      }, timeout)
    ]
  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
  }
}

handler.help = ['tebakkode']
handler.tags = ['game']
handler.command = /^tebakkode$/i
handler.group = true
handler.register = true

export default handler