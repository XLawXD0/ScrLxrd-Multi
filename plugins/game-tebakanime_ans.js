import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat
  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  let qtxt = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s+.*wa/i.test(qtxt)) return !0

  if (/^\s*(wa|bantuan)\s*$/i.test(m.text.trim())) return !0

  this.tebakanime = this.tebakanime || {}
  if (!(id in this.tebakanime)) return m.reply('❗ Soal itu telah berakhir')

  let room = this.tebakanime[id]
  if (!room || m.quoted.id !== room[0].id) return !0

  let soal = room[1]
  let jawaban = (soal.answer || '').toLowerCase().trim()
  let teks = (m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  let user = global.db.data.users[m.sender]

  if (teks === jawaban) {
    let bonusXP = Number(room[2]) || 0
    let bonusLimit = Math.floor(Math.random() * 3) + 1

    user.exp = (user.exp || 0) + bonusXP
    user.limit = (user.limit || 0) + bonusLimit

    await this.reply(
      m.chat,
      `🎉 *BENAR!*
+${bonusXP} XP 💥
+${bonusLimit} limit 🎟️`,
      m
    )

    clearTimeout(room[3])
    delete this.tebakanime[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('🤏 *Dikit lagi!*')
  } else {
    m.reply('🚫 *Salah!*')
  }

  return !0
}

export const exp = 0