/*import fetch from 'node-fetch'

const ADMIN_KEY = 'AING_MAUNG'
const BASE = (global.APIs?.scrlxrd || 'https://api.scrlxrd.my.id').replace(/\/+$/, '')
const POLL_MS = 30_000
const MAIN_GROUP = '120363041795002475@g.us'

function getStore(db) {
  db.data.redeemWatch = db.data.redeemWatch || {}
  return db.data.redeemWatch
}

function msFromDays(days) {
  return Math.floor(Number(days) * 24 * 60 * 60 * 1000)
}

function parseCSV(text) {
  // .setredeem kode,claimlimit,hariprem,limit,money,bank,durasihari
  const parts = String(text || '').split(',').map(v => v.trim())
  const code = (parts[0] || '').toUpperCase()
  const claimLimit = Number(parts[1] || 0)
  const premDays = Number(parts[2] || 0)
  const limitGift = Number(parts[3] || 0)
  const moneyGift = Number(parts[4] || 0)
  const bankGift = Number(parts[5] || 0)
  const durationDays = Number(parts[6] || 0)

  if (!code) throw 'Kode redeem wajib diisi.'
  if (!Number.isFinite(claimLimit) || claimLimit < 1) throw 'claimlimit harus angka >= 1'
  if (!Number.isFinite(premDays) || premDays < 0) throw 'hariprem harus angka >= 0'
  if (!Number.isFinite(limitGift) || limitGift < 0) throw 'limit gift harus angka >= 0'
  if (!Number.isFinite(moneyGift) || moneyGift < 0) throw 'money gift harus angka >= 0'
  if (!Number.isFinite(bankGift) || bankGift < 0) throw 'bank gift harus angka >= 0'
  if (!Number.isFinite(durationDays) || durationDays < 1) throw 'durasihari minimal 1'

  return {
    code,
    claimLimit,
    premDays,
    limitGift,
    moneyGift,
    bankGift,
    durationDays,
    durationMs: msFromDays(durationDays),
  }
}

async function getGroupName(conn, jid) {
  try {
    const meta = await conn.groupMetadata(jid)
    return meta?.subject || jid
  } catch {
    return jid
  }
}

async function apiGetJSON(url) {
  const res = await fetch(url)
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error(`API balas bukan JSON.\n${text.slice(0, 200)}`)
  }
  return json
}

async function createRedeemCode(code, claimLimit, durationMs) {
  const url =
    `${BASE}/tools/redeem/setkode?key=${encodeURIComponent(ADMIN_KEY)}` +
    `&code=${encodeURIComponent(code)}` +
    `&limit=${encodeURIComponent(String(claimLimit))}` +
    `&duration=${encodeURIComponent(String(durationMs))}`

  const json = await apiGetJSON(url)
  if (!json?.status) {
    const msg = json?.message || json?.result || 'Gagal membuat kode redeem (API error).'
    throw new Error(String(msg))
  }
  return json
}

async function getRedeemInfo(code) {
  const url =
    `${BASE}/tools/redeem/info?key=${encodeURIComponent(ADMIN_KEY)}` +
    `&code=${encodeURIComponent(code)}`
  const json = await apiGetJSON(url)
  if (!json?.status || !json?.result) throw new Error('Gagal ambil info redeem (API error).')
  return json.result
}

async function getAllGroups(conn) {
  const groups = await conn.groupFetchAllParticipating().catch(() => ({}))
  return Object.keys(groups || {})
}

async function findUserGroup(conn, targetJid) {
  const all = await getAllGroups(conn)
  const ordered = [MAIN_GROUP, ...all.filter(g => g !== MAIN_GROUP)]
  for (const gid of ordered) {
    try {
      const meta = await conn.groupMetadata(gid)
      const found = (meta?.participants || []).some(p => p?.id === targetJid)
      if (found) return gid
    } catch {}
  }
  return null
}

async function applyGiftToUser(waNumber, gift) {
  const jid = String(waNumber).replace(/[^\d]/g, '') + '@s.whatsapp.net'
  const users = global.db.data.users || (global.db.data.users = {})
  const u = users[jid] || (users[jid] = {})

  u.money = Number(u.money || 0)
  u.limit = Number(u.limit || 0)
  u.bank = Number(u.bank || 0)

  if (gift.moneyGift) u.money += gift.moneyGift
  if (gift.limitGift) u.limit += gift.limitGift
  if (gift.bankGift) u.bank += gift.bankGift

  if (gift.premDays > 0) {
    u.premium = true
    u.premiumTime = Number(u.premiumTime || 0)
    u.premiumTime += gift.premDays * 24 * 60 * 60 * 1000
  }

  return { jid, user: u }
}

function makeClaimKey(code, claim) {
  return `${code}|${claim.wa}|${claim.claimedAt}`
}

async function pollOnce(conn, watchKey) {
  const db = global.db
  const store = getStore(db)
  const w = store[watchKey]
  if (!w) return

  const now = Date.now()
  if (now > w.endAt) {
    clearInterval(w._timer)
    delete store[watchKey]
    await conn.reply(w.chatId, `⏹️ Redeem watcher selesai (expired). Kode: *${w.code}*`, w.msgRef).catch(() => {})
    return
  }

  let info
  try {
    info = await getRedeemInfo(w.code)
  } catch {
    return
  }

  const claims = Array.isArray(info.claims) ? info.claims : []
  for (const c of claims) {
    const k = makeClaimKey(w.code, c)
    if (w.processed?.[k]) continue

    w.processed = w.processed || {}
    w.processed[k] = true

    const { jid } = await applyGiftToUser(c.wa, w.gift)
    const targetGroup = await findUserGroup(conn, jid)
    const where = targetGroup || MAIN_GROUP
    const groupName = await getGroupName(conn, where)

    const msg =
      `✅ *REDEEM TERDETEKSI*\n\n` +
      `Kode: *${w.code}*\n` +
      `User: @${jid.split('@')[0]}\n` +
      `Waktu: ${new Date(c.claimedAt).toLocaleString('id-ID')}\n` +
      `📍 Grup: *${groupName}*\n\n` +
      `🎁 Hadiah:\n` +
      `• Premium: *${w.gift.premDays} hari*\n` +
      `• Limit: *${w.gift.limitGift}*\n` +
      `• Money: *${w.gift.moneyGift}*\n` +
      `• Bank: *${w.gift.bankGift}*\n`

    await conn.sendMessage(where, { text: msg, mentions: [jid] }).catch(() => {})
  }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const db = global.db
  if (!db?.data) throw 'Database belum siap.'
  const store = getStore(db)

  if (!text) {
    return m.reply(
      `Format:\n` +
      `*${usedPrefix + command} kode,claimlimit,hariprem,limit,money,bank,durasihari*\n\n` +
      `Contoh:\n` +
      `*${usedPrefix + command} ASEP124,5,0,1000,100,10,7*\n\n` +
      `• claimlimit = berapa orang bisa claim\n` +
      `• durasihari = masa aktif kode (hari)\n` +
      `• cek otomatis tiap 30 detik selama durasi`
    )
  }

  const cfg = parseCSV(text)

  await m.reply('🕒 Membuat kode redeem & menyalakan watcher...')

  // ✅ FIX: definisiin mainGroupName sebelum dipakai
  const mainGroupName = await getGroupName(conn, MAIN_GROUP)

  // buat kode redeem
  try {
    await createRedeemCode(cfg.code, cfg.claimLimit, cfg.durationMs)
  } catch (e) {
    return m.reply(`❌ Gagal buat kode: ${e.message}`)
  }

  const watchKey = `${m.chat}|${cfg.code}`
  if (store[watchKey]?._timer) clearInterval(store[watchKey]._timer)

  const endAt = Date.now() + cfg.durationMs

  store[watchKey] = {
    chatId: m.chat,
    msgRef: m,
    code: cfg.code,
    endAt,
    processed: {},
    gift: {
      premDays: cfg.premDays,
      limitGift: cfg.limitGift,
      moneyGift: cfg.moneyGift,
      bankGift: cfg.bankGift,
    },
    _timer: setInterval(() => pollOnce(conn, watchKey), POLL_MS),
  }

  await conn.reply(
    m.chat,
    `✅ *REDEEM WATCHER AKTIF*\n\n` +
      `Kode: *${cfg.code}*\n` +
      `Claim limit: *${cfg.claimLimit}*\n` +
      `Durasi: *${cfg.durationDays} hari*\n` +
      `Cek: tiap *${Math.floor(POLL_MS / 1000)} detik*\n\n` +
      `🎁 Hadiah:\n` +
      `• Premium: *${cfg.premDays} hari*\n` +
      `• Limit: *${cfg.limitGift}*\n` +
      `• Money: *${cfg.moneyGift}*\n` +
      `• Bank: *${cfg.bankGift}*\n\n` +
      `Notif prioritas ke: *${mainGroupName}* (kalau user ada), kalau tidak dicari grup lain.`,
    m
  )

  // polling pertama langsung jalan
  pollOnce(conn, watchKey).catch(() => {})
}

handler.help = ['setredeem kode,claimlimit,hariprem,limit,money,bank,durasihari']
handler.tags = ['owner']
handler.command = /^setredeem$/i
handler.owner = true

export default handler