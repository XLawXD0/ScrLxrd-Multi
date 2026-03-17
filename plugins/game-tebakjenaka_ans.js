import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik\s+\*?.*hj\*?/i.test(m.quoted.text) ||
    /^(hj|hint)$/i.test((m.text || '').trim())
  ) return !0

  conn.tebakjenaka = conn.tebakjenaka || {}
  if (!(id in conn.tebakjenaka)) return m.reply('Soal itu telah berakhir')

  if (m.quoted.id !== conn.tebakjenaka[id][0].id) return !0

  if (/^((me)?nyerah|menyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(conn.tebakjenaka[id][4])
    const ans = conn.tebakjenaka[id][1]?.jawaban
    delete conn.tebakjenaka[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${ans || '-'}*`)
  }

  const json = conn.tebakjenaka[id][1]
  const jawaban = String(json?.jawaban || '').toLowerCase().trim()
  const teks = String(m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (teks === jawaban) {
    const xp = Number(conn.tebakjenaka[id][2]) || 0
    const lim = Number(conn.tebakjenaka[id][3]) || 1

    user.exp += xp
    user.limit += lim

    await conn.reply(m.chat, `✅ *BENAR!*\n+${xp} XP\n+${lim} limit`, m)

    clearTimeout(conn.tebakjenaka[id][4])
    delete conn.tebakjenaka[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0