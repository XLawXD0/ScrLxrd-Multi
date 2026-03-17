import { uploader } from '../lib/upload.js'
import fetch from 'node-fetch'

let handler = async (m, { conn, usedPrefix, command, args }) => {
  try {
    const q    = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''

    if (!/image\/(jpe?g|png|webp)/i.test(mime)) {
      return m.reply(
        `Kirim/Reply foto dengan caption:\n` +
        `${usedPrefix + command}\n\n` +
        `Contoh:\n` +
        `${usedPrefix}hd\n` +
        `${usedPrefix}hd 2\n` +
        `${usedPrefix}hdr`
      )
    }

    let scale = 2
    if (/^hdr$/i.test(command)) scale = 4
    if (/^hd$/i.test(command) && args?.[0] === '2') scale = 4

    await m.react('🕒')

    const imgBuffer = await q.download()
    if (!imgBuffer) throw new Error('Gagal mengambil gambar.')

    // Upload pakai lib/upload.js
    const imgUrl = await uploader(imgBuffer)
    if (!imgUrl) throw new Error('URL upload tidak ditemukan.')

    // Fix: query string pakai & bukan ?
    const apiUrl =
      `${APIs.scrlxrd}/api/ai/upscale2` +
      `?apikey=${APIKeys[APIs.scrlxrd]}` +
      `&url=${encodeURIComponent(imgUrl)}` +
      `&scale=${scale}`

    const res = await fetch(apiUrl)
    if (!res.ok) throw new Error(`Upscale error (${res.status})`)

    const out = await res.arrayBuffer()
    if (!out?.byteLength) throw new Error('Hasil upscale kosong.')

    await m.react('✅')
    return conn.sendFile(m.chat, Buffer.from(out), 'hd.png', `✅ Upscale selesai (x${scale})`, m)

  } catch (e) {
    console.error('HD UPSCALE ERROR:', e)
    await m.react('❌')
    return m.reply('❌ Gagal HD, coba lagi.')
  }
}

handler.help    = ['hd', 'hdr']
handler.tags    = ['tools']
handler.command = /^(hd|hdr)$/i
handler.limit   = true

export default handler