import axios from 'axios'

const IG_REGEX = /(https?:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?)/i

let handler = async (m, { conn, text, usedPrefix, command }) => {
try {

const input = (m.quoted?.text || text || '').trim()

if (!input) {
return m.reply(
`Cara penggunaan:
${usedPrefix + command} https://www.instagram.com/reel/xxxx/

Atau reply chat yang berisi link IG lalu ketik ${usedPrefix + command}`
)
}

const url = input.match(IG_REGEX)?.[0]

if (!url) return m.reply('❌ Link Instagram tidak valid.')

await m.react('🕒')

const apiUrl =
`${APIs.scrlxrd}/api/downloader/instagram` +
`?apikey=${APIKeys[APIs.scrlxrd]}` +
`&url=${encodeURIComponent(url)}`

const { data } = await axios.get(apiUrl)

if (!data?.status || !data?.result)
throw new Error('Gagal mengambil media Instagram.')

const r = data.result
const username = r.username || '-'
const type = r.type || 'unknown'

const videos = Array.isArray(r.videos) ? r.videos : []
const images = Array.isArray(r.images) ? r.images : []

const all = [
...videos.map(u => ({ kind: 'video', url: u })),
...images.map(u => ({ kind: 'image', url: u }))
].filter(v => v?.url)

if (!all.length) {

if (r.thumb) {
await conn.sendMessage(
m.chat,
{
image: { url: r.thumb },
caption: `📥 Instagram Downloader
👤 ${username}
🎞️ ${type}`
},
{ quoted: m }
)

await m.react('✅')
return
}

throw new Error('Media kosong dari API.')
}

const caption = `📥 Instagram Downloader
👤 ${username}
🎞️ ${type}`

if (all.length > 1) {

for (let i = 0; i < all.length; i++) {

const v = all[i]
const cap = i === 0 ? caption : ''

if (v.kind === 'video') {
await conn.sendMessage(
m.chat,
{ video: { url: v.url }, caption: cap },
{ quoted: m }
)
} else {
await conn.sendMessage(
m.chat,
{ image: { url: v.url }, caption: cap },
{ quoted: m }
)
}

}

await m.react('✅')
return
}

const one = all[0]

if (one.kind === 'video') {
await conn.sendMessage(
m.chat,
{ video: { url: one.url }, caption },
{ quoted: m }
)
} else {
await conn.sendMessage(
m.chat,
{ image: { url: one.url }, caption },
{ quoted: m }
)
}

await m.react('✅')

} catch (e) {

console.error('IGDL ERROR:', e)
await m.react('❌')
m.reply('🚩 Terjadi kesalahan saat memproses Instagram.')

}
}

handler.help = ['igdl <url>']
handler.tags = ['downloader']
handler.command = /^(igdl|ig|instagram(dl)?)$/i
handler.limit = true

export default handler