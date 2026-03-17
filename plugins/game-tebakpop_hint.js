let handler = async (m, { conn }) => {
  conn.tebakkpop = conn.tebakkpop || {}
  let id = m.chat

  if (!(id in conn.tebakkpop)) throw false

  let json = conn.tebakkpop[id][1]
  let hint = json.jawaban.replace(/[AIUEO]/gi, '_')

  conn.reply(
    m.chat,
    `🆘 *HINT TEBAK K-POP*\n\n${hint}`,
    conn.tebakkpop[id][0]
  )
}

handler.command = /^hkpop$/i
handler.limit = true

export default handler