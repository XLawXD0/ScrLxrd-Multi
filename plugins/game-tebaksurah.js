import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

function pickRandomAyah(max = 6236) {
  return Math.floor(Math.random() * max) + 1
}

let handler = async (m, { conn, command, usedPrefix }) => {
  conn.tebaksurah = conn.tebaksurah || {}
  let id = m.chat

  if (id in conn.tebaksurah) {
    conn.reply(m.chat, '❗ Masih ada soal yang belum terjawab di chat ini', conn.tebaksurah[id][0])
    throw false
  }

  try {
    const ayahNumber = pickRandomAyah(6236)
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/ar.alafasy`)
    const result = await res.json()

    if (res.status !== 200 || result?.code !== 200 || !result?.data) throw 'Gagal mengambil soal'

    const json = result.data
    const bonusLimit = Math.floor(Math.random() * 3) + 1 // 1–3

    const caption = `
≡ *${command.toUpperCase()}*

┌─⊷ *SOAL*
▢ Number In Surah : *${json.numberInSurah}*
▢ Qari           : *${json.edition?.name || '-'}*
▢ Timeout        : *${(timeout / 1000).toFixed(2)} detik*
▢ Reward :
▢ 💰 ${poin} XP
▢ ⚡ ${bonusLimit} limit
▢ Ketik *${usedPrefix}hsur* untuk bantuan
▢ *BALAS PESAN INI* untuk menjawab
└──────────────
`.trim()

    const infoJawaban = `
*${json.surah?.englishName || '-'}*

*INFORMATION*
Surah Number: ${json.surah?.number || '-'}
Surah Name: ${json.surah?.name || '-'} (${json.surah?.englishName || '-'})
Eng Name: ${json.surah?.englishNameTranslation || '-'}
Number Of Ayahs: ${json.surah?.numberOfAyahs || '-'}
Type: ${json.surah?.revelationType || '-'}
`.trim()

    conn.tebaksurah[id] = [
      await conn.reply(m.chat, caption, m),
      json,
      poin,
      bonusLimit,
      setTimeout(() => {
        if (conn.tebaksurah[id]) {
          conn.reply(m.chat, `⏰ *Waktu Habis!*\nJawabannya adalah:\n\n${infoJawaban}`, conn.tebaksurah[id][0])
          delete conn.tebaksurah[id]
        }
      }, timeout)
    ]

    await conn.sendFile(m.chat, json.audio, 'tebaksurah.mp3', '', conn.tebaksurah[id][0])

  } catch (e) {
    console.error(e)
    conn.reply(m.chat, '❌ Terjadi kesalahan saat mengambil soal tebaksurah.', m)
  }
}

handler.help = ['tebaksurah']
handler.tags = ['game']
handler.command = /^tebaksurah/i
handler.register = true

export default handler