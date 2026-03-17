import axios from 'axios'
import { Sticker } from 'wa-sticker-formatter'
import uploadImage from '../lib/uploadImage.js'

const OWNER_NUMBER = '6285520784068'

const COLORS = [
  'red','blue','green','yellow','black','white','purple','brown','orange',
  'cyan','magenta','pink','gray','grey','lime','gold','silver','snow'
]

let handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    let q = m.quoted ? m.quoted : m

    // ===== owner protection =====
    let quotedSender = q.sender || m.sender
    let quotedNum = quotedSender.replace(/[^0-9]/g, '')
    let senderNum = m.sender.replace(/[^0-9]/g, '')

    if (quotedNum.includes(OWNER_NUMBER) && !senderNum.includes(OWNER_NUMBER)) {
      return m.reply('❌ Kamu tidak bisa membuat QC dari chat owner.')
    }

    // ===== parse color & text =====
    let args = text ? text.split(' ') : []
    let color = 'snow'
    let txt = ''

    if (args.length && COLORS.includes(args[0].toLowerCase())) {
      color = args.shift().toLowerCase()
      txt = args.join(' ')
    } else {
      txt = text
    }

    if (!txt) {
      txt = typeof q.text === 'string' ? q.text : ''
    }

    if (!txt) {
      throw `Example:\n${usedPrefix + command} halo\n${usedPrefix + command} black halo`
    }

    // ===== avatar =====
    let avatar = await conn.profilePictureUrl(q.sender, 'image')
      .catch(() => 'https://telegra.ph/file/320b066dc81928b782c7b.png')

    avatar = /tele/.test(avatar)
      ? avatar
      : await uploadImage((await conn.getFile(avatar)).data)

    let name = q.name || await conn.getName(q.sender)

    // ===== call API QC =====
    let api = `https://api.deline.web.id/maker/qc`
    let res = await axios.get(api, {
      params: {
        text: txt,
        color,
        avatar,
        nama: name
      },
      responseType: 'arraybuffer'
    })

    let buffer = Buffer.from(res.data)

    // ===== make sticker =====
    let sticker = await createSticker(buffer, stickpack, stickauth)

    if (!sticker) throw 'QC gagal'

    await conn.sendFile(m.chat, sticker, 'qc.webp', '', m)

  } catch (e) {
    console.error(e)
    m.reply('❌ QC error, coba lagi')
  }
}

handler.help = ['qc']
handler.tags = ['sticker']
handler.command = /^(qc|fakechat|fc)$/i
handler.limit = true
handler.group = true

export default handler

async function createSticker(buffer, pack, author) {
  try {
    return await new Sticker(buffer, {
      type: 'full',
      pack,
      author,
      quality: 80
    }).toBuffer()
  } catch {
    return null
  }
}