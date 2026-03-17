let handler = async (m, { conn }) => {
conn.tebakepep = conn.tebakepep || {}
let id = m.chat

if (!(id in conn.tebakepep)) return

let data = conn.tebakepep[id][1]

let jawaban =
data?.jawaban ||
data?.answer ||
data?.result?.jawaban ||
data?.result?.answer ||
data

if (!jawaban || typeof jawaban !== 'string')
return m.reply('❌ Jawaban tidak ditemukan di sesi game.')

let hint = jawaban.replace(/[bcdfghjklmnpqrstvwxyz]/gi, '_')

m.reply(
'"' + hint + '"' +
'\nBalas soalnya, bukan pesan ini!'
)
}

handler.command = /^epec$/i
handler.limit = true
handler.group = true

export default handler