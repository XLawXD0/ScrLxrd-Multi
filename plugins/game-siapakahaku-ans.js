import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  const id = m.chat

  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  const quotedText = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s+.*who/i.test(quotedText)) return !0

  if (/^\s*(who|bantuan)\s*$/i.test((m.text || '').trim())) return !0

  this.siapakahaku = this.siapakahaku || {}
  if (!(id in this.siapakahaku)) return m.reply('Soal itu telah berakhir')

  const room = this.siapakahaku[id]
  const soalMsg = room?.[0]
  if (!soalMsg || m.quoted.id !== soalMsg.id) return !0

  const isSurrender = /^((me)?nyerah|surr?ender)$/i.test(m.text)
  if (isSurrender) {
    clearTimeout(room[3])
    delete this.siapakahaku[id]
    return this.reply(m.chat, '*Yah Menyerah :( !*', m)
  }

  const json = room[1] || {}
  const jawaban = String(json.jawaban || '').toLowerCase().trim()
  const teks = String(m.text || '').toLowerCase().trim()

  if (!jawaban) return !0

  if (teks === jawaban) {
    const users = global.db.data.users[m.sender] || (global.db.data.users[m.sender] = {})
    const bonusXP = Number(room[2]) || 0
    const bonusLimit = Math.floor(Math.random() * 3) + 1

    users.exp = (users.exp || 0) + bonusXP
    users.limit = (users.limit || 0) + bonusLimit

    await this.reply(
      m.chat,
      `✅ *Benar!*\n+${bonusXP} XP\n+${bonusLimit} limit`,
      m
    )

    clearTimeout(room[3])
    delete this.siapakahaku[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit Lagi!*')
  } else {
    this.reply(m.chat, '❌ *Salah!*', m)
  }

  return !0
}

export const exp = 0