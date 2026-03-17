let handler = async (m, { conn }) => {
  conn.kuismerdeka = conn.kuismerdeka || {}
  let id = m.chat

  if (!(id in conn.kuismerdeka)) throw false

  let json = conn.kuismerdeka[id][1]
  let ans = String(json?.jawaban || '').trim()
  if (!ans) return conn.reply(m.chat, 'Hint tidak tersedia.', m)

  let clue = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\nBalas *soalnya*, bukan pesan ini.',
    conn.kuismerdeka[id][0]
  )
}

handler.help = ['kmh']
handler.tags = ['game']
handler.command = /^kmh$/i
handler.limit = true
handler.group = true

export default handler