// plugins/setcmd.js (ESM)

let handler = async (m, { text, usedPrefix, command }) => {
  if (!m.quoted) throw `Balas *stiker* dengan perintah *${usedPrefix + command} <teks>*`

  if (!text || !text.trim())
    throw `Penggunaan:\n${usedPrefix + command} <teks>\n\nContoh:\n${usedPrefix + command} tes`

  // Pastikan reply itu sticker
  const q = m.quoted
  const isSticker =
    q.mtype === 'stickerMessage' ||
    /sticker/i.test(q.type || '') ||
    (q.msg?.mimetype && /webp/i.test(q.msg.mimetype)) ||
    (q.mimetype && /webp/i.test(q.mimetype))

  if (!isSticker) throw `Itu bukan stiker. Balas *stiker* ya.`

  // Ambil fileSha256 dari beberapa kemungkinan struktur
  const sha =
    q.fileSha256 ||
    q.msg?.fileSha256 ||
    q.message?.stickerMessage?.fileSha256 ||
    q?.mediaKey?.fileSha256 ||
    q?.msg?.mediaKey?.fileSha256

  if (!sha) throw 'SHA256 Hash Missing (stiker ini tidak punya fileSha256)'

  // jadikan string supaya bisa jadi key object
  const hash = Buffer.isBuffer(sha) ? sha.toString('base64') : String(sha)

  // pastikan db path benar
  global.db.data.sticker = global.db.data.sticker || {}
  const sticker = global.db.data.sticker

  if (sticker[hash]?.locked) throw 'Kamu tidak punya izin untuk mengubah perintah stiker ini'

  sticker[hash] = {
    text: text.trim(),
    mentionedJid: m.mentionedJid || [],
    creator: m.sender,
    at: Date.now(),
    locked: false
  }

  m.reply('✅ Success! Setcmd tersimpan.')
}

handler.help = ['setcmd <teks>']
handler.tags = ['database']
handler.command = /^setcmd$/i

export default handler