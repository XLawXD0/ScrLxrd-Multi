let inviteRegex = /chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i

let handler = async (m, { conn, text, isOwner }) => {
    if (!text) throw 'Masukkan link grup'

    // ambil code invite
    let inviteMatch = text.match(inviteRegex)
    if (!inviteMatch) throw 'Link grup tidak valid'

    let code = inviteMatch[1]

    // hapus link dari text, lalu ambil angka terakhir sebagai hari
    let sisaText = text.replace(inviteRegex, '').trim()
    let hariMatch = sisaText.match(/(\d{1,3})\s*$/)
    let expired = hariMatch ? parseInt(hariMatch[1]) : 0

    let res
    try {
        res = await conn.groupAcceptInvite(code)
    } catch (e) {
        let msg = String(e?.message || e || '').toLowerCase()

        if (msg.includes('not-authorized')) {
            return m.reply('Bot tidak bisa join karena sebelumnya di-kick\nTunggu ±7 hari')
        }
        if (msg.includes('gone')) {
            return m.reply('Link grup tidak valid atau sudah di-reset admin')
        }
        throw e
    }

    // kalau bukan owner maksimal 3 hari
    if (!isOwner && expired > 3) expired = 3
    expired = Math.min(999, Math.max(0, expired))

    let chats = global.db.data.chats[res] ||= {}
    if (expired > 0) {
        chats.expired = Date.now() + expired * 86400000
    } else {
        delete chats.expired
    }

    m.reply(
        `Berhasil join grup\n` +
        (expired > 0 ? `⏱ Durasi: ${expired} hari` : '♾ Permanen')
    )
}

handler.help = ['join <link> [hari]']
handler.tags = ['owner']
handler.command = /^join$/i
handler.rowner = true

export default handler