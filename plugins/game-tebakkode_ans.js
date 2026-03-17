import similarity from 'similarity'
const threshold = 0.72

const ABCD = ['A', 'B', 'C', 'D']

function normalize(s = '') {
  return String(s).toLowerCase().trim().replace(/\s+/g, ' ')
}

export async function before(m, { conn }) {
  conn = conn || this
  let id = m.chat

  if (!m.quoted || !m.quoted.fromMe || !m.text) return !0
  if (!/hcode/i.test(m.quoted.text)) return !0

  conn.tebakkode = conn.tebakkode || {}
  if (!(id in conn.tebakkode)) return m.reply('Soal itu telah berakhir')

  if (m.quoted.id !== conn.tebakkode[id][0].id) return !0

  const room = conn.tebakkode[id]
  const json = room[1]
  const pilihan = (json.pilihan || []).slice(0, 4)

  if (/^(menyerah|nyerah|surr?ender)$/i.test(m.text)) {
    clearTimeout(room[4])
    delete conn.tebakkode[id]
    return m.reply(`😔 *Menyerah!*\nJawabannya: *${json.jawaban}*`)
  }

  const inputRaw = (m.text || '').trim()
  const input = normalize(inputRaw)
  const jawaban = normalize(json.jawaban || '')

  let picked = null
  const abcd = inputRaw.trim().toUpperCase()
  if (ABCD.includes(abcd)) {
    const idx = ABCD.indexOf(abcd)
    picked = normalize(pilihan[idx] ?? '')
  } else {
    picked = input
  }

  let user = global.db.data.users[m.sender]
  user.exp = user.exp || 0
  user.limit = user.limit || 0

  if (picked === jawaban) {
    const xp = room[2]
    const lim = room[3]

    user.exp += xp
    user.limit += lim

    await conn.reply(
      m.chat,
      `✅ *BENAR!*\n+${xp} XP\n+${lim} limit\n\n${json.deskripsi || ''}`.trim(),
      m
    )

    clearTimeout(room[4])
    delete conn.tebakkode[id]
    return !0
  }

  const sim = similarity(picked, jawaban)
  if (sim >= threshold) return m.reply('❗ *Dikit lagi!*')

  return m.reply('❌ *Salah!*')
}

export const exp = 0