import axios from 'axios'

let handler = async (m, { conn, text, usedPrefix, command }) => {
try {
if (!text)
return m.reply(
"Contoh penggunaan:\n${usedPrefix + command} alan walker faded"
)

await m.reply(global.wait || '⏳ Mengambil audio SoundCloud...')

const api =
  `${APIs.scrlxrd}/api/downloader/soundcloud` +
  `?apikey=${APIKeys[APIs.scrlxrd]}` +
  `&query=${encodeURIComponent(text)}`

const { data } = await axios.get(api)

if (!data.status || !data.result)
  throw 'Audio tidak ditemukan.'

const {
  title,
  artist,
  duration,
  thumbnail,
  stream,
  permalink
} = data.result

// ===== KIRIM AUDIO =====
await conn.sendMessage(
  m.chat,
  {
    audio: { url: stream },
    mimetype: 'audio/mpeg',
    fileName: `${title}.mp3`,
    ptt: false,
    caption:
      `🎧 *SoundCloud Downloader*\n\n` +
      `🎵 *Judul:* ${title}\n` +
      `👤 *Artist:* ${artist}\n` +
      `⏱️ *Durasi:* ${msToTime(duration)}\n` +
      `🔗 *Link:* ${permalink}`
  },
  { quoted: m }
)

} catch (e) {
console.error('SoundCloud Error:', e)
m.reply('🚩 Terjadi kesalahan saat memproses SoundCloud.')
}
}

handler.help = ['soundcloud <query>', 'scdl <query>']
handler.tags = ['downloader']
handler.command = /^(soundcloud|scdl)$/i
handler.limit = true

export default handler

// ===== UTIL =====
function msToTime(ms) {
let s = Math.floor(ms / 1000)
let m = Math.floor(s / 60)
let h = Math.floor(m / 60)
s %= 60
m %= 60
return h
? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
: `${m}:${s.toString().padStart(2, '0')}`
}