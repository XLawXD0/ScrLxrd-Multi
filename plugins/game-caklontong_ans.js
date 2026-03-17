import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  if (!m.quoted || !m.text) return !0

  const id = m.chat

  const quotedText =
    m.quoted.text ||
    m.quoted.msg?.text ||
    m.quoted.caption ||
    ''

  if (!/calo/i.test(quotedText)) return !0
  if (/^(calo|bantuan)$/i.test(m.text.trim())) return !0

  this.caklontong = this.caklontong || {}
  if (!(id in this.caklontong))
    return m.reply('❌ Soal itu telah berakhir')

  if (m.quoted.id !== this.caklontong[id][0].id) return !0

  const json = this.caklontong[id][1]
  const jawaban = (json.jawaban || '').toLowerCase().trim()
  const teks = m.text.toLowerCase().trim()

  if (teks === jawaban) {
    const user = global.db.data.users[m.sender]
    const bonusMoney = Number(this.caklontong[id][2]) || 0
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    user.money = (user.money || 0) + bonusMoney
    user.limit = (user.limit || 0) + bonusLimit

    await this.reply(
      m.chat,
      `🎉 *BENAR!*\n\n+${bonusMoney} money\n+${bonusLimit} limit\n\n${json.deskripsi || ''}`.trim(),
      m
    )

    clearTimeout(this.caklontong[id][3])
    delete this.caklontong[id]
  } 
  else if (similarity(teks, jawaban) >= threshold) {
    m.reply('🤏 *Dikit lagi!*')
  } 
  else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0