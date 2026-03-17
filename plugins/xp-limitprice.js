import fetch from 'node-fetch'
import FormData from 'form-data'
import { createCanvas } from 'canvas'
import { fileTypeFromBuffer } from 'file-type'

const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
}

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
      historyBuy: [],
      historySell: [],
      ...settings.market
    }
  }
  settings.market.historyBuy  = settings.market.historyBuy  || []
  settings.market.historySell = settings.market.historySell || []
  return settings.market
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function pushHistory(market) {
  const now = Date.now()
  market.historyBuy.push({ t: now, p: Number(market.buyPrice) || 0 })
  market.historySell.push({ t: now, p: Number(market.sellPrice) || 0 })
  if (market.historyBuy.length  > 30) market.historyBuy  = market.historyBuy.slice(-30)
  if (market.historySell.length > 30) market.historySell = market.historySell.slice(-30)
}

function calcChange(history, current) {
  if (!Array.isArray(history) || history.length < 2) return { diff: 0, pct: 0 }
  const prev = Number(history[history.length - 2]?.p || current)
  const cur  = Number(current || 0)
  const diff = cur - prev
  const pct  = prev ? (diff / prev) * 100 : 0
  return { diff, pct }
}

function makeChartBuffer(market) {
  const w = 420, h = 240, padL = 52, padR = 15, padT = 15, padB = 15

  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = '#0b1220'
  ctx.fillRect(0, 0, w, h)

  let buyPoints  = (market.historyBuy?.length  ? market.historyBuy  : []).map(v => Number(v.p) || 0)
  let sellPoints = (market.historySell?.length ? market.historySell : []).map(v => Number(v.p) || 0)

  while (buyPoints.length  < 5) buyPoints.unshift(Number(market.buyPrice)  || 5000)
  while (sellPoints.length < 5) sellPoints.unshift(Number(market.sellPrice) || 4500)

  const allPoints = [...buyPoints, ...sellPoints]
  const minP  = Math.min(...allPoints) * 0.97
  const maxP  = Math.max(...allPoints) * 1.03
  const range = Math.max(1, maxP - minP)

  const chartTop = padT
  const chartBot = h - padB
  const usableW  = w - padL - padR
  const usableH  = chartBot - chartTop

  // Grid + label Y
  ctx.lineWidth = 1
  for (let i = 0; i <= 4; i++) {
    const y        = chartTop + (usableH * i) / 4
    const labelVal = maxP - ((maxP - minP) * i) / 4
    ctx.strokeStyle = 'rgba(148,163,184,0.12)'
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke()
    ctx.fillStyle = '#64748b'
    ctx.font = '10px Sans'
    ctx.textAlign = 'right'
    ctx.fillText(Math.round(labelVal).toLocaleString('id-ID'), padL - 3, y + 4)
  }
  ctx.textAlign = 'left'

  // Gambar garis
  function drawLine(points, color) {
    if (!points.length) return
    const step = points.length > 1 ? usableW / (points.length - 1) : 0
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    ctx.beginPath()
    points.forEach((p, i) => {
      const x = padL + step * i
      const y = chartTop + usableH - ((p - minP) / range) * usableH
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    // Dot di titik terakhir saja
    const lx = padL + step * (points.length - 1)
    const ly = chartTop + usableH - ((points[points.length - 1] - minP) / range) * usableH
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill()
  }

  drawLine(sellPoints, '#f87171')
  drawLine(buyPoints,  '#4ade80')

  return canvas.toBuffer('image/png')
}

async function uploaderUguu(buffer) {
  const type = await fileTypeFromBuffer(buffer)
  if (!type) throw new Error('Format file tidak dikenali')

  const form = new FormData()
  form.append('files[]', buffer, {
    filename: `chart.${type.ext}`,
    contentType: type.mime
  })

  const res = await fetch('https://uguu.se/upload.php', {
    method: 'POST',
    headers: { ...DEFAULT_HEADERS, ...form.getHeaders() },
    body: form
  })

  const json = await res.json().catch(() => null)
  const url = json?.files?.[0]?.url?.trim()
  if (!url) throw new Error('Upload gagal (Uguu)')
  return url
}

let handler = async (m, { conn, usedPrefix }) => {
  const db = global.db
  if (!db?.data) throw 'Database belum siap.'

  const settings = db.data.settings[conn.user.jid]
  if (!settings) throw 'Settings group tidak ditemukan.'

  const market = getMarket(settings)

  // Isi history awal jika kosong
  if (!market.historyBuy?.length || !market.historySell?.length) pushHistory(market)

  const { diff: diffBuy,  pct: pctBuy  } = calcChange(market.historyBuy,  market.buyPrice)
  const { diff: diffSell, pct: pctSell } = calcChange(market.historySell, market.sellPrice)

  const spread    = market.buyPrice - market.sellPrice
  const spreadPct = (spread / market.buyPrice * 100).toFixed(1)

  let chartUrl = null
  try {
    const chartBuf = makeChartBuffer(market)
    chartUrl = await uploaderUguu(chartBuf)
  } catch (e) {
    console.error('CHART ERROR:', e?.message || e)
  }

  const trendBuy  = diffBuy  >= 0 ? '📈▲' : '📉▼'
  const trendSell = diffSell >= 0 ? '📈▲' : '📉▼'

  const text =
    `📊 *LIMIT MARKET*\n\n` +
    `🟢 *Harga Beli:* ${Math.floor(market.buyPrice).toLocaleString('id-ID')} money\n` +
    `   ${trendBuy} ${diffBuy >= 0 ? '+' : ''}${pctBuy.toFixed(2)}% (${diffBuy >= 0 ? '+' : ''}${Math.floor(diffBuy)})\n\n` +
    `🔴 *Harga Jual:* ${Math.floor(market.sellPrice).toLocaleString('id-ID')} money\n` +
    `   ${trendSell} ${diffSell >= 0 ? '+' : ''}${pctSell.toFixed(2)}% (${diffSell >= 0 ? '+' : ''}${Math.floor(diffSell)})\n\n` +
    `📉 *Spread:* ${Math.floor(spread).toLocaleString('id-ID')} (${spreadPct}%)\n` +
    `⚡ *Volatility:* ${(Number(market.volatility || 0) * 100).toFixed(2)}% per transaksi\n` +
    `🔒 *Auto Move:* ${market.locked ? '*OFF (locked)*' : '*ON*'}\n\n` +
    `> Harga bergerak setiap ada transaksi beli/jual\n\n` +
    `Beli limit : *${usedPrefix}shop buy <jumlah>*\n` +
    `Jual limit : *${usedPrefix}shop sell <jumlah>*`

  if (chartUrl) {
    return conn.relayMessage(m.chat, {
      extendedTextMessage: {
        text,
        contextInfo: {
          externalAdReply: {
            title: '📊 LIMIT MARKET CHART',
            body: 'Harga Beli & Jual Real-time',
            mediaType: 1,
            renderLargerThumbnail: true,
            thumbnailUrl: chartUrl,
            sourceUrl: chartUrl
          }
        }
      }
    }, {})
  }

  return m.reply(text)
}

handler.help = ['limitprice']
handler.tags = ['xp']
handler.command = /^(limitprice|hargalimit|price(limit)?)$/i
handler.group = true

export default handler