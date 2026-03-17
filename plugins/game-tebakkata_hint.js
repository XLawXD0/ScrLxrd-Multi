let handler = async (m, { conn }) => {
  conn.tebakkata = conn.tebakkata || {}
  let id = m.chat
  if (!(id in conn.tebakkata)) throw false

  let json = conn.tebakkata[id][1] || {}
  let ans = (json.jawaban || '').toString()
  if (!ans) return conn.reply(m.chat, '❌ Hint tidak tersedia', m)

  let clue = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\nBalas soalnya, bukan pesan ini.',
    conn.tebakkata[id][0]
  )
}

handler.command = /^teka$/i
handler.limit = true
handler.tags = ['game']
handler.help = ['teka']

export default handler