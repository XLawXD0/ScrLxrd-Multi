import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
try {
if (!text)
return m.reply(
"Contoh penggunaan:\n${usedPrefix + command} https://pin.it/xxxx"
)

const url = text.trim()

await m.reply(global.wait || '⏳ Mengambil media Pinterest...')

const api =
  `${APIs.scrlxrd}/api/downloader/pinterest` +
  `?apikey=${APIKeys[APIs.scrlxrd]}` +
  `&url=${encodeURIComponent(url)}`

const { data } = await axios.get(api)

if (!data.status || !data.result)
  throw 'Gagal mengambil media Pinterest.'

const { isVideo, image, video } = data.result

// ===== KIRIM VIDEO =====
if (isVideo && video) {
  await conn.sendMessage(
    m.chat,
    {
      video: { url: video },
      caption: '📥 Pinterest Downloader'
    },
    { quoted: m }
  )
}

// ===== KIRIM GAMBAR =====
else if (image) {
  await conn.sendMessage(
    m.chat,
    {
      image: { url: image },
      caption: '📥 Pinterest Downloader'
    },
    { quoted: m }
  )
} else {
  throw 'Media tidak ditemukan.'
}

} catch (e) {
console.error('Pinterest Error:', e)
m.reply('🚩 Terjadi kesalahan saat memproses Pinterest.')
}
}

handler.help = ['pindl <url>', 'pinterest <url>']
handler.tags = ['downloader']
handler.command = /^(pindl|pinterest(dl)?)$/i
handler.limit = true

export default handler