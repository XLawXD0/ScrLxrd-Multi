let handler = async (m, { conn, command, args, usedPrefix }) => {
    const user = global.db.data.users[m.sender]
    const settings = global.db.data.settings[conn.user.jid]

    // Inisialisasi Market
    if (!settings.market) {
        settings.market = {
            buyPrice: 5000,
            sellPrice: 4500,
            lastBuyPrice: 5000,
            lastSellPrice: 4500,
            minBuy: 1000,
            maxBuy: 50000,
            locked: false,
            volatility: 0.005,
            historyBuy: [],
            historySell: []
        }
    }

    // Pastikan field baru ada jika market lama belum lengkap
    let market = settings.market
    if (!market.buyPrice)      market.buyPrice      = market.limitPrice || 5000
    if (!market.sellPrice)     market.sellPrice     = Math.floor(market.buyPrice * 0.9)
    if (!market.lastBuyPrice)  market.lastBuyPrice  = market.buyPrice
    if (!market.lastSellPrice) market.lastSellPrice = market.sellPrice
    if (!market.minBuy)        market.minBuy        = 1000
    if (!market.maxBuy)        market.maxBuy        = 50000
    if (!market.volatility)    market.volatility    = 0.005
    if (!market.historyBuy)    market.historyBuy    = []
    if (!market.historySell)   market.historySell   = []

    // ── Helper parsing amount (tahan input seperti ".buy limit 100") ──
    function parseAmount(args, isDirectCommand) {
        if (isDirectCommand) {
            // .buy 5  → args[0]='5'
            // .buy limit 5 → args[0]='limit', args[1]='5'
            const a0 = parseInt((args[0] || '').replace(/[^\d]/g, ''), 10)
            const a1 = parseInt((args[1] || '').replace(/[^\d]/g, ''), 10)
            return Math.max(1, (!isNaN(a0) && a0 > 0 ? a0 : a1) || 1)
        } else {
            // .shop buy 5 → args[0]='buy', args[1]='5'
            // .shop buy limit 5 → args[0]='buy', args[1]='limit', args[2]='5'
            const a1 = parseInt((args[1] || '').replace(/[^\d]/g, ''), 10)
            const a2 = parseInt((args[2] || '').replace(/[^\d]/g, ''), 10)
            return Math.max(1, (!isNaN(a1) && a1 > 0 ? a1 : a2) || 1)
        }
    }

    // ── Helper push history ──
    function pushHistory() {
        const now = Date.now()
        market.historyBuy.push({ t: now, p: Number(market.buyPrice) })
        market.historySell.push({ t: now, p: Number(market.sellPrice) })
        if (market.historyBuy.length  > 30) market.historyBuy  = market.historyBuy.slice(-30)
        if (market.historySell.length > 30) market.historySell = market.historySell.slice(-30)
    }

    let type = (args[0] || '').toLowerCase()

    // Hitung tren untuk menu
    let diffBuy  = market.buyPrice  - market.lastBuyPrice
    let diffSell = market.sellPrice - market.lastSellPrice
    let pctBuy   = market.lastBuyPrice  > 0 ? (diffBuy  / market.lastBuyPrice  * 100).toFixed(2) : '0.00'
    let pctSell  = market.lastSellPrice > 0 ? (diffSell / market.lastSellPrice * 100).toFixed(2) : '0.00'
    let trendBuy  = diffBuy  >= 0 ? '📈▲' : '📉▼'
    let trendSell = diffSell >= 0 ? '📈▲' : '📉▼'
    let spread    = market.buyPrice - market.sellPrice
    let spreadPct = (spread / market.buyPrice * 100).toFixed(1)

    const shopMenu = `
╸╸━━━「 *LIMIT MARKET* 」━━━╺╺

🟢 *Harga Beli Limit:* ${Math.floor(market.buyPrice).toLocaleString('id-ID')} money
   ${trendBuy} ${pctBuy >= 0 ? '+' : ''}${pctBuy}% dari sebelumnya

🔴 *Harga Jual Limit:* ${Math.floor(market.sellPrice).toLocaleString('id-ID')} money
   ${trendSell} ${pctSell >= 0 ? '+' : ''}${pctSell}% dari sebelumnya

📊 *Spread:* ${Math.floor(spread).toLocaleString('id-ID')} (${spreadPct}%)
🎫 *Limit kamu:* ${user.limit || 0} / 1000

> 💡 Banyak yang *beli* → harga naik
> 💡 Banyak yang *jual* → harga turun

*Opsi:*
1. ${usedPrefix}shop buy <jumlah>
2. ${usedPrefix}shop sell <jumlah>
`.trim()

    try {
        if (!args[0]) return m.reply(shopMenu)

        // ══════════════════════════════════════
        //  BUY
        // ══════════════════════════════════════
        if (/buy|beli/i.test(command) || type === 'buy') {
            let isDirectCmd = /buy|beli/i.test(command)
            let amount = parseAmount(args, isDirectCmd)

            // Cek batas maksimal 1000 limit
            if (user.limit >= 1000)
                return m.reply(`❌ Limit kamu sudah maksimal *1000 limit*!\nJual dulu sebagian limit kamu sebelum membeli lagi. 😄`)

            // Cek agar tidak melebihi 1000 setelah beli
            if ((user.limit + amount) > 1000) {
                let bisa = 1000 - user.limit
                return m.reply(
                    `❌ Tidak bisa membeli *${amount}* limit!\n` +
                    `Limit kamu saat ini *${user.limit}*, maksimal *1000*.\n` +
                    `Kamu hanya bisa membeli *${bisa}* limit lagi.`
                )
            }

            let totalCost = Math.floor(market.buyPrice * amount)

            if (user.money < totalCost)
                return m.reply(
                    `❌ Uang tidak cukup!\n` +
                    `Butuh *${totalCost.toLocaleString('id-ID')}* money untuk *${amount}* limit.\n` +
                    `Uang kamu: *${(user.money || 0).toLocaleString('id-ID')}* money`
                )

            // Simpan harga lama
            market.lastBuyPrice  = market.buyPrice
            market.lastSellPrice = market.sellPrice

            // Eksekusi transaksi
            user.money -= totalCost
            user.limit  = (user.limit || 0) + amount

            // Harga BELI naik 0.5% per item
            market.buyPrice += (market.buyPrice * 0.005 * amount)

            // Harga JUAL ikut naik lebih kecil (0.4% per item)
            market.sellPrice += (market.sellPrice * 0.004 * amount)

            // Jaga spread tetap 88–92% dari buyPrice
            let maxSell = market.buyPrice * 0.92
            let minSell = market.buyPrice * 0.88
            if (market.sellPrice > maxSell) market.sellPrice = maxSell
            if (market.sellPrice < minSell) market.sellPrice = minSell

            // Jaga batas maksimal
            if (market.buyPrice  > market.maxBuy) market.buyPrice  = market.maxBuy
            if (market.sellPrice > market.maxBuy * 0.92) market.sellPrice = market.maxBuy * 0.92

            pushHistory()

            let newDiffBuy = market.buyPrice - market.lastBuyPrice
            let newPctBuy  = (newDiffBuy / market.lastBuyPrice * 100).toFixed(2)

            return m.reply(
                `✅ Berhasil membeli *${amount}* limit!\n\n` +
                `💸 Total dibayar : *${totalCost.toLocaleString('id-ID')}* money\n` +
                `💰 Sisa uang     : *${(user.money || 0).toLocaleString('id-ID')}* money\n` +
                `🎫 Limit kamu    : *${user.limit}* / 1000\n\n` +
                `📈 *Market Update:*\n` +
                `• Harga Beli: ${Math.floor(market.lastBuyPrice).toLocaleString('id-ID')} → *${Math.floor(market.buyPrice).toLocaleString('id-ID')}* (+${newPctBuy}%)\n` +
                `• Harga Jual: ${Math.floor(market.lastSellPrice).toLocaleString('id-ID')} → *${Math.floor(market.sellPrice).toLocaleString('id-ID')}*`
            )

        // ══════════════════════════════════════
        //  SELL
        // ══════════════════════════════════════
        } else if (/sell|jual/i.test(command) || type === 'sell') {
            let isDirectCmd = /sell|jual/i.test(command)
            let amount = parseAmount(args, isDirectCmd)

            if ((user.limit || 0) < amount)
                return m.reply(
                    `❌ Limit tidak cukup!\n` +
                    `Limit kamu hanya *${user.limit || 0}*, ingin jual *${amount}*.`
                )

            let totalGot = Math.floor(market.sellPrice * amount)

            // Simpan harga lama
            market.lastBuyPrice  = market.buyPrice
            market.lastSellPrice = market.sellPrice

            // Eksekusi transaksi
            user.limit  -= amount
            user.money   = (user.money || 0) + totalGot

            // Harga BELI turun 0.5% per item
            market.buyPrice  -= (market.buyPrice  * 0.005 * amount)

            // Harga JUAL turun lebih cepat 0.6% per item (tekanan jual)
            market.sellPrice -= (market.sellPrice * 0.006 * amount)

            // Harga minimum
            if (market.buyPrice  < market.minBuy)        market.buyPrice  = market.minBuy
            if (market.sellPrice < market.minBuy * 0.88) market.sellPrice = market.minBuy * 0.88

            // Jaga spread tetap 88–92%
            let maxSell = market.buyPrice * 0.92
            let minSell = market.buyPrice * 0.88
            if (market.sellPrice > maxSell) market.sellPrice = maxSell
            if (market.sellPrice < minSell) market.sellPrice = minSell

            pushHistory()

            let newDiffBuy = market.buyPrice - market.lastBuyPrice
            let newPctBuy  = (newDiffBuy / market.lastBuyPrice * 100).toFixed(2)

            return m.reply(
                `✅ Berhasil menjual *${amount}* limit!\n\n` +
                `💵 Total diterima : *${totalGot.toLocaleString('id-ID')}* money\n` +
                `💰 Total uang     : *${(user.money || 0).toLocaleString('id-ID')}* money\n` +
                `🎫 Limit kamu     : *${user.limit}* / 1000\n\n` +
                `📉 *Market Update:*\n` +
                `• Harga Beli: ${Math.floor(market.lastBuyPrice).toLocaleString('id-ID')} → *${Math.floor(market.buyPrice).toLocaleString('id-ID')}* (${newPctBuy}%)\n` +
                `• Harga Jual: ${Math.floor(market.lastSellPrice).toLocaleString('id-ID')} → *${Math.floor(market.sellPrice).toLocaleString('id-ID')}*`
            )

        } else {
            return m.reply(shopMenu)
        }

    } catch (e) {
        console.error(e)
        m.reply('Terjadi kesalahan pada sistem pasar.')
    }
}

handler.help = ['shop buy <jumlah>', 'shop sell <jumlah>']
handler.tags = ['xp']
handler.command = /^(shop|toko|buy|beli|sell|jual)$/i
handler.group = true

export default handler