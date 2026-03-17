import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik.*hlogo/i.test(m.quoted.text) ||
    /.*hlogo/i.test(m.text)
  ) return !0

  this.tebaklogo = this.tebaklogo || {}
  if (!(id in this.tebaklogo)) return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id === this.tebaklogo[id][0].id) {
    let json = this.tebaklogo[id][1]
    let jawaban = (json.jawaban || '').toLowerCase().trim()
    let teks = (m.text || '').toLowerCase().trim()

    // menyerah
    if (/^(nyerah|menyerah|surr(ender)?)$/i.test(teks)) {
      clearTimeout(this.tebaklogo[id][3])
      delete this.tebaklogo[id]
      return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${json.jawaban}*`)
    }

    if (teks === jawaban) {
      let user = global.db.data.users[m.sender]
      let bonusLimit = Math.floor(Math.random() * 3) + 1
      let bonusXp = Number(this.tebaklogo[id][2]) || 0

      user.exp = (user.exp || 0) + bonusXp
      user.limit = (user.limit || 0) + bonusLimit

      await this.reply(
        m.chat,
        `🎉 *BENAR!*\n\n🧩 Jawaban: *${json.jawaban}*\n⭐ +${bonusXp} XP\n⚡ +${bonusLimit} limit`,
        m
      )

      clearTimeout(this.tebaklogo[id][3])
      delete this.tebaklogo[id]
    } else if (similarity(teks, jawaban) >= threshold) {
      m.reply('🤏 *Dikit lagi!*')
    } else {
      m.reply('❌ *Salah!*')
    }
  }

  return !0
}

export const exp = 0