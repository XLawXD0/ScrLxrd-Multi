import fs from 'fs'
import archiver from 'archiver'
import fetch from 'node-fetch'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'

async function uploadCatbox(buffer) {
  const type = await fileTypeFromBuffer(buffer)
  if (!type) throw new Error('Format file tidak dikenali')

  const form = new FormData()
  form.append('reqtype', 'fileupload')
  form.append('fileToUpload', buffer, {
    filename: `upload.${type.ext}`,
    contentType: type.mime
  })

  const res  = await fetch('https://catbox.moe/user/api.php', {
    method:  'POST',
    headers: form.getHeaders(),
    body:    form
  })

  const text = await res.text()
  if (!text.startsWith('http')) throw new Error('Upload gagal Catbox: ' + text)
  return text.trim()
}

function getOwnerJid() {
  let raw = global.owner?.[0]?.[0] || global.owner?.[0] || global.owner
  if (Array.isArray(raw)) raw = raw[0]
  raw = String(raw || '').trim()
  if (!raw) throw new Error('global.owner belum diset')
  if (raw.includes('@s.whatsapp.net')) return raw
  raw = raw.replace(/[^\d]/g, '')
  return raw + '@s.whatsapp.net'
}

const zipName = 'ScrLxrdESM.zip'

let handler = async (m, { conn }) => {
  try {
    const owner = getOwnerJid()
    await m.reply('📦 Membuat backup script...')

    if (fs.existsSync(zipName)) fs.unlinkSync(zipName)

    const output  = fs.createWriteStream(zipName)
    const archive = archiver('zip', { zlib: { level: 9 } })

    archive.on('warning', err => console.warn('ARCHIVE WARNING:', err))
    archive.on('error',   err => { throw err })
    output.on('error',    err => { throw err })

    const done = new Promise((resolve, reject) => {
      output.on('close',  resolve)
      output.on('finish', resolve)
      output.on('end',    resolve)
      output.on('error',  reject)
    })

    archive.pipe(output)
    archive.glob('**/*', {
      ignore: ['node_modules/**', '.git/**', zipName]
    })

    await archive.finalize()
    await done

    const buffer = fs.readFileSync(zipName)
    const size   = (buffer.length / 1024).toFixed(2)

    await m.reply('☁️ Mengupload ke Catbox...')

    const url = await uploadCatbox(buffer)

    fs.unlinkSync(zipName)

    const msg =
      `✅ *BACKUP BERHASIL*\n\n` +
      `🔗 *Download:*\n${url}\n\n` +
      `📦 File : ${zipName}\n` +
      `📏 Size : ${size} KB`

    await conn.sendMessage(owner, { text: msg })
    await m.reply('✅ Link backup dikirim ke owner')

  } catch (e) {
    console.error('BACKUPSC ERROR:', e)
    if (fs.existsSync(zipName)) {
      try { fs.unlinkSync(zipName) } catch {}
    }
    m.reply('❌ Terjadi kesalahan saat backup:\n' + (e?.message || e))
  }
}

handler.help    = ['backupsc']
handler.tags    = ['owner']
handler.command = /^backupsc$/i
handler.owner   = true

export default handler