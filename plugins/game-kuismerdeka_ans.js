import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik\s+\*?.*kmh\*?/i.test(m.quoted.text) ||
    /^(kmh|hint)$/i.test((m.text || '').trim())
  ) return !0

  conn.kuismerdeka = conn.kuismerdeka || {}
  if (!(id in conn.kuismerdeka)) return m.reply('Soal itu telah berakhir')

  if (m.quoted.id !== conn.kuismerdeka[id][0].id) return !0

  if (/^((me)?nyerah|menyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(conn.kuismerdeka[id][4])
    const ans = conn.kuismerdeka[id][1]?.jawaban
    delete conn.kuismerdeka[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${ans || '-'}*`)
  }

  const json = conn.kuismerdeka[id][1]
  const jawaban = String(json?.jawaban || '').toLowerCase().trim()
  const teks = String(m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (teks === jawaban) {
    const xp = Number(conn.kuismerdeka[id][2]) || 0
    const lim = Number(conn.kuismerdeka[id][3]) || 1

    user.exp += xp
    user.limit += lim

    await conn.reply(m.chat, `✅ *BENAR!*\n+${xp} XP\n+${lim} limit`, m)

    clearTimeout(conn.kuismerdeka[id][4])
    delete conn.kuismerdeka[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0