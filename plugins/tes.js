import axios from 'axios'
import { Sticker, StickerTypes } from 'wa-sticker-formatter'

const FALLBACK_URL = 'https://scrlxrd.web.id/uploads/mlg0xlsjdirz80.webp'
let handler = async (m, { conn }) => {
  try {
    const inputUrl = FALLBACK_URL
    const directUrl = await resolveDirectImageUrl(inputUrl)
    const { data } = await axios.get(directUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(data)
    const pack = global.stickpack || global.packname || global.namebot || 'Sticker Pack'
    const author = global.stickauth || global.author || 'Bot'

    const stickerBuffer = await new Sticker(buffer, {
      type: StickerTypes.FULL,
      pack,
      author,
      quality: 70
    }).toBuffer()

    await conn.sendMessage(m.chat, { sticker: stickerBuffer }, { quoted: m })
  } catch (e) {
    console.error('TES STICKER ERROR:', e?.response?.data || e)
    m.reply(`Gagal mengirim stiker.\n\nAlasan: ${e?.message || e}`)
  }
}

handler.customPrefix = /^(tes|bot|test)$/i
handler.command = new RegExp()

export default handler

async function resolveDirectImageUrl(url) {
  if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url)) return url

  const html = (await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  })).data

  const og =
    html.match(/property="og:image"\s+content="([^"]+)"/i)?.[1] ||
    html.match(/content="([^"]+)"\s+property="og:image"/i)?.[1]

  if (!og) throw new Error('Gagal ambil direct image dari halaman (og:image tidak ketemu).')

  return og
}