import axios from 'axios'

let timeout = 60000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
conn.caklontong = conn.caklontong || {}
let id = m.chat

if (id in conn.caklontong)
return conn.reply(
m.chat,
'Masih ada soal belum terjawab di chat ini',
conn.caklontong[id][0]
)

try {

const { data } = await axios.get(
  `${APIs.scrlxrd}/api/game/caklontong?apikey=${APIKeys[APIs.scrlxrd]}`
)

if (!data?.status || !data?.result)
  throw new Error('Gagal mengambil soal')

const json = data.result

const caption = `

${json.soal}

┌─⊷ SOAL
▢ Timeout ${(timeout / 1000).toFixed(2)} detik
▢ Ketik ${usedPrefix}calo untuk bantuan
▢ Bonus: ${poin} money
▢ Balas / reply soal ini untuk menjawab
└──────────────
`.trim()

const sentMsg = await conn.reply(m.chat, caption, m)

conn.caklontong[id] = [
  sentMsg,
  json,
  poin,
  setTimeout(async () => {
    if (!conn.caklontong[id]) return

    await conn.reply(
      m.chat,
      `⏰ Waktu habis!\nJawabannya adalah *${json.jawaban}*\n${json.deskripsi || ''}`.trim(),
      conn.caklontong[id][0]
    )

    delete conn.caklontong[id]

  }, timeout)
]

} catch (e) {
console.error('CAKLONTONG ERROR:', e)
conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
}
}

handler.help = ['caklontong']
handler.tags = ['game']
handler.command = /^caklontong/i
handler.register = true

export default handler