import axios from 'axios'

let timeout = 60000
let winScore = 4999

let handler = async (m, { conn, usedPrefix }) => {
conn.family100 = conn.family100 || {}
let id = m.chat

if (id in conn.family100)
return conn.reply(
m.chat,
'❗ Masih ada soal Family100 yang belum selesai',
conn.family100[id][0]
)

try {

const { data } = await axios.get(
  `${APIs.scrlxrd}/api/game/family100?apikey=${APIKeys[APIs.scrlxrd]}`
)

if (!data.status || !data.result)
  throw 'Gagal mengambil soal'

let json = data.result

let caption = `

┌─⊷ SOAL
▢ Family100
▢ Timeout ${(timeout / 1000).toFixed(0)} detik
▢ Bonus: +${winScore} XP / jawaban
▢ Balas / reply soal ini untuk menjawab
└──────────────

Soal: ${json.soal}
Terdapat: ${json.jawaban.length} jawaban
`.trim()

let msg = await m.reply(caption)

conn.family100[id] = [
  msg,
  json,
  Array.from(json.jawaban, () => false),
  winScore,
  setTimeout(async () => {

    if (!conn.family100[id]) return

    let jawaban = json.jawaban
      .map((v, i) => `(${i + 1}) ${v}`)
      .join('\n')

    await conn.reply(
      m.chat,
      `⏰ *WAKTU HABIS!*\n\n*Jawaban:*\n${jawaban}`,
      msg
    )

    delete conn.family100[id]

  }, timeout)
]

} catch (e) {
console.error(e)
conn.reply(m.chat, '❌ Gagal mengambil soal.', m)
}
}

handler.help = ['family100']
handler.tags = ['game']
handler.command = /^family100$/i
handler.onlyprem = true
handler.game = true

export default handler