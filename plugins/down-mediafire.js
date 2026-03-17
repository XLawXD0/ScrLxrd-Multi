import axios from 'axios'

const mediaRegex = /https?:\/\/(www\.)?mediafire\.com\/(file|folder)\//

let handler = async (m, { conn, text, usedPrefix, command }) => {

if (!text)
return m.reply(
`Contoh:
${usedPrefix + command} https://www.mediafire.com/file/xxxx/file.zip`
)

if (!mediaRegex.test(text))
return m.reply('❌ Link tidak valid! Pastikan link Mediafire benar.')

try {

await m.reply(global.wait || '⏳ Mengambil file...')

const api =
`${APIs.scrlxrd}/api/downloader/mediafire` +
`?apikey=${APIKeys[APIs.scrlxrd]}` +
`&url=${encodeURIComponent(text)}`

const { data } = await axios.get(api)

if (!data.status || !data.result)
throw 'Gagal mengambil data Mediafire.'

const res = data.result

const caption = `
📁 MEDIAFIRE DOWNLOADER

📌 Nama: ${res.filename}
📊 Size: ${res.sizeReadable}
🗂️ Tipe: ${res.filetype}
📦 Mime: ${res.mimetype}
🔐 Privasi: ${res.privacy}
👤 Owner: ${res.owner}
`.trim()

await m.reply(caption)

await conn.sendMessage(
m.chat,
{
document: { url: res.download },
fileName: res.filename,
mimetype: res.mimetype
},
{ quoted: m }
)

} catch (e) {

console.error(e)
m.reply('🚩 Gagal mengambil file dari Mediafire.')

}
}

handler.help = ['mediafire <url>', 'mf <url>']
handler.tags = ['downloader']
handler.command = /^(mediafire|mf)$/i
handler.limit = true

export default handler