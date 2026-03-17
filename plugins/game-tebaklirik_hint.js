let handler = async (m, { conn }) => {
  conn.tebaklirik = conn.tebaklirik || {}
  let id = m.chat

  if (!(id in conn.tebaklirik)) throw false

  let json = conn.tebaklirik[id][1]
  let ans = (json.answer || '').toString()
  let hint = ans.replace(/[AIUEOaiueo]/g, '_')

  conn.reply(
    m.chat,
    `🆘 *HINT TEBAK LIRIK*\n\n${hint}`,
    conn.tebaklirik[id][0]
  )
}

handler.command = /^hlirik$/i
handler.limit = true

export default handler