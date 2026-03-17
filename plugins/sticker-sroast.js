import axios from 'axios'
import { Sticker } from 'wa-sticker-formatter'

const MODES = ['white', 'dark']

let handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    if (!text) {
      return m.reply(
`Format:
${usedPrefix + command} [white/dark] text1 | text2 | text3

Contoh:
${usedPrefix + command} eh lu kalok gabisa ngoding jangan maksa deh kacung | GG BANG CODENYA | idiot coding copy sana sini ngapain di publish

Mode:
${usedPrefix + command} dark nyoba | aja | bang`
      )
    }

    await m.react('🕒')

    // ===== mode opsional di awal =====
    let mode = 'white'
    let raw = text.trim()

    let firstWord = raw.split(/\s+/)[0]?.toLowerCase()
    if (MODES.includes(firstWord)) {
      mode = firstWord
      raw = raw.slice(firstWord.length).trim()
    }

    const parts = raw.split('|').map(v => v.trim()).filter(v => v.length)
    const t1 = parts[0] || '-'
    const t2 = (parts[1] || '-').toUpperCase()
    const t3 = parts[2] || '-'

    // ===== call API =====
    const url =
      `${APIs.scrlxrd}/api/maker/sroast` +
      `?apikey=${APIKeys[APIs.scrlxrd]}` +
      `&t1=${encodeURIComponent(t1)}` +
      `&t2=${encodeURIComponent(t2)}` +
      `&t3=${encodeURIComponent(t3)}` +
      `&mode=${encodeURIComponent(mode)}`

    const resp = await axios.get(url, { responseType: 'arraybuffer' })
    const imgBuffer = Buffer.from(resp.data)

    const packName = global.stickpack || global.namebot || 'Sticker Pack'
    const authorName = global.stickauth || global.author || 'Bot'

    const stiker = await createStickerFromBuffer(imgBuffer, packName, authorName, 80)

    await conn.sendFile(m.chat, stiker, 'sroast.webp', '', m, '', { asSticker: true })
    await m.react('✅')
  } catch (e) {
    console.error('SROAST ERROR:', e)
    await m.react('❌')
    m.reply('❌ Sroast error, coba lagi.')
  }
}

handler.help = ['sroast [white/dark] <text1 | text2 | text3>']
handler.tags = ['sticker']
handler.command = /^(sroast|stickerroasting)$/i
handler.limit = true
handler.register = false
handler.group = true

export default handler

async function createStickerFromBuffer(imgBuffer, packName, authorName, quality = 80) {
  const stickerMetadata = {
    type: 'crop',
    pack: packName,
    author: authorName,
    quality
  }
  return new Sticker(imgBuffer, stickerMetadata).toBuffer()
}