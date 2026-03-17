function msToDate(ms) {
  let days = Math.floor(ms / (24 * 60 * 60 * 1000))
  let hours = Math.floor(ms / (60 * 60 * 1000)) % 24
  let minutes = Math.floor(ms / (60 * 1000)) % 60
  return `${days} hari ${hours} jam ${minutes} menit`
}

async function getJoinedGroups(conn) {
  const groups = await conn.groupFetchAllParticipating().catch(() => ({}))
  return groups || {}
}

let handler = async (m, { conn, text, command, usedPrefix, isOwner }) => {
  let chats = global.db.data.chats || (global.db.data.chats = {})

  // ambil grup yang bot MASIH tergabung sekarang
  let joinedGroups = await getJoinedGroups(conn)
  let allGroups = Object.keys(joinedGroups)

  if (!allGroups.length) {
    return m.reply('Bot belum tergabung di grup manapun.')
  }

  switch (command) {
    /* ================= LIST SEMUA GRUP ================= */
    case 'listsewa': {
      let teks = '📋 *Daftar Semua Grup Bot*\n\n'

      allGroups.forEach((id, i) => {
        let data = chats[id] || {}
        let name = joinedGroups[id]?.subject || 'Tidak diketahui'

        let status = '♾️ Permanen / belum disewa'
        if (data.expired && data.expired > Date.now()) {
          status = `⏳ ${msToDate(data.expired - Date.now())}`
        } else if (data.expired && data.expired <= Date.now()) {
          status = '⚠️ Sewa habis'
        }

        teks += `*${i + 1}.* ${name}\n🆔 ${id}\n${status}\n\n`
      })

      return m.reply(teks)
    }

    /* ================= CEK DETAIL ================= */
    case 'ceksewa': {
      if (!text) throw `Contoh:\n${usedPrefix}ceksewa 1`

      let i = parseInt(text) - 1
      if (!allGroups[i]) throw 'Nomor tidak valid'

      let id = allGroups[i]
      let data = chats[id] || {}
      let name = joinedGroups[id]?.subject || 'Tidak diketahui'

      let status = '♾️ Permanen / belum disewa'
      if (data.expired && data.expired > Date.now()) {
        status = `⏳ ${msToDate(data.expired - Date.now())}`
      } else if (data.expired && data.expired <= Date.now()) {
        status = '⚠️ Sewa habis'
      }

      return m.reply(
        `⏳ *Info Grup*\n\n` +
        `📛 Nama: ${name}\n` +
        `🆔 ID: ${id}\n` +
        `📌 Status: ${status}`
      )
    }

    /* ================= TAMBAH SEWA ================= */
    case 'tambahsewa': {
      if (!isOwner) throw 'Owner only'

      let [no, hari] = text.split(' ')
      if (!no || !hari) throw `Contoh:\n${usedPrefix}tambahsewa 1 30`

      let i = parseInt(no) - 1
      hari = parseInt(hari)

      if (!allGroups[i] || isNaN(hari)) throw 'Input tidak valid'

      let id = allGroups[i]
      chats[id] = chats[id] || {}

      let base = chats[id].expired && chats[id].expired > Date.now()
        ? chats[id].expired
        : Date.now()

      chats[id].expired = base + hari * 86400000

      return m.reply(
        `✅ Sewa ditambah ${hari} hari\n` +
        `⏳ Sekarang: ${msToDate(chats[id].expired - Date.now())}`
      )
    }

    /* ================= KURANG SEWA ================= */
    case 'kurangsewa': {
      if (!isOwner) throw 'Owner only'

      let [no, hari] = text.split(' ')
      if (!no || !hari) throw `Contoh:\n${usedPrefix}kurangsewa 1 5`

      let i = parseInt(no) - 1
      hari = parseInt(hari)

      if (!allGroups[i] || isNaN(hari)) throw 'Input tidak valid'

      let id = allGroups[i]
      chats[id] = chats[id] || {}

      if (!chats[id].expired) {
        return m.reply('Grup ini belum punya masa sewa.')
      }

      chats[id].expired -= hari * 86400000

      if (chats[id].expired <= Date.now()) delete chats[id].expired

      return m.reply(`⚠️ Sewa dikurangi ${hari} hari`)
    }
  }
}

handler.help = [
  'listsewa',
  'ceksewa <nomor>',
  'tambahsewa <nomor> <hari>',
  'kurangsewa <nomor> <hari>'
]
handler.tags = ['owner', 'info']
handler.command = /^(listsewa|ceksewa|tambahsewa|kurangsewa)$/i
handler.rowner = true

export default handler