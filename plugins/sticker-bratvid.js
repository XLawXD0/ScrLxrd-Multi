import axios from 'axios'
import { Sticker } from 'wa-sticker-formatter'

let handler = async (m, { conn, args }) => {
  let text = args.join(' ') || (m.quoted && m.quoted.text)
  if (!text) return m.reply(`reply / masukan teks\nContoh: .bratvid halo`)

  try {
    await m.react('🕒')

    const url = `${APIs.scrlxrd}/api/maker/bratvid?apikey=${APIKeys[APIs.scrlxrd]}&text=${encodeURIComponent(text)}`
    const buffer = (await axios.get(url, { responseType: 'arraybuffer' })).data

    const packName = global.stickpack || global.namebot || 'Sticker Pack'
    const authorName = global.stickauth || global.author || 'Bot'

    const sticker = await createSticker(buffer, packName, authorName, 10)

    if (sticker) {
      await conn.sendFile(m.chat, sticker, 'sticker.webp', '', m)
      await m.react('✅')
    } else {
      await m.react('❌')
      m.reply('❌ Gagal buat sticker')
    }
  } catch (e) {
    console.error(e)
    await m.react('❌')
    m.reply('yahh error')
  }
}

handler.help = ['bratvid <text>']
handler.tags = ['sticker']
handler.command = /^bratvid$/i
handler.limit = true
handler.register = false
handler.group = true

export default handler

async function createSticker(buffer, packName, authorName, quality) {
  const stickerMetadata = {
    type: 'crop',
    pack: packName,
    author: authorName,
    quality
  }
  return new Sticker(buffer, stickerMetadata).toBuffer()
}