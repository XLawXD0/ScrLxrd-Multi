function getMarket(settings) {
  settings.market = settings.market || {}
  if (!settings.market.buyPrice) {
    settings.market = {
      buyPrice: 5000,
      sellPrice: 4500,
      lastBuyPrice: 5000,
      lastSellPrice: 4500,
      minBuy: 1000,
      maxBuy: 50000,
      locked: false,
      volatility: 0.005,
      ...settings.market
    }
  }
  return settings.market
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const db = global.db
  if (!db?.data) throw 'Database belum siap.'

  // Market disimpan per-group di settings
  const settings = db.data.settings[conn.user.jid]
  if (!settings) throw 'Settings group tidak ditemukan.'
  const market = getMarket(settings)

  const sub = (args[0] || '').toLowerCase()

  // ── Tampilkan status + menu ──────────────────────────────
  if (!sub) {
    let spread = market.buyPrice - market.sellPrice
    let spreadPct = (spread / market.buyPrice * 100).toFixed(1)
    return m.reply(
      `⚙️ *SET LIMIT MARKET (OWNER)*\n\n` +
      `📊 *Status Saat Ini:*\n` +
      `• Harga Beli: *${Math.floor(market.buyPrice).toLocaleString('id-ID')}* money\n` +
      `• Harga Jual: *${Math.floor(market.sellPrice).toLocaleString('id-ID')}* money\n` +
      `• Spread: *${Math.floor(spread)} (${spreadPct}%)*\n` +
      `• Range Beli: *${market.minBuy?.toLocaleString('id-ID')} - ${market.maxBuy?.toLocaleString('id-ID')}*\n` +
      `• Volatility: *${((market.volatility || 0.005) * 100).toFixed(2)}%*\n` +
      `• Lock: *${market.locked ? '🔒 ON' : '🔓 OFF'}*\n\n` +
      `📋 *Perintah:*\n` +
      `• Set harga beli : *${usedPrefix + command} buy <harga>*\n` +
      `• Set harga jual : *${usedPrefix + command} sell <harga>*\n` +
      `• Set keduanya   : *${usedPrefix + command} set <beli> <jual>*\n` +
      `• Reset ke default: *${usedPrefix + command} reset*\n` +
      `• Lock harga     : *${usedPrefix + command} lock on/off*\n` +
      `• Set range      : *${usedPrefix + command} range <min> <max>*\n` +
      `• Set volatility : *${usedPrefix + command} vol <0.001 - 0.05>*\n\n` +
      `💡 *Contoh:*\n` +
      `- ${usedPrefix + command} buy 5000\n` +
      `- ${usedPrefix + command} sell 4500\n` +
      `- ${usedPrefix + command} set 5000 4500\n` +
      `- ${usedPrefix + command} lock on\n` +
      `- ${usedPrefix + command} range 1000 50000\n` +
      `- ${usedPrefix + command} vol 0.005`
    )
  }

  // ── Lock ────────────────────────────────────────────────
  if (sub === 'lock') {
    const v = (args[1] || '').toLowerCase()
    if (!['on', 'off'].includes(v)) throw `Pakai: ${usedPrefix + command} lock on/off`
    market.locked = v === 'on'
    return m.reply(
      `✅ Lock harga: *${market.locked ? '🔒 ON' : '🔓 OFF'}*\n` +
      (market.locked ? '⚠️ Harga tidak akan berubah meski ada transaksi.' : '✅ Harga akan bergerak dinamis kembali.')
    )
  }

  // ── Set harga beli saja ──────────────────────────────────
  if (sub === 'buy') {
    const price = parseInt((args[1] || '').replace(/[^\d]/g, ''), 10)
    if (!Number.isFinite(price) || price <= 0) throw `Pakai: ${usedPrefix + command} buy <harga>`

    const min = market.minBuy || 1000
    const max = market.maxBuy || 50000
    market.lastBuyPrice = market.buyPrice
    market.buyPrice = clamp(price, min, max)

    // Sesuaikan sellPrice agar spread tetap 90% dari buyPrice baru
    market.lastSellPrice = market.sellPrice
    market.sellPrice = clamp(Math.floor(market.buyPrice * 0.90), min * 0.8, market.buyPrice * 0.95)

    return m.reply(
      `✅ *Harga Beli* diset: *${Math.floor(market.buyPrice).toLocaleString('id-ID')} money*\n` +
      `🔄 Harga Jual otomatis disesuaikan: *${Math.floor(market.sellPrice).toLocaleString('id-ID')} money*`
    )
  }

  // ── Set harga jual saja ──────────────────────────────────
  if (sub === 'sell') {
    const price = parseInt((args[1] || '').replace(/[^\d]/g, ''), 10)
    if (!Number.isFinite(price) || price <= 0) throw `Pakai: ${usedPrefix + command} sell <harga>`

    // Jual tidak boleh lebih tinggi dari beli
    if (price >= market.buyPrice) throw `❌ Harga jual tidak boleh >= harga beli!\nHarga beli saat ini: *${Math.floor(market.buyPrice).toLocaleString('id-ID')}*`

    const minSell = (market.minBuy || 1000) * 0.8
    market.lastSellPrice = market.sellPrice
    market.sellPrice = clamp(price, minSell, market.buyPrice * 0.95)

    let spread = market.buyPrice - market.sellPrice
    let spreadPct = (spread / market.buyPrice * 100).toFixed(1)

    return m.reply(
      `✅ *Harga Jual* diset: *${Math.floor(market.sellPrice).toLocaleString('id-ID')} money*\n` +
      `📊 Spread sekarang: *${Math.floor(spread)} (${spreadPct}%)*`
    )
  }

  // ── Set keduanya sekaligus ───────────────────────────────
  if (sub === 'set') {
    const buyP = parseInt((args[1] || '').replace(/[^\d]/g, ''), 10)
    const sellP = parseInt((args[2] || '').replace(/[^\d]/g, ''), 10)

    if (!Number.isFinite(buyP) || !Number.isFinite(sellP) || buyP <= 0 || sellP <= 0)
      throw `Pakai: ${usedPrefix + command} set <harga_beli> <harga_jual>\nContoh: ${usedPrefix + command} set 5000 4500`

    if (sellP >= buyP) throw `❌ Harga jual harus lebih kecil dari harga beli!`

    const min = market.minBuy || 1000
    const max = market.maxBuy || 50000

    market.lastBuyPrice = market.buyPrice
    market.lastSellPrice = market.sellPrice
    market.buyPrice = clamp(buyP, min, max)
    market.sellPrice = clamp(sellP, min * 0.8, market.buyPrice * 0.95)

    let spread = market.buyPrice - market.sellPrice
    let spreadPct = (spread / market.buyPrice * 100).toFixed(1)

    return m.reply(
      `✅ *Harga berhasil diset!*\n\n` +
      `🟢 Harga Beli: *${Math.floor(market.buyPrice).toLocaleString('id-ID')} money*\n` +
      `🔴 Harga Jual: *${Math.floor(market.sellPrice).toLocaleString('id-ID')} money*\n` +
      `📊 Spread: *${Math.floor(spread)} (${spreadPct}%)*`
    )
  }

  // ── Reset ke default ─────────────────────────────────────
  if (sub === 'reset') {
    market.lastBuyPrice = market.buyPrice
    market.lastSellPrice = market.sellPrice
    market.buyPrice = 5000
    market.sellPrice = 4500
    market.minBuy = 1000
    market.maxBuy = 50000
    market.volatility = 0.005
    market.locked = false
    return m.reply(
      `✅ *Market direset ke default!*\n\n` +
      `🟢 Harga Beli: *5.000 money*\n` +
      `🔴 Harga Jual: *4.500 money*\n` +
      `📊 Spread: *500 (10%)*\n` +
      `🔓 Lock: OFF`
    )
  }

  // ── Set range min-max harga beli ─────────────────────────
  if (sub === 'range') {
    const min = parseInt(args[1], 10)
    const max = parseInt(args[2], 10)
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= min)
      throw `Pakai: ${usedPrefix + command} range <min> <max>\nContoh: ${usedPrefix + command} range 1000 50000`

    market.minBuy = min
    market.maxBuy = max
    // Clamp harga saat ini ke range baru
    market.buyPrice = clamp(market.buyPrice, min, max)
    market.sellPrice = clamp(market.sellPrice, min * 0.8, market.buyPrice * 0.95)

    return m.reply(
      `✅ Range diubah: *${min.toLocaleString('id-ID')} - ${max.toLocaleString('id-ID')}*\n` +
      `🟢 Harga Beli saat ini: *${Math.floor(market.buyPrice).toLocaleString('id-ID')}*\n` +
      `🔴 Harga Jual saat ini: *${Math.floor(market.sellPrice).toLocaleString('id-ID')}*`
    )
  }

  // ── Set volatility ───────────────────────────────────────
  if (sub === 'vol') {
    const vol = Number(args[1])
    if (!Number.isFinite(vol) || vol < 0.001 || vol > 0.05)
      throw `Pakai: ${usedPrefix + command} vol <0.001 - 0.05>\nContoh: ${usedPrefix + command} vol 0.005`

    market.volatility = vol
    return m.reply(
      `✅ Volatility diubah: *${(vol * 100).toFixed(2)}%* per transaksi\n` +
      `📊 Artinya setiap 1 item beli/jual menggerakkan harga sebesar ${(vol * 100).toFixed(2)}%`
    )
  }

  // ── Fallback: angka langsung = set harga beli ────────────
  const price = parseInt(sub.replace(/[^\d]/g, ''), 10)
  if (!Number.isFinite(price) || price <= 0) throw `Perintah tidak dikenali.\nKetik *${usedPrefix + command}* untuk melihat daftar perintah.`

  const min = market.minBuy || 1000
  const max = market.maxBuy || 50000
  market.lastBuyPrice = market.buyPrice
  market.buyPrice = clamp(price, min, max)
  market.lastSellPrice = market.sellPrice
  market.sellPrice = clamp(Math.floor(market.buyPrice * 0.90), min * 0.8, market.buyPrice * 0.95)

  return m.reply(
    `✅ *Harga Beli* diset: *${Math.floor(market.buyPrice).toLocaleString('id-ID')} money*\n` +
    `🔄 Harga Jual otomatis: *${Math.floor(market.sellPrice).toLocaleString('id-ID')} money*`
  )
}

handler.help = ['setlimitprice']
handler.tags = ['owner']
handler.command = /^(setlimitprice|sethargalimit)$/i
handler.owner = true

export default handler