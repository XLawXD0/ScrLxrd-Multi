import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
try {
if (!text)
return m.reply(
"Contoh:\n" +
"${usedPrefix}tt https://www.tiktok.com/@user/video/xxxx\n" +
"${usedPrefix}ttsearch rimuru"
)

await m.reply(global.wait || '⏳ Processing...')

// ===== TENTUKAN MODE =====
const isSearch = command === 'ttsearch'
const param = isSearch
  ? `query=${encodeURIComponent(text)}`
  : `url=${encodeURIComponent(text)}`

const endpoint =
  `${APIs.scrlxrd}/api/downloader/tiktok` +
  `?apikey=${APIKeys[APIs.scrlxrd]}` +
  `&${param}`

const { data } = await axios.get(endpoint)

if (!data.status || !data.result)
  throw 'Gagal ambil data TikTok'

const {
  title,
  author,
  duration,
  views,
  video,
  music,
  images
} = data.result

const caption =
  `🎵 *TIKTOK*\n\n` +
  `📌 *Judul:* ${title || '-'}\n` +
  `👤 *Uploader:* ${author || '-'}\n` +
  `⏱️ *Durasi:* ${duration}\n` +
  `👀 *Views:* ${views}`

// ===== MODE SLIDESHOW =====
if (Array.isArray(images) && images.length > 0) {
  let i = 1
  for (const img of images) {
    await conn.sendMessage(
      m.chat,
      {
        image: { url: img },
        caption: i === 1
          ? `${caption}\n\n🖼️ Slide ${i}/${images.length}`
          : `🖼️ Slide ${i}/${images.length}`
      },
      { quoted: m }
    )
    i++
  }

  if (music) {
    await conn.sendMessage(
      m.chat,
      {
        audio: { url: music },
        mimetype: 'audio/mpeg'
      },
      { quoted: m }
    )
  }
  return
}

// ===== MODE VIDEO =====
if (video) {
  await conn.sendMessage(
    m.chat,
    {
      video: { url: video },
      caption
    },
    { quoted: m }
  )
}

// ===== AUDIO =====
if (music) {
  await conn.sendMessage(
    m.chat,
    {
      audio: { url: music },
      mimetype: 'audio/mpeg'
    },
    { quoted: m }
  )
}

} catch (e) {
console.error('TIKTOK ERROR:', e)
m.reply('🚩 Terjadi kesalahan saat memproses TikTok.')
}
}

handler.help = [
'tt <url>',
'ttsearch <query>'
]

handler.tags = ['downloader']
handler.command = /^(tt|tiktok|ttsearch)$/i
handler.limit = true
handler.register = true

export default handler