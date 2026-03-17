let handler = async (m, { conn }) => {
  conn.tebakkimia = conn.tebakkimia || {}
  let id = m.chat

  if (!(id in conn.tebakkimia)) throw false

  let json = conn.tebakkimia[id][1]
  let nama = json.nama || ''

  let hint = nama.replace(/[aiueo]/gi, '_')

  conn.reply(
    m.chat,
    `🧪 *HINT*\n▢ Unsur: \`\`\`${hint}\`\`\`\nBalas *soalnya*, bukan pesan ini.`,
    conn.tebakkimia[id][0]
  )
}

handler.help = ['hkim']
handler.tags = ['game']
handler.command = /^hkim$/i
handler.limit = true
handler.group = true

export default handler