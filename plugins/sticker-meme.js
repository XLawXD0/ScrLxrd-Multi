import { sticker } from '../lib/sticker.js'
import { createRequire } from 'module'
import { uploader } from '../lib/upload.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    await m.react('🕒')

    let [atas, bawah] = (text || '').split('|')
    let q    = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''

    if (!mime) {
      await m.react('❌')
      throw `Balas gambar dengan perintah:\n\n${usedPrefix + command} <teks atas>|<teks bawah>`
    }

    const imgBuffer = await q.download()

    // Upload pakai auto fallback uploader
    const bgUrl = await uploader(imgBuffer)

    if (!atas && bawah) atas = ' '

    const memeUrl =
      `https://api.memegen.link/images/custom/` +
      `${encodeURIComponent(atas?.trim() || ' ')}/` +
      `${encodeURIComponent(bawah?.trim() || ' ')}.png` +
      `?background=${encodeURIComponent(bgUrl)}`

    const packName   = global.stickpack  || global.namebot || 'Sticker Pack'
    const authorName = global.stickauth  || global.author  || 'Bot'

    const stiker = await sticker(false, memeUrl, packName, authorName)
    if (!stiker) throw new Error('Gagal membuat sticker')

    await conn.sendFile(m.chat, stiker, 'smeme.webp', '', m, '', { asSticker: true })
    await m.react('✅')

  } catch (e) {
    console.error('SMEME ERROR:', e)
    await m.react('❌')
    throw e
  }
}

handler.help     = ['smeme <teks atas>|<teks bawah>']
handler.tags     = ['sticker']
handler.command  = /^(smeme)$/i
handler.limit    = true
handler.register = true

export default handler