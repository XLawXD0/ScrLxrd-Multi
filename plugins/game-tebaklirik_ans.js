import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/hlirik/i.test(m.quoted.text)
  ) return true

  this.tebaklirik = this.tebaklirik || {}
  if (!(id in this.tebaklirik)) return m.reply('❗ Soal itu telah berakhir')
  if (m.quoted.id !== this.tebaklirik[id][0].id) return true

  const json = this.tebaklirik[id][1]
  const exp = this.tebaklirik[id][2]
  const jawaban = (json.answer || '').toLowerCase().trim()
  const input = (m.text || '').toLowerCase().trim()

  if (/^(nyerah|menyerah|surrender)$/i.test(input)) {
    clearTimeout(this.tebaklirik[id][3])
    delete this.tebaklirik[id]
    return m.reply(`😔 Menyerah!\nJawabannya adalah *${json.answer}*`)
  }

  if (input === jawaban) {
    const user = global.db.data.users[m.sender]
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    user.exp += exp
    user.limit = (user.limit || 0) + bonusLimit

    await m.reply(
      `🎉 *BENAR!*
+${exp} XP
+${bonusLimit} Limit`
    )

    clearTimeout(this.tebaklirik[id][3])
    delete this.tebaklirik[id]
  } else if (similarity(input, jawaban) >= threshold) {
    m.reply('🤏 *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return true
}

export const exp = 0