import similarity from 'similarity'
const threshold = 0.72

let handler = m => m

handler.before = async function (m) {
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text ||
    !/Ketik\s*\*?\.?tml\*?\s*untuk hint/i.test(m.quoted.text || '') &&
    !/Ketik.*tml/i.test(m.quoted.text || '')
  ) return !0

  this.tebakml = this.tebakml || {}
  if (!(id in this.tebakml)) return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id === this.tebakml[id][0].id) {
    let json = this.tebakml[id][1]
    let jawaban = (json.jawaban || '').toLowerCase().trim()
    let teks = (m.text || '').toLowerCase().trim()

    if (/^(nyerah|menyerah|surr(ender)?)$/i.test(teks)) {
      clearTimeout(this.tebakml[id][4])
      delete this.tebakml[id]
      return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${json.jawaban.toUpperCase()}*`)
    }

    if (teks === jawaban) {
      let user = global.db.data.users[m.sender]
      if (!user) {
        global.db.data.users[m.sender] = { exp: 0, money: 0, limit: 0 }
        user = global.db.data.users[m.sender]
      }

      let bonusMoney = Number(this.tebakml[id][2]) || 0
      let bonusLimit = Number(this.tebakml[id][3]) || 0

      user.money = (user.money || 0) + bonusMoney
      user.limit = (user.limit || 0) + bonusLimit

      await this.reply(
        m.chat,
        `✅ *BENAR!*\n\n🎯 Jawaban: *${json.jawaban.toUpperCase()}*\n💰 +${bonusMoney} money\n⚡ +${bonusLimit} limit`,
        m
      )

      clearTimeout(this.tebakml[id][4])
      delete this.tebakml[id]
    } else if (similarity(teks, jawaban) >= threshold) {
      m.reply('❗ *Dikit lagi!*')
    } else {
      m.reply('❌ *Salah!*')
    }
  }

  return !0
}

handler.exp = 0

export default handler