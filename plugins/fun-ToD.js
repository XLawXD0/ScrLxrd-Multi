import axios from 'axios'

let handler = async (m, { conn, command }) => {
let endpoint

if (command === 'truth') {
endpoint =
"${APIs.scrlxrd}/api/randomtext/truth" +
"?apikey=${APIKeys[APIs.scrlxrd]}"
} else if (command === 'dare') {
endpoint =
"${APIs.scrlxrd}/api/randomtext/dare" +
"?apikey=${APIKeys[APIs.scrlxrd]}"
}

try {

let res = await axios.get(endpoint)
let json = res.data

if (!json.status)
  throw 'Soal tidak tersedia'

let title = command === 'truth'
  ? '🟢 TRUTH'
  : '🔴 DARE'

let caption =

`🎮 TRUTH OR DARE

${title}

❓ ${json.result}`

await conn.sendMessage(
  m.chat,
  {
    image: { url: 'http://www.scrlxrd.my.id/f/Nvkd2ywrKPSI.jpg' },
    caption
  },
  { quoted: m }
)

} catch (e) {
console.error(e)
m.reply('Gagal mengambil soal Truth or Dare.')
}
}

handler.help = ['truth', 'dare']
handler.tags = ['fun']
handler.command = /^(truth|dare)$/i
handler.group = true

export default handler