import fetch from 'node-fetch'

let handler = async (m, { text, command }) => {
  try {
    const query = text && text.trim()
      ? text.trim()
      : 'assalamualaikum'

    let endpoint = ''

    if (command === 'islamai') {
      endpoint = `/api/ai/islamai?apikey=${APIKeys[APIs.scrlxrd]}&text=${encodeURIComponent(query)}`
    }

    if (command === 'islamcity') {
      endpoint = `/api/ai/islamcity?apikey=${APIKeys[APIs.scrlxrd]}&text=${encodeURIComponent(query)}&reset=false`
    }

    const url = `${APIs.scrlxrd}${endpoint}`

    const res = await fetch(url)
    const json = await res.json()

    if (!json.status || !json.result)
      return m.reply('❌ Gomene gada response message!')

    await m.reply(json.result)

  } catch (e) {
    console.error('ISLAM AI ERROR:', e)
    m.reply('❌ Gomene Error Mungkin lu kebanyakan request!')
  }
}

handler.help = ['islamai <teks>', 'islamcity <teks>']
handler.tags = ['ai']
handler.command = ['islamai', 'islamcity']

export default handler