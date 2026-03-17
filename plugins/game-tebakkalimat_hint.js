let handler = async (m, { conn }) => {
  conn.tebakkalimat = conn.tebakkalimat || {}
  let id = m.chat

  if (!(id in conn.tebakkalimat)) throw false

  let json = conn.tebakkalimat[id][1]
  let jawaban = json.jawaban

  let hint = jawaban.replace(/[aiueo]/gi, '_')

  conn.reply(
    m.chat,
    `🧩 *HINT*\n\`\`\`${hint}\`\`\`\nBalas *soalnya*, bukan pesan ini.`,
    conn.tebakkalimat[id][0]
  )
}

handler.help = ['hkal']
handler.tags = ['game']
handler.command = /^hkal$/i
handler.limit = true
handler.group = true

export default handler