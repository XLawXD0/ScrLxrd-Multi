import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
if (!text) {
return m.reply(
"❌ Masukkan link Facebook!\n\n" +
"Contoh:\n${usedPrefix + command} https://www.facebook.com/share/r/xxxx"
)
}

await m.reply('⏳ Mengambil video Facebook...')

try {
const apiUrl =
`${APIs.scrlxrd}/api/downloader/facebook?apikey=${APIKeys[APIs.scrlxrd]}&url=${encodeURIComponent(text)}`

const { data } = await axios.get(apiUrl)

if (!data || !data.status || !data.result) {
  throw 'Response API tidak valid'
}

const result = data.result

// gabungkan semua video yang valid
let videos = []

if (Array.isArray(result.normal)) {
  videos.push(...result.normal.filter(v => v.url))
}

if (result.hd_1080p && result.hd_1080p.url && result.hd_1080p.url !== 'Converting') {
  videos.unshift(result.hd_1080p)
}

if (videos.length === 0) {
  throw 'Tidak ada video yang bisa diunduh'
}

// prioritas kualitas tertinggi
let selected =
  videos.find(v => /1080|720/i.test(v.quality)) || videos[0]

let caption =
  `📘 *Facebook Downloader*\n\n` +
  `🎞️ Kualitas: ${selected.quality}\n` +
  `🔗 Sumber: Facebook`

await conn.sendMessage(
  m.chat,
  {
    video: { url: selected.url },
    mimetype: 'video/mp4',
    caption
  },
  { quoted: m }
)

} catch (err) {
console.error('[FB ERROR]', err)
m.reply(
"❌ Terjadi kesalahan saat memproses Facebook.\n\n" +
"Detail:\n${err?.message || err}"
)
}
}

handler.help = ['fb <url>', 'facebook <url>', 'fbdl <url>']
handler.tags = ['downloader']
handler.command = /^(fb|facebook|fbdl)$/i
handler.limit = true

export default handler