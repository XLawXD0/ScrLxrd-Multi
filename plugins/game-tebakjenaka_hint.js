let handler = async (m, { conn }) => {
  conn.tebakjenaka = conn.tebakjenaka || {}
  let id = m.chat

  if (!(id in conn.tebakjenaka)) throw false

  let json = conn.tebakjenaka[id][1]
  let ans = String(json?.jawaban || '').trim()
  if (!ans) return conn.reply(m.chat, 'Hint tidak tersedia.', m)

  let clue = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\nBalas *soalnya*, bukan pesan ini.',
    conn.tebakjenaka[id][0]
  )
}

handler.help = ['hj']
handler.tags = ['game']
handler.command = /^hj$/i
handler.limit = true
handler.group = true

export default handler