import fetch from 'node-fetch'

function formatUptime(seconds) {
  seconds = Number(seconds)
  let d = Math.floor(seconds / (3600 * 24))
  let h = Math.floor((seconds % (3600 * 24)) / 3600)
  let m = Math.floor((seconds % 3600) / 60)
  let s = Math.floor(seconds % 60)
  return `${d}d ${h}h ${m}m ${s}s`
}

function formatGB(mb) {
  return (Number(mb) / 1024).toFixed(2) + ' GB'
}

let handler = async (m, { conn }) => {
  try {
    const base = (global.APIs?.scrlxrd || APIs?.scrlxrd || '').replace(/\/+$/, '')
    if (!base) throw 'APIs.scrlxrd belum diset di config'

    const res = await fetch(`${base}/system/statistik`)
    const json = await res.json()

    if (!json.status) throw 'Gagal mengambil status API'

    const r = json.result

    const text = `
🛰️ *ScrLxrd API Status*

• *Status:* Online ✅
• *Creator:* ${json.creator}

• *Total Hit:* ${r.totalHits}
• *Daily Hit:* ${r.dailyHits}
• *Total Fitur:* ${r.features}

• *Uptime:* ${formatUptime(r.uptime)}
• *Started At:* ${r.performance.start}

• *Runtime:*
   - Node: ${r.system.node}
   - OS: ${r.system.platform} (${r.system.arch})

• *System:*
   - CPU Cores: ${r.system.cores}
   - CPU Model: ${r.system.cpuModel}
   - CPU Speed: ${r.system.speed}
   - Load Avg (1m/5m/15m): ${r.performance.load1} / ${r.performance.load5} / ${r.performance.load15}
   - Memory: ${formatGB(r.memory.used)} / ${formatGB(r.memory.total)}

🔗 ${base}/statistik
`.trim()

    await conn.reply(m.chat, text, m)
  } catch (e) {
    console.error('API STATUS ERROR:', e)
    throw 'Gagal mengambil status API'
  }
}

handler.help = ['apistatus', 'statusapi']
handler.tags = ['info']
handler.command = /^(apistatus|statusapi|status)$/i

export default handler