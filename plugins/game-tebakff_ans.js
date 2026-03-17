import similarity from 'similarity'
const threshold = 0.72

let handler = m => m

handler.before = async function (m) {
  let id = m.chat
  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  let qtxt = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s+.*epec/i.test(qtxt)) return !0

  this.tebakepep = this.tebakepep || {}
  if (!(id in this.tebakepep)) return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id !== this.tebakepep[id][0].id) return !0

  let json = this.tebakepep[id][1] || {}
  let reward = this.tebakepep[id][2] || { money: 0, exp: 0, limit: 0 }
  let jawaban = (json.jawaban || '').toLowerCase().trim()
  let teks = (m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  let users = global.db.data.users[m.sender]

  if (/^(nyerah|menyerah|surr(ender)?)$/i.test(m.text.trim())) {
    clearTimeout(this.tebakepep[id][3])
    delete this.tebakepep[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya adalah *${(json.jawaban || '').toUpperCase()}*`)
  }

  if (teks === jawaban) {
    users.money = (users.money || 0) + (Number(reward.money) || 0)
    users.limit = (users.limit || 0) + (Number(reward.limit) || 0)
    users.exp = (users.exp || 0) + (Number(reward.exp) || 0)

    await this.reply(
      m.chat,
      `✅ *BENAR!*\n\n🎯 Jawaban: *${(json.jawaban || '').toUpperCase()}*\n💰 +${reward.money} money\n⚡ +${reward.limit} limit\n✨ +${reward.exp} exp`,
      m
    )

    clearTimeout(this.tebakepep[id][3])
    delete this.tebakepep[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

handler.exp = 0
export default handler