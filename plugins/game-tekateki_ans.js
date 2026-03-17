import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik\s+\*?.*htek\*?/i.test(m.quoted.text) ||
    /.*htek/i.test(m.text)
  ) return !0

  conn.tekateki = conn.tekateki || {}
  if (!(id in conn.tekateki)) return m.reply('Soal teka-teki itu telah berakhir')

  if (m.quoted.id !== conn.tekateki[id][0].id) return !0

  if (/^((me)?nyerah|menyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(conn.tekateki[id][4])
    const ans = conn.tekateki[id][1]?.jawaban
    delete conn.tekateki[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${ans || '-'}*`)
  }

  const json = conn.tekateki[id][1]
  const jawaban = String(json?.jawaban || '').toLowerCase().trim()
  const teks = String(m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (teks === jawaban) {
    const xp = Number(conn.tekateki[id][2]) || 0
    const lim = Number(conn.tekateki[id][3]) || 2

    user.exp += xp
    user.limit += lim

    m.reply(`✅ *BENAR!*\n+${xp} XP\n+${lim} limit`)

    clearTimeout(conn.tekateki[id][4])
    delete conn.tekateki[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0