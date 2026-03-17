import fetch from 'node-fetch'

const ENDPOINTS = new Set([
'akira','akiyama','ana','asuna','ayuzawa','boruto','chiho','chitoge','deidara',
'eba','elaina','emilia','erza','gremory','hestia','hinata','inori','isuzu',
'itachi','itori','kaga','kagura','kakashi','kaneki','kaori','kotori','kurumi',
'madara','megumin','mikasa','miku','minato','naruto','neko','nekohime','nezuko',
'onepiece','rize','sagiri','sakura','sasuke','shina','shinka','shinomiya',
'shizuka','shota','tejina','toukachan','tsunade','waifu','waifu2','yotsuba',
'yuki','yumeko'
])

async function resolveImage(apiUrl) {
const res = await fetch(apiUrl)
const ctype = (res.headers.get('content-type') || '').toLowerCase()

if (ctype.includes('application/json')) {
const j = await res.json()
const url =
j?.result?.url ||
j?.result?.image ||
j?.url ||
j?.image ||
j?.result

if (!url) throw new Error('JSON tidak berisi url gambar')
return { type: 'url', data: url }

}

const buf = Buffer.from(await res.arrayBuffer())
if (!buf.length) throw new Error('Gambar kosong')
return { type: 'buffer', data: buf }
}

let handler = async (m, { conn, command }) => {
try {
const endpoint = (command || '').toLowerCase()
if (!ENDPOINTS.has(endpoint)) return

const url = `${APIs.scrlxrd}/api/random/${endpoint}?apikey=${APIKeys[APIs.scrlxrd]}`

await m.react('🕒')

const img = await resolveImage(url)
const caption = `✅ Random: *${endpoint}*`

if (img.type === 'url') {
  await conn.sendMessage(
    m.chat,
    { image: { url: img.data }, caption },
    { quoted: m }
  )
} else {
  await conn.sendMessage(
    m.chat,
    { image: img.data, caption },
    { quoted: m }
  )
}

await m.react('✅')

} catch (e) {
console.error('RANDOM ANIME CMD ERROR:', e)
await m.react('❌')
m.reply('❌ Gagal ambil gambar, coba lagi.')
}
}

handler.help = Array.from(ENDPOINTS)
handler.tags = ['random']
handler.command = new RegExp("^(${Array.from(ENDPOINTS).join('|')})$", 'i')
handler.limit = true

export default handler