import similarity from 'similarity'
const threshold = 0.72

let handler = m => m
handler.before = async function (m) {
  let id = m.chat

  if (
    !m.quoted ||
    !m.quoted.fromMe ||
    !/Ketik.*hlagu/i.test(m.quoted.text)
  ) return !0

  this.tebaklagu = this.tebaklagu || {}
  if (!(id in this.tebaklagu))
    return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id === this.tebaklagu[id][0].id) {
    let json = this.tebaklagu[id][1]
    let jawaban = json.judul.toLowerCase().trim()
    let teks = (m.text || '').toLowerCase().trim()

    if (/^(nyerah|menyerah|surr(ender)?)$/i.test(teks)) {
      clearTimeout(this.tebaklagu[id][3])
      delete this.tebaklagu[id]
      return m.reply(
        `😔 *Menyerah!*\nJawabannya adalah *${json.judul}*`
      )
    }

    if (teks === jawaban) {
      let user = global.db.data.users[m.sender]
      let bonusLimit = Math.floor(Math.random() * 3) + 1

      user.exp += this.tebaklagu[id][2]
      user.limit += bonusLimit

      await this.reply(
        m.chat,
        `🎉 *BENAR!*\n\n🎵 *${json.judul}*\n⭐ +${this.tebaklagu[id][2]} XP\n⚡ +${bonusLimit} limit`,
        m
      )

      clearTimeout(this.tebaklagu[id][3])
      delete this.tebaklagu[id]
    } else if (similarity(teks, jawaban) >= threshold) {
      m.reply('🤏 *Dikit lagi!*')
    } else {
      m.reply('❌ *Salah!*')
    }
  }

  return !0
}

handler.exp = 0

export default handler