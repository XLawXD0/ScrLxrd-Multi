let handler = async (m, { conn }) => {
  conn.quizz = conn.quizz || {}
  let id = m.chat

  if (!(id in conn.quizz))
    return m.reply('❌ Tidak ada soal quizz yang aktif')

  let soal = conn.quizz[id][1]
  if (!Array.isArray(soal.hint) || !soal.hint.length)
    return m.reply('❌ Hint tidak tersedia')

  let teks =
    '💡 *HINT QUIZZ*\n\n' +
    soal.hint.map((v, i) => `${i + 1}. ${v}`).join('\n')

  return conn.reply(m.chat, teks, conn.quizz[id][0])
}

handler.command = /^quizzh$/i
handler.limit = true

export default handler