let handler = async (m, { args, usedPrefix }) => {
  const db = global.db.data

  let targetChat, hariInput

  if (args[0] && isNaN(parseInt(args[0]))) {
    let raw = args[0]

    if (raw.includes('chat.whatsapp.com/')) {
      const inv = raw.match(/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/)?.[1]
      if (!inv) return m.reply('❌ Link grup tidak valid.')

      targetChat = Object.keys(db.chats).find(jid =>
        jid.endsWith('@g.us') && db.chats[jid]?.inviteCode === inv
      )

      if (!targetChat) return m.reply('❌ Grup tidak ditemukan di database.')
    } else {
      targetChat = raw.includes('@g.us') ? raw : raw + '@g.us'
    }

    hariInput = parseInt(args[1])
  } else {
    if (!m.isGroup)
      return m.reply(`❌ Gunakan di grup atau sertakan ID grup.\n${usedPrefix}addpremgrup <grupid> <hari>`)

    targetChat = m.chat
    hariInput = parseInt(args[0])
  }

  if (!targetChat) return m.reply('❌ Grup tidak ditemukan.')
  if (isNaN(hariInput) || hariInput <= 0) return m.reply('❌ Masukkan jumlah hari.')

  const chat = db.chats[targetChat]
  if (!chat) return m.reply('❌ Data chat tidak ditemukan.')

  const sewaExpired = chat.expired || 0
  const now = Date.now()

  if (!sewaExpired || sewaExpired <= now)
    return m.reply('❌ Grup tidak memiliki sewa bot aktif.')

  const sisaSewa = sewaExpired - now
  const maxHari = Math.floor(sisaSewa / 86400000)
  const finalHari = Math.min(hariInput, maxHari)

  const premExpired = now + finalHari * 86400000

  chat.premgrup = true
  chat.premgrupTime = premExpired

  return m.reply(`✅ PremGrup aktif selama *${finalHari} hari*`)
}

handler.help = ['addpremgrup <grupid/link> <hari>']
handler.tags = ['owner']
handler.command = /^addpremgrup$/i
handler.owner = true

export default handler