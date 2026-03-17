import similarity from 'similarity'
const threshold = 0.72

export async function before(m, { conn }) {
  conn = conn || this
  let id = 'tebaktebakan-' + m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik.*hkan/i.test(m.quoted.text) ||
    /.*hkan/i.test(m.text)
  ) return !0

  conn.game = conn.game || {}
  if (!(id in conn.game)) return m.reply('Soal itu telah berakhir')

  if (m.quoted.id === conn.game[id][0].id) {
    if (/^((me)?nyerah|surr?ender)$/i.test(m.text)) {
      clearTimeout(conn.game[id][4])
      delete conn.game[id]
      return m.reply('*Yah Menyerah :( !*')
    }

    const json = conn.game[id][1]
    const jawaban = (json.jawaban || '').toLowerCase().trim()
    const teks = (m.text || '').toLowerCase().trim()

    global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
    let user = global.db.data.users[m.sender]
    user.exp = user.exp || 0
    user.limit = user.limit || 0

    if (teks === jawaban) {
      const xp = Number(conn.game[id][2]) || 0
      const bonusLimit = Number(conn.game[id][3]) || 2

      user.exp += xp
      user.limit += bonusLimit

      m.reply(`✅ *BENAR!*\n+${xp} XP\n+${bonusLimit} limit`)

      clearTimeout(conn.game[id][4])
      delete conn.game[id]
    } else if (similarity(teks, jawaban) >= threshold) {
      m.reply('❗ *Dikit Lagi!*')
    } else {
      m.reply('❌ *Salah!*')
    }
  }

  return !0
}

export const exp = 0