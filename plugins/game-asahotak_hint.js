let handler = async (m, { conn }) => {
  conn.asahotak = conn.asahotak || {}
  let id = m.chat

  if (!(id in conn.asahotak)) throw false

  let json = conn.asahotak[id][1]
  let ans = String(json?.jawaban || '').trim()
  if (!ans) return conn.reply(m.chat, 'Hint tidak tersedia.', m)

  let clue = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    '```' + clue + '```\nBalas *soalnya*, bukan pesan ini.',
    conn.asahotak[id][0]
  )
}

handler.help = ['aoh']
handler.tags = ['game']
handler.command = /^aoh$/i
handler.limit = true
handler.group = true

export default handler