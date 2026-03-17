import moment from 'moment-timezone'

const timeZone = 'Asia/Jakarta'

let handler = async (m, { conn, command, args, isOwner, isAdmin }) => {
    let chat = global.db.data.chats[m.chat]

    if (!m.isGroup) throw 'Perintah ini hanya bisa digunakan di grup!'
    if (!(isAdmin || isOwner)) throw 'Perintah ini hanya bisa digunakan oleh admin grup!'

    if (command === 'aktif' && args[0] === 'autogc') {

        if (!args[1]) throw 'Format salah!\nContoh:\n.aktif autogc 12.15|12.30'

        let [closeTime, openTime] = args[1].split('|')

        if (!/^\d{1,2}\.\d{1,2}$/.test(closeTime) || !/^\d{1,2}\.\d{1,2}$/.test(openTime))
            throw 'Format waktu harus HH.MM\nContoh: 12.15|12.30'

        chat.autoGc = {
            closeTime,
            openTime,
            lastAction: null
        }

        m.reply(
            `Auto GC diaktifkan\n\n` +
            `🔒 Tutup : ${closeTime}\n` +
            `🔓 Buka : ${openTime}`
        )

    } else if (command === 'mati' && args[0] === 'autogc') {

        delete chat.autoGc
        m.reply('Auto group close/open dinonaktifkan.')

    }
}

handler.command = /^(aktif|mati)$/i
handler.help = [
    'aktif autogc',
    'mati autogc'
]
handler.tags = ['group']
handler.admin = true
handler.group = true

export default handler


/* ================= AUTO CHECK ================= */

setInterval(async () => {

    const conn = global.conn
    if (!conn) return

    const now = moment().tz(timeZone).format('HH.mm')

    for (const chatId of Object.keys(global.db.data.chats)) {

        const chat = global.db.data.chats[chatId]
        if (!chat.autoGc) continue

        const { closeTime, openTime, lastAction } = chat.autoGc

        try {

            if (now === closeTime && lastAction !== 'closed') {

                await conn.groupSettingUpdate(chatId, 'announcement')

                await conn.sendMessage(chatId, {
                    text:
                        `( OTOMATIS ) 𝖦𝖱𝖮𝖴𝖯 𝖢𝖫𝖮𝖲𝖤\n` +
                        `𝖠𝖪𝖠𝖭 𝖣𝖨𝖡𝖴𝖪𝖠 𝖩𝖠𝖬 ${openTime} 𝖶𝖨𝖡`
                })

                chat.autoGc.lastAction = 'closed'
            }

            if (now === openTime && lastAction !== 'opened') {

                await conn.groupSettingUpdate(chatId, 'not_announcement')

                await conn.sendMessage(chatId, {
                    text:
                        `( OTOMATIS ) 𝖦𝖱𝖮𝖴𝖯 𝖮𝖯𝖤𝖭\n` +
                        `𝖠𝖪𝖠𝖭 𝖣𝖨𝖳𝖴𝖳𝖴𝖯 𝖩𝖠𝖬 ${closeTime} 𝖶𝖨𝖡`
                })

                chat.autoGc.lastAction = 'opened'
            }

        } catch {}
    }

}, 60 * 1000)