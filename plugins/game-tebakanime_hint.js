let handler = async (m, { conn }) => {
  conn.tebakanime = conn.tebakanime || {}
  let id = m.chat

  if (!(id in conn.tebakanime)) {
    return m.reply('❗ Tidak ada soal yang sedang berlangsung')
  }

  let soal = conn.tebakanime[id][1]
  let jawaban = soal.answer

  let clue = jawaban.replace(/[aiueoAIUEO]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\n\nBalas *pesan soal*, bukan pesan ini',
    conn.tebakanime[id][0]
  )
}

handler.command = /^wa$/i
handler.limit = true

export default handler