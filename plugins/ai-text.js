import fetch from 'node-fetch'

let handler = async (m, { conn, text, usedPrefix, command }) => {
try {
let input = (text || '').trim()
if (!input && m.quoted?.text) input = (m.quoted.text || '').trim()

if (!input) {
  return m.reply(
    `Contoh:\n${usedPrefix + command} halo\n\nAtau reply chat lalu ketik:\n${usedPrefix + command}`
  )
}

await m.react('🕒')

const endpointMap = {
  claude: 'claude',
  grok: 'grok',
  gpt: 'gpt',
  deepseek: 'deepseek',
  gemini: 'gemini'
}

const key = (command || '').toLowerCase()
const ep = endpointMap[key]
if (!ep) throw new Error('Command tidak dikenali.')

const url = `${APIs.scrlxrd}/api/ai/${ep}?apikey=${APIKeys[APIs.scrlxrd]}&text=${encodeURIComponent(input)}`

const res = await fetch(url)
const json = await res.json().catch(() => null)

if (!json?.status || !json?.result) throw new Error('Response API invalid.')

await m.react('✅')
return conn.reply(m.chat, json.result, m)

} catch (e) {
console.error('AI ERROR:', e)
await m.react('❌')
return m.reply('❌ AI error, coba lagi')
}
}

handler.help = [
'claude <teks>',
'grok <teks>',
'gpt <teks>',
'deepseek <teks>',
'gemini <teks>'
]

handler.tags = ['ai']

handler.command = /^(claude|grok|gpt|deepseek|gemini)$/i
handler.register = true
handler.limit = true

export default handler