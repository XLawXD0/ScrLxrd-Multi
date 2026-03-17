import axios from 'axios'

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  try {
    const cmd = command.toLowerCase()
    await m.react('🕒')

    // =================
    // YTMP3
    // =================
    if (cmd === 'ytmp3' || cmd === 'yta') {
      if (!args[0])
        return m.reply(`Contoh:\n${usedPrefix + command} https://youtu.be/xxxx`)

      const url = args[0]
      if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url))
        return m.reply('🔗 URL YouTube tidak valid.')

      const api =
        `${APIs.scrlxrd}/api/downloader/ytmp3` +
        `?apikey=${APIKeys[APIs.scrlxrd]}` +
        `&url=${encodeURIComponent(url)}`

      const { data } = await axios.get(api)
      if (!data?.status || !data?.result?.download)
        throw 'Gagal mengambil audio.'

      const r = data.result

      const caption =
        `🎵 *YouTube MP3 Downloader*\n\n` +
        `📌 Judul   : ${r.title}\n` +
        `👤 Author  : ${r.author}\n` +
        `🎚️ Quality : ${r.quality} kbps\n` +
        `📦 Format  : ${r.format}`

      await conn.sendMessage(m.chat, {
        image: { url: r.thumbnail },
        caption
      }, { quoted: m })

      await conn.sendMessage(m.chat, {
        audio:    { url: r.download },
        mimetype: 'audio/mpeg',
        fileName: r.filename || `${r.title}.mp3`
      }, { quoted: m })

      await m.react('✅')
      return
    }

    // =================
    // YTMP4
    // =================
    if (cmd === 'ytmp4') {
      if (!args[0])
        return m.reply(`Contoh:\n${usedPrefix + command} https://youtu.be/xxxx`)

      const url = args[0]
      if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url))
        return m.reply('🔗 URL YouTube tidak valid.')

      const api =
        `${APIs.scrlxrd}/api/downloader/ytmp4` +
        `?apikey=${APIKeys[APIs.scrlxrd]}` +
        `&url=${encodeURIComponent(url)}`

      const { data } = await axios.get(api)
      if (!data?.status || !data?.result?.download)
        throw 'Gagal mengambil video.'

      const r = data.result

      const caption =
        `🎬 *YouTube MP4 Downloader*\n\n` +
        `📺 Judul   : ${r.title}\n` +
        `👤 Author  : ${r.author}\n` +
        `📦 Format  : ${r.format}\n` +
        `📀 Quality : ${r.quality}p`

      await conn.sendMessage(m.chat, {
        video:    { url: r.download },
        mimetype: 'video/mp4',
        fileName: r.filename || `${r.title}.mp4`,
        caption
      }, { quoted: m })

      await m.react('✅')
      return
    }

    // =================
    // PLAY
    // =================
    if (cmd === 'play') {
      if (!text)
        return m.reply(`Contoh:\n${usedPrefix + command} nama lagu`)

      const api =
        `${APIs.scrlxrd}/api/downloader/play` +
        `?apikey=${APIKeys[APIs.scrlxrd]}` +
        `&query=${encodeURIComponent(text)}`

      const { data } = await axios.get(api)
      if (!data?.status || !data?.result)
        throw 'Gagal mengambil data lagu.'

      const r = data.result

      const caption =
        `🎵 *PLAY MUSIC*\n\n` +
        `🔍 Query   : ${r.query}\n` +
        `🎧 Judul   : ${r.title}\n` +
        `📺 Channel : ${r.channel}\n` +
        `⏱️ Durasi  : ${r.duration}\n` +
        `👀 Views   : ${r.views}\n` +
        `📅 Upload  : ${r.upload}\n` +
        `🎚️ Quality : ${r.audio.quality}`

      await conn.sendMessage(m.chat, {
        image: { url: r.thumbnail },
        caption
      }, { quoted: m })

      await conn.sendMessage(m.chat, {
        audio:    { url: r.audio.download },
        mimetype: 'audio/mpeg',
        fileName: r.audio.filename || `${r.title}.mp3`
      }, { quoted: m })

      await m.react('✅')
      return
    }

    // =================
    // PLAYVID
    // =================
    if (cmd === 'playvid') {
      if (!text)
        return m.reply(`Contoh:\n${usedPrefix + command} nama video`)

      const api =
        `${APIs.scrlxrd}/api/downloader/playvid` +
        `?apikey=${APIKeys[APIs.scrlxrd]}` +
        `&query=${encodeURIComponent(text)}`

      const { data } = await axios.get(api)
      if (!data?.status || !data?.result)
        throw 'Gagal mengambil data video.'

      const r = data.result

      const caption =
        `🎬 *PLAY VIDEO*\n\n` +
        `🔍 Query   : ${r.query}\n` +
        `📺 Judul   : ${r.title}\n` +
        `📢 Channel : ${r.channel}\n` +
        `⏱️ Durasi  : ${r.duration}\n` +
        `👀 Views   : ${r.views}\n` +
        `📅 Upload  : ${r.upload}\n` +
        `📀 Quality : ${r.video.quality}`

      await conn.sendMessage(m.chat, {
        video:    { url: r.video.download },
        mimetype: 'video/mp4',
        fileName: r.video.filename || `${r.title}.mp4`,
        caption
      }, { quoted: m })

      await m.react('✅')
      return
    }

  } catch (e) {
    console.error('YT DOWNLOADER ERROR:', e)
    await m.react('❌')
    m.reply('🚩 Gagal memproses permintaan.')
  }
}

handler.help    = ['ytmp3 <url>', 'ytmp4 <url>', 'play <judul>', 'playvid <judul>']
handler.tags    = ['downloader']
handler.command = /^(ytmp3|yta|ytmp4|play|playvid)$/i
handler.limit   = true
handler.register = true

export default handler