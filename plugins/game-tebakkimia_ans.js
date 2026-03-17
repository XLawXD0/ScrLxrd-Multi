import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/hkim/i.test(m.quoted.text)
  ) return !0

  conn.tebakkimia = conn.tebakkimia || {}
  if (!(id in conn.tebakkimia))
    return m.reply('Soal itu telah berakhir')

  if (m.quoted.id !== conn.tebakkimia[id][0].id) return !0

  if (/^(menyerah|nyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(conn.tebakkimia[id][4])
    const ans = conn.tebakkimia[id][1]
    delete conn.tebakkimia[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya: *${ans.nama}* ( ${ans.lambang} )`)
  }

  const json = conn.tebakkimia[id][1]
  const jawaban = (json.nama || '').toLowerCase().trim()
  const teks = (m.text || '').toLowerCase().trim()

  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (teks === jawaban) {
    const xp = conn.tebakkimia[id][2]
    const lim = conn.tebakkimia[id][3]

    user.exp += xp
    user.limit += lim

    await conn.reply(
      m.chat,
      `✅ *BENAR!*\nUnsur: *${json.nama}* ( ${json.lambang} )\n+${xp} XP\n+${lim} limit`,
      m
    )

    clearTimeout(conn.tebakkimia[id][4])
    delete conn.tebakkimia[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0