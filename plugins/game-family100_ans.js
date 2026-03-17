import similarity from 'similarity'
const threshold = 0.72

export async function before(m) {
  let id = m.chat
  if (
    !this.family100 ||
    !this.family100[id] ||
    !m.quoted ||
    !m.quoted.fromMe ||
    !m.text
  ) return !0

  let [msg, json, terjawab, winScore, timer] = this.family100[id]

  if (m.quoted.id !== msg.id) return !0

  let text = m.text.toLowerCase().trim()
  let isSurrender = /^((me)?nyerah|surr?ender)$/i.test(text)

  clearTimeout(timer)
  this.family100[id][4] = setTimeout(async () => {
    let jawaban = json.jawaban.map((v, i) => `(${i + 1}) ${v}`).join('\n')
    await this.reply(
      m.chat,
      `⏰ *WAKTU HABIS!*\n\n*Jawaban:*\n${jawaban}`,
      msg
    )
    delete this.family100[id]
  }, 60000)

  if (isSurrender) {
    let jawaban = json.jawaban.map((v, i) => `(${i + 1}) ${v}`).join('\n')
    await this.reply(
      m.chat,
      `🏳️ *MENYERAH!*\n\n*Jawaban:*\n${jawaban}`,
      msg
    )
    delete this.family100[id]
    return !0
  }

  let idx = json.jawaban.findIndex(
    v => v.toLowerCase() === text
  )

  if (idx < 0) {
    let belum = json.jawaban.filter((_, i) => !terjawab[i])
    let maxSim = Math.max(...belum.map(v => similarity(v.toLowerCase(), text)))
    if (maxSim >= threshold) m.reply('🤏 *Dikit lagi!*')
    else m.reply('❌ *Salah!*')
    return !0
  }

  if (terjawab[idx]) {
    m.reply('⚠️ Jawaban itu sudah dijawab!')
    return !0
  }
  terjawab[idx] = m.sender
  let user = global.db.data.users[m.sender]
  user.exp += winScore

  let selesai = terjawab.every(v => v)
  let list = json.jawaban.map((v, i) =>
    terjawab[i]
      ? `(${i + 1}) ${v} @${terjawab[i].split('@')[0]}`
      : `(${i + 1}) _ _ _ _`
  ).join('\n')

  let caption = `
✅ *BENAR!*
+${winScore} XP

${list}
${selesai ? '\n🎉 *SEMUA JAWABAN TERJAWAB!*' : ''}
`.trim()

  await this.reply(m.chat, caption, msg, {
    mentions: this.parseMention(caption)
  })

  if (selesai) {
    clearTimeout(this.family100[id][4])
    delete this.family100[id]
  }

  return !0
}

export const exp = 0