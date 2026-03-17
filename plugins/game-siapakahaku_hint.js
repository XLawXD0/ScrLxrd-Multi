let handler = async (m, { conn }) => {
    conn.siapakahaku = conn.siapakahaku ? conn.siapakahaku : {}
    let id = m.chat

    if (!(id in conn.siapakahaku))
        return conn.reply(m.chat, '❌ Tidak ada soal *Siapakah Aku* yang sedang berlangsung', m)

    let json = conn.siapakahaku[id][1]
    let jawaban = json.jawaban.trim()
    let hint = jawaban
        .split('')
        .map((v, i) => (i < 2 || v === ' ') ? v : '_')
        .join('')

    conn.reply(
        m.chat,
        `💡 *HINT*\n\n${hint}`,
        conn.siapakahaku[id][0]
    )
}

handler.help = ['who']
handler.tags = ['game']
handler.command = /^who$/i
handler.limit = true

export default handler