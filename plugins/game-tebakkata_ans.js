import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat
  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  const qtxt = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s*\*?.*teka/i.test(qtxt)) return !0
  if (/^(teka|bantuan)$/i.test((m.text || '').trim())) return !0

  this.tebakkata = this.tebakkata || {}
  if (!(id in this.tebakkata)) return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id !== this.tebakkata[id][0].id) return !0

  const json = this.tebakkata[id][1] || {}
  const reward = this.tebakkata[id][2] || { exp: 0, limit: 0 }

  if (/^((me)?nyerah|surr?ender)$/i.test((m.text || '').trim())) {
    clearTimeout(this.tebakkata[id][3])
    delete this.tebakkata[id]
    return m.reply('😔 *Yah Menyerah :( !*')
  }

  const jawaban = (json.jawaban || '').toLowerCase().trim()
  const teks = (m.text || '').toLowerCase().trim()

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  const user = global.db.data.users[m.sender]

  if (teks === jawaban) {
    user.exp = (user.exp || 0) + (Number(reward.exp) || 0)
    user.limit = (user.limit || 0) + (Number(reward.limit) || 0)

    await this.reply(
      m.chat,
      `✅ *BENAR!*\n✨ +${reward.exp} XP\n⚡ +${reward.limit} limit`,
      m
    )

    clearTimeout(this.tebakkata[id][3])
    delete this.tebakkata[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit Lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0