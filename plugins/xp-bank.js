let handler = async (m, { conn, usedPrefix }) => {
    let target = m.mentionedJid[0] || (m.quoted ? m.quoted.sender : m.sender)
    let user = global.db.data.users[target]

    if (!user) return m.reply('Pengguna tidak terdaftar di database.')

    // Paksa jadi angka untuk mencegah NaN
    let name = user.name || conn.getName(target)
    let exp = parseInt(user.exp) || 0
    let limit = parseInt(user.limit) || 0
    let balance = parseInt(user.money) || 0
    let atm = parseInt(user.bank) || 0
    let level = parseInt(user.level) || 0
    let role = user.role || 'Warga Sipil'

    let capt = `乂  *🏦 B A N K - U S E R 🏦* 乂\n\n`
    capt += `  ◦  *👤 Nama* : ${name}\n`
    capt += `  ◦  *⭐ Role* : ${role}\n`
    capt += `  ◦  *✨ Exp* : ${exp.toLocaleString()}\n`
    capt += `  ◦  *📊 Limit* : ${limit.toLocaleString()}\n`
    capt += `  ◦  *💰 Saldo* : ${balance.toLocaleString()}\n`
    capt += `  ◦  *📈 Level* : ${level.toLocaleString()}\n`
    capt += `  ◦  *🏧 ATM* : ${atm.toLocaleString()}\n\n`
    capt += `> *${usedPrefix}atm <jumlah>* untuk menabung\n`
    capt += `> *${usedPrefix}pull <jumlah>* untuk menarik uang\n`

    await conn.relayMessage(m.chat, {
        extendedTextMessage: {
            text: capt,
            contextInfo: {
                mentionedJid: [target],
                externalAdReply: {
                    title: 'S C R L X R D - B A N K I N G',
                    body: 'Pantau aset kekayaanmu di sini!',
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    thumbnailUrl: 'https://pomf2.lain.la/f/106ebnd3.jpg',
                    sourceUrl: 'https://lynk.id/scrlxrd'
                }
            }
        }
    }, {})
}

handler.help = ['bank']
handler.tags = ['rpg']
handler.command = /^(bank)$/i
handler.group = true

export default handler