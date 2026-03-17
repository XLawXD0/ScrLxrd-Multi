let handler = async (m, { conn }) => {
  conn.tebakkode = conn.tebakkode || {}
  let id = m.chat
  if (!(id in conn.tebakkode)) throw false

  let json = conn.tebakkode[id][1]
  let bahasa = (json.bahasa || 'Code').toUpperCase()

  let desc = (json.deskripsi || '').trim()
  let short = desc.length > 140 ? desc.slice(0, 140) + '...' : desc || 'Coba pikirkan outputnya 😉'

  conn.reply(
    m.chat,
    `💡 *HINT TEBAK KODE*\n▢ Bahasa: *${bahasa}*\n▢ Petunjuk: ${short}\n\nBalas *soalnya*, bukan pesan ini.`,
    conn.tebakkode[id][0]
  )
}

handler.help = ['hcode']
handler.tags = ['game']
handler.command = /^hcode$/i
handler.limit = true
handler.group = true

export default handler