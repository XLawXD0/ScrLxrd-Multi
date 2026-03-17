import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/hkal/i.test(m.quoted.text)
  ) return !0

  conn.tebakkalimat = conn.tebakkalimat || {}
  if (!(id in conn.tebakkalimat))
    return m.reply('Soal itu telah berakhir')

  if (m.quoted.id !== conn.tebakkalimat[id][0].id) return !0

  if (/^(menyerah|nyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(conn.tebakkalimat[id][4])
    const ans = conn.tebakkalimat[id][1]?.jawaban
    delete conn.tebakkalimat[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${ans}*`)
  }

  const json = conn.tebakkalimat[id][1]
  const jawaban = json.jawaban.toLowerCase().trim()
  const teks = m.text.toLowerCase().trim()

  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (teks === jawaban) {
    const xp = conn.tebakkalimat[id][2]
    const lim = conn.tebakkalimat[id][3]

    user.exp += xp
    user.limit += lim

    await conn.reply(
      m.chat,
      `✅ *BENAR!*\n+${xp} XP\n+${lim} limit`,
      m
    )

    clearTimeout(conn.tebakkalimat[id][4])
    delete conn.tebakkalimat[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0