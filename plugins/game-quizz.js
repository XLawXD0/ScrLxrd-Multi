import fetch from 'node-fetch'

let timeout = 120000
let poin = 4999

let handler = async (m, { conn, text, usedPrefix }) => {
  conn.quizz = conn.quizz || {}
  let id = m.chat

  if (!text)
    return m.reply(
      `Gunakan perintah:\n${usedPrefix}quizz easy / medium / hard`
    )

  if (id in conn.quizz)
    return conn.reply(
      m.chat,
      'Masih ada soal yang belum terjawab di chat ini',
      conn.quizz[id][0]
    )

  let json = await quizApi(text)
  if (!json || !json[0]) throw 'Soal tidak ditemukan'

  let soal = json[0]

  let caption = `
┌─⊷ *SOAL QUIZZ*
▢ *Pertanyaan:* ${soal.soal}
▢ *Timeout:* ${(timeout / 1000).toFixed(0)} detik
▢ *Hint:* ketik ${usedPrefix}quizzh
▢ *Bonus:* ${poin} XP
▢ *Balas pesan ini untuk menjawab*
└──────────────
`.trim()

  let sentMsg = await m.reply(caption)

  conn.quizz[id] = [
    sentMsg,
    soal,
    poin,
    setTimeout(() => {
      if (conn.quizz[id]) {
        conn.reply(
          m.chat,
          `⏰ *Waktu habis!*\n\n✅ *Jawaban:* ${soal.jawaban}`,
          conn.quizz[id][0]
        )
        delete conn.quizz[id]
      }
    }, timeout)
  ]
}

handler.help = ['quizz <easy|medium|hard>']
handler.tags = ['game']
handler.command = /^quizz$/i
handler.register = true

export default handler

// ================= API =================

async function quizApi(difficulty) {
  const res = await fetch(
    `https://quizapi.io/api/v1/questions?apiKey=MrSORkLFSsJabARtQhyloo7574YX2dquEAchMn8x&difficulty=${difficulty}&limit=1`
  )
  const data = await res.json()

  return data.map(({ question, answers, correct_answers }) => ({
    soal: question,
    hint: Object.values(answers).filter(v => v),
    jawaban: Object.entries(correct_answers).reduce(
      (acc, [key, val]) =>
        val === 'true' ? answers[key.replace('_correct', '')] : acc,
      null
    )
  }))
}