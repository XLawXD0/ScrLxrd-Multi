import fetch from 'node-fetch'

const MAP = {
  bijak: {
    path: 'bijak',
    title: '📌 Quotes Bijak',
    format: (r) => `${r}`
  },
  fakta: {
    path: 'fakta',
    title: '🧠 Fakta Unik',
    format: (r) => `${r}`
  },
  motivasi: {
    path: 'motivasi',
    title: '🔥 Motivasi',
    format: (r) => `${r}`
  },
  pantun: {
    path: 'pantun',
    title: '🎭 Pantun',
    format: (r) => {
      if (typeof r === 'string') return r
      return `${r.pantun || '-'}\n\n— ${r.author || 'Unknown'}`
    }
  },
  quotes: {
    path: 'quotes',
    title: '💬 Quotes',
    format: (r) => {
      if (typeof r === 'string') return r
      return `${r.quote || '-'}\n\n— ${r.by || 'Unknown'}`
    }
  }
}

let handler = async (m, { conn, command }) => {
  try {
    const cmd = (command || '').toLowerCase()
    const cfg = MAP[cmd]
    if (!cfg) return

    await m.react('🕒')

    const url = `${APIs.scrlxrd}/randomtext/${cfg.path}`
    const res = await fetch(url)
    const json = await res.json()

    if (!json?.status) throw new Error('API status false')

    const out = `
${cfg.title}

${cfg.format(json.result)}
`.trim()

    await conn.reply(m.chat, out, m)
    await m.react('✅')
  } catch (e) {
    console.error('RANDOMTEXT ERROR:', e)
    await m.react('❌')
    m.reply('❌ Gagal ambil teks, coba lagi.')
  }
}

handler.help = Object.keys(MAP)
handler.tags = ['fun']
handler.command = /^(bijak|fakta|motivasi|pantun|quotes)$/i
handler.limit = true

export default handler