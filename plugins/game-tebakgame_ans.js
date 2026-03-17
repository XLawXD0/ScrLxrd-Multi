import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat
  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0

  const qtxt = (m.quoted.text || m.quoted.caption || '').toString()
  if (!/Ketik\s*\*?.*hgame/i.test(qtxt)) return !0
  if (/^hgame$/i.test((m.text || '').trim())) return !0

  this.tebakgames = this.tebakgames || {}
  if (!(id in this.tebakgames)) return m.reply('❗ Soal itu telah berakhir')

  if (m.quoted.id !== this.tebakgames[id][0].id) return !0

  const json = this.tebakgames[id][1] || {}
  const reward = this.tebakgames[id][2] || { exp: 0, limit: 0 }

  if (/^((me)?nyerah|surr?ender)$/i.test((m.text || '').trim())) {
    clearTimeout(this.tebakgames[id][3])
    delete this.tebakgames[id]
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

    clearTimeout(this.tebakgames[id][3])
    delete this.tebakgames[id]
  } else if (similarity(teks, jawaban) >= threshold) {
    m.reply('❗ *Dikit Lagi!*')
  } else {
    m.reply('❌ *Salah!*')
  }

  return !0
}

export const exp = 0