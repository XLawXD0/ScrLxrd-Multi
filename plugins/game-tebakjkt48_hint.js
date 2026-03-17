let handler = async (m, { conn }) => {
  conn.tebakjkt48 = conn.tebakjkt48 || {}
  let id = m.chat

  if (!(id in conn.tebakjkt48)) throw false

  let json = conn.tebakjkt48[id][1]
  let ans = String(json?.jawaban || '').trim()
  if (!ans) return conn.reply(m.chat, 'Hint tidak tersedia.', m)

  let clue = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\nBalas *soalnya*, bukan pesan ini.',
    conn.tebakjkt48[id][0]
  )
}

handler.help = ['hjkt']
handler.tags = ['game']
handler.command = /^hjkt$/i
handler.limit = true
handler.group = true

export default handler