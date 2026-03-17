let handler = async (m, { conn, args, usedPrefix, command }) => {
    let user = global.db.data.users[m.sender]
    
    // Proteksi agar tidak NaN
    user.bank = parseInt(user.bank) || 0
    user.money = parseInt(user.money) || 0

    let count
    
    // --- FITUR MENABUNG (ATM) ---
    if (/atm/i.test(command)) {
        count = command.includes('all') ? user.money : parseInt(args[0])
        
        if (isNaN(count) || count < 1) {
            return m.reply(`*Format Salah!*\n\nContoh:\n> ${usedPrefix}atm 1000\n> ${usedPrefix}atmall`)
        }
        
        if (user.money < count) return m.reply('❌ Uang tunai kamu tidak mencukupi untuk ditabung.')

        user.money -= count
        user.bank += count
        
        let capt = `✅ *BERHASIL MENABUNG*\n\n`
        capt += `  ◦  *💰 Nominal* : ${count.toLocaleString()}\n`
        capt += `  ◦  *👛 Sisa Tunai* : ${user.money.toLocaleString()}\n`
        capt += `  ◦  *🏦 Total di Bank* : ${user.bank.toLocaleString()}\n\n`
        capt += `*Note:* Gunakan \`${usedPrefix}pull\` untuk mengambil saldo.`
        
        await m.reply(capt)
    }
    
    // --- FITUR MENARIK (PULL) ---
    if (/pull/i.test(command)) {
        count = command.includes('all') ? user.bank : parseInt(args[0])
        
        if (isNaN(count) || count < 1) {
            return m.reply(`*Format Salah!*\n\nContoh:\n> ${usedPrefix}pull 1000\n> ${usedPrefix}pullall`)
        }
        
        if (user.bank < count) return m.reply('❌ Saldo di bank kamu tidak mencukupi untuk ditarik.')

        user.bank -= count
        user.money += count
        
        let capt = `✅ *BERHASIL MENARIK*\n\n`
        capt += `  ◦  *💰 Nominal* : ${count.toLocaleString()}\n`
        capt += `  ◦  *🏦 Sisa di Bank* : ${user.bank.toLocaleString()}\n`
        capt += `  ◦  *👛 Total Tunai* : ${user.money.toLocaleString()}\n\n`
        capt += `*Note:* Gunakan \`${usedPrefix}atm\` untuk menabung kembali.`

        await m.reply(capt)
    }
}

handler.help = ['atm', 'atmall', 'pull', 'pullall']
handler.tags = ['xp']
handler.command = /^(atm|atmall|pull|pullall)$/i
handler.group = true

export default handler