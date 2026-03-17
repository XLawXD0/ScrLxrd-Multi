let handler = async (m, { conn }) => {
    conn.tebakchara = conn.tebakchara ? conn.tebakchara : {}
    let id = m.chat

    if (!(id in conn.tebakchara))
        return conn.reply(m.chat, '❌ Tidak ada soal *Tebak Chara* yang sedang berlangsung', m)

    let json = conn.tebakchara[id][1]
    let jawaban = json.name.trim()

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
💡 *HINT TEBAK CHARA*

Nama: ${hint}
Kanji: ${json.name_kanji || '-'}
`.trim()

    conn.reply(m.chat, teks, conn.tebakchara[id][0])
}

handler.help = ['hcha']
handler.tags = ['game']
handler.command = /^hcha$/i
handler.limit = true

export default handler