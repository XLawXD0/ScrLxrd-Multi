/**
  ╔══════════════════════
      ⧉  [Spotify(play)] — [downloader]
 ╚══════════════════════

  ✺ Type     : Plugin ESM
  ✺ Source   : https://whatsapp.com/channel/0029VbCOOsk11ulTNAqufl3T
  ✺ Creator  : XLaw XD
  ✺ API      : [ https://api.scrlxrd.pp.ua ]
  ✺ Req      : XLaw XD ( t.me/XLawXD )
*/

import fetch from 'node-fetch'

let handler = async (m, { conn, text, usedPrefix }) => {
if (!text)
return m.reply(
"⚠️ Masukkan link Spotify atau judul lagu!\n\n" +
"Contoh:\n" +
"${usedPrefix}spotify https://open.spotify.com/track/xxxx\n" +
"atau\n" +
"${usedPrefix}spotify Nadin Amizah Bertaun"
)

try {

let song, caption

// ===== DOWNLOAD DARI LINK =====
if (text.startsWith('http')) {

  const res = await fetch(
    `${APIs.scrlxrd}/api/downloader/spotify` +
    `?apikey=${APIKeys[APIs.scrlxrd]}` +
    `&url=${encodeURIComponent(text)}`
  )

  const data = await res.json()

  if (!data.status || !data.result)
    throw new Error('Lagu tidak ditemukan!')

  song = data.result

  caption =

`🎵 SPOTIFY DOWNLOAD

• Title  : ${song.title}
• Artist : ${song.artist}
• Size   : ${(song.size / 1024 / 1024).toFixed(2)} MB
• Link   : ${song.spotifyUrl || text}`

}

// ===== SEARCH LAGU =====
else {

  const res = await fetch(
    `${APIs.scrlxrd}/api/downloader/spotifyplay` +
    `?apikey=${APIKeys[APIs.scrlxrd]}` +
    `&text=${encodeURIComponent(text)}`
  )

  const data = await res.json()

  if (!data.status || !data.result)
    throw new Error('Lagu tidak ditemukan!')

  song = data.result

  caption =

`🎵 SPOTIFY PLAY

• Title   : ${song.title}
• Artist  : ${song.artist}
• Duration: ${song.duration}
• Size    : ${(song.size / 1024 / 1024).toFixed(2)} MB
• Spotify : ${song.spotifyUrl}`

}

// ===== KIRIM COVER =====
const coverMsg = await conn.sendMessage(
  m.chat,
  {
    image: { url: song.cover },
    caption
  },
  { quoted: m }
)

// ===== KIRIM AUDIO =====
await conn.sendMessage(
  m.chat,
  {
    audio: { url: song.download },
    mimetype: 'audio/mpeg',
    fileName: `${song.title}.mp3`
  },
  { quoted: coverMsg }
)

} catch (e) {
console.error(e)
m.reply('❌ Terjadi error, lagu tidak ditemukan atau format salah.')
}
}

handler.help = ['spotify <link/judul>']
handler.tags = ['downloader']
handler.command = /^spotify(play)?$/i
handler.limit = true

export default handler