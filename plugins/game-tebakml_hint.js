let handler = async (m, { conn }) => {
  conn.tebakml = conn.tebakml || {}
  let id = m.chat

  if (!(id in conn.tebakml)) throw false

  let json = conn.tebakml[id][1]
  let hint = json.jawaban.replace(/[bcdfghjklmnpqrstvwxyz]/gi, '_')

  m.reply(
    '```' + hint + '```' +
    '\n*BALAS SOALNYA, BUKAN PESAN INI!*'
  )
}

handler.command = /^tml$/i
handler.group = true
handler.limit = true

export default handler