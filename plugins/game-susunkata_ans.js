import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  const id = m.chat

  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  const quotedText = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s+.*suska/i.test(quotedText)) return !0
  if (/^\s*(suska|bantuan)\s*$/i.test(m.text.trim())) return !0

  this.susunkata = this.susunkata || {}
  if (!(id in this.susunkata)) return m.reply('Soal itu telah berakhir')

  const room = this.susunkata[id]
  if (!room || m.quoted.id !== room[0].id) return !0

  const isSurrender = /^((me)?nyerah|surr?ender)$/i.test(m.text)
  if (isSurrender) {
    clearTimeout(room[3])
    delete this.susunkata[id]
    return this.reply(m.chat, '*Yah Menyerah 😢*', m)
  }

  const json = room[1]
  const jawaban = json.jawaban.toLowerCase().trim()
  const teks = m.text.toLowerCase().trim()

  if (teks === jawaban) {
    const user = global.db.data.users[m.sender]
    const bonusMoney = Number(room[2]) || 0
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    user.money = (user.money || 0) + bonusMoney
    user.limit = (user.limit || 0) + bonusLimit

    await this.reply(
      m.chat,
      `🎉 *Benar!*
+${bonusMoney} money
+${bonusLimit} limit`,
      m
    )

    clearTimeout(room[3])
    delete this.susunkata[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0