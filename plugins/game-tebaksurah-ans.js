import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik.*hsur/i.test(m.quoted.text) ||
    /.*hsur/i.test(m.text)
  ) return !0

  conn.tebaksurah = conn.tebaksurah || {}
  if (!(id in conn.tebaksurah)) return conn.reply(m.chat, 'Soal itu telah berakhir', m)

  if (m.quoted.id === conn.tebaksurah[id][0].id) {
    let json = conn.tebaksurah[id][1]
    let jawaban = (json?.surah?.englishName || '').toLowerCase().trim()
    let teks = (m.text || '').toLowerCase().trim()

    if (/^((me)?nyerah|surr?ender)$/i.test(m.text)) {
      clearTimeout(conn.tebaksurah[id][4])
      delete conn.tebaksurah[id]
      return conn.reply(m.chat, '*Yah Menyerah :( !*', m)
    }

    global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
    let user = global.db.data.users[m.sender]
    user.exp = user.exp || 0
    user.limit = user.limit || 0

    if (teks === jawaban) {
      let xp = Number(conn.tebaksurah[id][2]) || 0
      let bonusLimit = Number(conn.tebaksurah[id][3]) || 1

      user.exp += xp
      user.limit += bonusLimit

      conn.reply(
        m.chat,
        `✅ *BENAR!*\n+${xp} XP\n+${bonusLimit} limit`,
        m
      )

      clearTimeout(conn.tebaksurah[id][4])
      delete conn.tebaksurah[id]
    } else if (similarity(teks, jawaban) >= threshold) {
      m.reply('*Dikit Lagi!* 🤏')
    } else {
      conn.reply(m.chat, '*Salah!*', m)
    }
  }

  return !0
}

export const exp = 0