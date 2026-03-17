import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, usedPrefix }) => {
conn.asahotak = conn.asahotak || {}
let id = m.chat

if (id in conn.asahotak)
return conn.reply(
m.chat,
'❗ Masih ada soal belum terjawab di chat ini',
conn.asahotak[id][0]
)

try {

const res = await fetch(
  `${APIs.scrlxrd}/api/game/asahotak?apikey=${APIKeys[APIs.scrlxrd]}`
)

const data = await res.json()

if (!data.status || !data.result)
  throw 'Gagal mengambil soal'

const json = data.result
const bonusLimit = Math.floor(Math.random() * 3) + 1

const caption = `

≡ ASAH OTAK

┌─⊷ SOAL
▢ ${json.soal}
▢ Timeout : ${(timeout / 1000).toFixed(2)} detik
▢ Reward :
▢ ✨ ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik ${usedPrefix}aoh untuk bantuan
▢ BALAS PESAN INI untuk menjawab
└──────────────
`.trim()

conn.asahotak[id] = [
  await conn.reply(m.chat, caption, m),
  json,
  poin,
  bonusLimit,
  setTimeout(() => {
    if (conn.asahotak[id]) {
      conn.reply(
        m.chat,
        `⏰ *Waktu habis!*\nJawabannya adalah *${json.jawaban}*`,
        conn.asahotak[id][0]
      )
      delete conn.asahotak[id]
    }
  }, timeout)
]

} catch (e) {
console.error(e)
conn.reply(m.chat, '❌ Gagal mengambil soal, coba lagi nanti.', m)
}
}

handler.help = ['asahotak']
handler.tags = ['game']
handler.command = /^asahotak$/i
handler.register = true
handler.group = true

export default handler