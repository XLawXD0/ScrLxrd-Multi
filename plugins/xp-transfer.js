let handler = async (m, { conn, args, usedPrefix, command, DevMode }) => {
  const help = `
Gunakan format:
${usedPrefix + command} <type> <jumlah> <@tag>

Contoh:
• ${usedPrefix + command} bank 1000 @tag
• ${usedPrefix + command} limit 2 @tag

List yang bisa di transfer:
🏦 Bank (bank/tabungan/atm)
🏷️ Limit
`.trim()

  try {
    if (!args || args.length < 3) return conn.reply(m.chat, help, m)

    const typeRaw = (args[0] || '').toLowerCase()
    const amountRaw = args[1]
    const targetRaw = args[2]

    // type only bank/limit
    const type =
      ['bank', 'tabungan', 'atm'].includes(typeRaw) ? 'bank'
      : typeRaw === 'limit' ? 'limit'
      : null

    if (!type) return conn.reply(m.chat, `❌ Type tidak valid.\n\n${help}`, m)

    const count = parseInt(amountRaw)
    if (!Number.isFinite(count) || count < 1) {
      return conn.reply(m.chat, `❌ Jumlah tidak valid.\n\n${help}`, m)
    }

    // target wajib mention / nomor
    let who = m.mentionedJid?.[0]
    if (!who) {
      const num = (targetRaw || '').replace(/[@ .+-]/g, '').trim()
      if (!num) return conn.reply(m.chat, '❌ Tag salah satu, atau ketik nomornya!', m)
      who = num + '@s.whatsapp.net'
    }

    if (who === m.sender) return conn.reply(m.chat, '❌ Tidak bisa transfer ke diri sendiri.', m)

    const users = global.db.data.users
    if (!users[m.sender]) users[m.sender] = {}
    if (!users[who]) users[who] = {}

    // init default (sesuai DB kamu: money, limit, bank)
    users[m.sender].limit = parseInt(users[m.sender].limit) || 0
    users[who].limit = parseInt(users[who].limit) || 0

    users[m.sender].bank = parseInt(users[m.sender].bank) || 0
    users[who].bank = parseInt(users[who].bank) || 0

    // ===== TRANSFER LIMIT =====
    if (type === 'limit') {
      if (users[m.sender].limit < count) {
        return conn.reply(m.chat, `❌ Limit kamu tidak cukup untuk transfer ${count}.`, m)
      }

      users[m.sender].limit -= count
      try {
        users[who].limit += count
        return conn.reply(
          m.chat,
          `✅ Berhasil transfer *${count}* limit ke @${who.split('@')[0]}`,
          m,
          { mentions: [who] }
        )
      } catch (e) {
        users[m.sender].limit += count
        throw e
      }
    }

    // ===== TRANSFER BANK =====
    if (type === 'bank') {
      if (users[m.sender].bank < count) {
        return conn.reply(m.chat, `❌ Saldo bank kamu tidak cukup untuk transfer ${count}.`, m)
      }

      users[m.sender].bank -= count
      try {
        users[who].bank += count
        return conn.reply(
          m.chat,
          `✅ Berhasil transfer *${count}* uang bank ke @${who.split('@')[0]}`,
          m,
          { mentions: [who] }
        )
      } catch (e) {
        users[m.sender].bank += count
        throw e
      }
    }

  } catch (e) {
    console.error('Transfer error:', e)
    conn.reply(m.chat, `❌ Gagal transfer.\n${String(e?.message || e)}`, m)

    if (DevMode) {
      for (let jid of global.owner
        .map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net')
        .filter(v => v !== conn.user.jid)
      ) {
        conn.reply(
          jid,
          `Transfer.js error\nNo: *${m.sender.split('@')[0]}*\nCommand: *${m.text}*\n\n*${String(e?.stack || e)}*`,
          m
        )
      }
    }
  }
}

handler.help = ['tf <bank|limit> <jumlah> <@tag>']
handler.tags = ['xp']
handler.command = /^(transfer|tf)$/i
handler.group = true

export default handler