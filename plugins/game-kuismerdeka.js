import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {

conn.kuismerdeka = conn.kuismerdeka || {}
let id = m.chat

if (id in conn.kuismerdeka)
return conn.reply(
m.chat,
'❗ Masih ada soal belum terjawab di chat ini',
conn.kuismerdeka[id][0]
)

try {

const res = await fetch(
  `${APIs.scrlxrd}/api/game/kuismerdeka?apikey=${APIKeys[APIs.scrlxrd]}`
)

const data = await res.json()

if (!data.status || !data.result)
  throw 'Gagal mengambil soal'

const json = data.result
const bonusLimit = Math.floor(Math.random() * 3) + 1

const caption = `

≡ KUIS MERDEKA

┌─⊷ SOAL
▢ ${json.soal}
▢ Timeout : ${(timeout / 1000).toFixed(2)} detik
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik ${usedPrefix}kmh untuk bantuan
▢ BALAS PESAN INI untuk menjawab
└──────────────
`.trim()

conn.kuismerdeka[id] = [
  await conn.reply(m.chat, caption, m),
  json,
  poin,
  bonusLimit,
  setTimeout(() => {

    if (conn.kuismerdeka[id]) {

      conn.reply(
        m.chat,
        `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
        conn.kuismerdeka[id][0]
      )

      delete conn.kuismerdeka[id]

    }

  }, timeout)
]

} catch (e) {

console.error(e)

conn.reply(
  m.chat,
  '❌ Gagal mengambil soal, coba lagi nanti.',
  m
)

}

}

handler.help = ['kuismerdeka']
handler.tags = ['game']
handler.command = /^kuismerdeka$/i
handler.register = true
handler.group = true

export default handler