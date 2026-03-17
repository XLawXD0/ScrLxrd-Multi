let handler = async (m, { conn }) => {
    conn.tebakbendera = conn.tebakbendera ? conn.tebakbendera : {}
    let id = m.chat
    
    if (!(id in conn.tebakbendera)) return !0

    let json = conn.tebakbendera[id][1]

    let jawaban = json.name || json.jawaban 

    if (!jawaban) {
        return m.reply('Terjadi kesalahan: Data jawaban tidak ditemukan.')
    }

    let hint = jawaban.replace(/[bcdfghjklmnpqrstvwxyz]/gi, '_')
    
    m.reply('```' + hint + '```\n\n*Balas soalnya, bukan pesan ini!*')
}
handler.command = /^tebe$/i
handler.limit = true

export default handler