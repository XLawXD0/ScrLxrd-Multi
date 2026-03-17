let handler = async (m, { conn }) => {
    conn.tekateki = conn.tekateki || {}
    let id = m.chat

    if (!(id in conn.tekateki))
        return conn.reply(m.chat, '❌ Tidak ada soal teka-teki yang sedang berlangsung', m)

    let json = conn.tekateki[id][1]
    let jawaban = json.jawaban.trim()

    let hint = jawaban
        .split(' ')
        .map(kata =>
            kata
                .split('')
                .map((huruf, i) => (i < 2 ? huruf : '_'))
                .join('')
        )
        .join(' ')

    let teks = `
💡 *HINT TEKA-TEKI*

Jawaban: ${hint}
`.trim()

    conn.reply(m.chat, teks, conn.tekateki[id][0])
}

handler.help = ['htek']
handler.tags = ['game']
handler.command = /^htek$/i
handler.limit = true

export default handler