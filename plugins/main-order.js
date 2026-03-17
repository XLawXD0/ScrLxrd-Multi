import fetch from 'node-fetch'

const CHECK_INTERVAL = 15000
const OWNER_NUMBER   = '6285520784068'
const HARGA_PREMGRUP = 450

const API_BASE = `${APIs.scrlxrd}/api/orderkuota`
const API_KEY  = `${APIKeys[APIs.scrlxrd]}`
const USERNAME = 'dirgasan'
const TOKEN    = '2266142:J3xoEfkTr06PMehQ9svUdnSYlpFXwy4g'

const PRODUCTS = {
  prem1: { type: 'premium', days: 7,   price: 1500,  bonus: { limit: 5,   money: 1000  } },
  prem2: { type: 'premium', days: 14,  price: 3000,  bonus: { limit: 10,  money: 2000  } },
  prem3: { type: 'premium', days: 21,  price: 4500,  bonus: { limit: 15,  money: 3000  } },
  prem4: { type: 'premium', days: 30,  price: 5000,  bonus: { limit: 20,  money: 4000  } },
  prem5: { type: 'premium', days: 60,  price: 9000,  bonus: { limit: 40,  money: 8000  } },
  prem6: { type: 'premium', days: 90,  price: 13000, bonus: { limit: 60,  money: 12000 } },
  prem7: { type: 'premium', days: 180, price: 24000, bonus: { limit: 120, money: 24000 } },
  prem8: { type: 'premium', days: 365, price: 45000, bonus: { limit: 250, money: 50000 } },

  sewa1: { type: 'sewa', days: 7,   price: 3000   },
  sewa2: { type: 'sewa', days: 14,  price: 6000   },
  sewa3: { type: 'sewa', days: 21,  price: 9000   },
  sewa4: { type: 'sewa', days: 30,  price: 10000  },
  sewa5: { type: 'sewa', days: 60,  price: 20000  },
  sewa6: { type: 'sewa', days: 90,  price: 30000  },
  sewa7: { type: 'sewa', days: 180, price: 60000  },
  sewa8: { type: 'sewa', days: 365, price: 100000 }
}

const rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID')
const genId  = () => 'ORD' + Date.now()

// ── Generate QRIS ────────────────────────────────────────────
async function generateQRIS(amount) {
  const randomAdd   = Math.floor(Math.random() * 100) + 1
  const finalAmount = amount + randomAdd
  const res  = await fetch(`${API_BASE}/generateqr?apikey=${API_KEY}&username=${USERNAME}&token=${TOKEN}&amount=${finalAmount}`)
  const json = await res.json()
  if (!json.status || !json.result?.qr_url) throw new Error('Gagal membuat QRIS')
  return { ...json.result, amount: finalAmount, baseAmount: amount, randomAdd }
}

// ── Cek mutasi ───────────────────────────────────────────────
async function cekPembayaran(amount) {
  try {
    const res  = await fetch(`${API_BASE}/mutasi?apikey=${API_KEY}&username=${USERNAME}&token=${TOKEN}`)
    const json = await res.json()
    if (!json.status || !json.result?.success) return null
    return json.result.qris_history.results.find(h => {
      if (h.status !== 'IN') return false
      return parseInt(h.kredit.replace(/\./g, ''), 10) === amount
    }) || null
  } catch (e) {
    console.error('CEK BAYAR ERROR:', e?.message)
    return null
  }
}

// ── Hitung diskon ────────────────────────────────────────────
function hitungDiskon(hargaAsli, kode, hari = 0) {
  if (!kode) return { hargaFinal: hargaAsli, potongan: 0, diskonData: null, diskonInfo: '', kodeUpper: '' }

  const db         = global.db.data
  const kodeUpper  = kode.toUpperCase()
  const diskonData = db.diskon?.[kodeUpper]

  if (!diskonData)
    return { error: `❌ Kode diskon *${kodeUpper}* tidak ditemukan.` }

  // Cek expired waktu
  if (diskonData.expiredTs && diskonData.expiredTs <= Date.now())
    return { error: `❌ Kode diskon *${kodeUpper}* sudah expired!` }

  // Cek minimal hari (0 = bebas)
  if (diskonData.minHari > 0 && hari < diskonData.minHari)
    return { error: `❌ Kode diskon *${kodeUpper}* hanya berlaku untuk pembelian minimal *${diskonData.minHari} hari*.` }

  const potongan = diskonData.tipe === 'persen'
    ? Math.floor(hargaAsli * diskonData.nilai / 100)
    : Math.min(diskonData.nilai, hargaAsli)

  const hargaFinal = Math.max(1, hargaAsli - potongan)
  const diskonInfo =
    `🏷️ Diskon  : *${kodeUpper}* (-${diskonData.tipe === 'persen' ? diskonData.nilai + '%' : rupiah(potongan)})\n` +
    `💸 Hemat   : *${rupiah(potongan)}*\n`

  return { hargaFinal, potongan, diskonData, diskonInfo, kodeUpper }
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!global.db)              global.db              = {}
  if (!global.db.data)         global.db.data         = {}
  if (!global.db.data.orders)  global.db.data.orders  = {}
  if (!global.db.data.users)   global.db.data.users   = {}
  if (!global.db.data.chats)   global.db.data.chats   = {}
  if (!global.db.data.diskon)  global.db.data.diskon  = {}

  const db  = global.db.data
  const now = Date.now()

  // ══════════════════════════════════════
  //  MENU: .order
  // ══════════════════════════════════════
  if (command === 'order' && !args[0]) {
    const chat        = db.chats[m.chat] || {}
    const sewaExpired = chat.expired || 0
    const sisaSewa    = sewaExpired > now ? Math.floor((sewaExpired - now) / 86400000) : 0

    let txt = `🛒 *DAFTAR PRODUK*\n\n`

    txt += `👑 *PREMIUM USER*\n`
    for (let [k, v] of Object.entries(PRODUCTS).filter(x => x[1].type === 'premium')) {
      txt +=
        `📦 *${k.toUpperCase()}* — ⏳ ${v.days} hari — 💰 ${rupiah(v.price)}\n` +
        `   🎁 +${v.bonus.limit} limit & +${rupiah(v.bonus.money)} money\n`
    }

    txt += `\n🤖 *SEWA BOT*\n`
    for (let [k, v] of Object.entries(PRODUCTS).filter(x => x[1].type === 'sewa')) {
      txt += `🤖 *${k.toUpperCase()}* — ⏳ ${v.days} hari — 💰 ${rupiah(v.price)}\n`
    }

    txt +=
      `\n⭐ *PREMGRUP* (${rupiah(HARGA_PREMGRUP)}/hari)\n` +
      (sisaSewa > 0 ? `   Sewa bot aktif, maks *${sisaSewa} hari*\n` : `   ❌ Grup belum menyewa bot\n`) +
      `\n📌 *Cara order:*\n` +
      `• ${usedPrefix}order prem1\n` +
      `• ${usedPrefix}order prem1 KODEDISKON\n` +
      `• ${usedPrefix}order sewa1 <linkgrup>\n` +
      `• ${usedPrefix}order sewa1 <linkgrup> KODEDISKON\n` +
      `• ${usedPrefix}order premgrup <hari/ikut>\n` +
      `• ${usedPrefix}order premgrup <hari> KODEDISKON\n\n` +
      `📄 Order aktif  : ${usedPrefix}orderlist\n` +
      `❌ Cancel order : ${usedPrefix}cancelorder <id>`
    return m.reply(txt)
  }

  // ══════════════════════════════════════
  //  BUAT ORDER
  // ══════════════════════════════════════
  if (command === 'order' && args[0]) {
    const productCode = args[0].toLowerCase()

    // ────────────────────────────────────
    //  PREMGRUP
    // ────────────────────────────────────
    if (productCode === 'premgrup') {
      if (!m.isGroup) return m.reply('❌ Command ini hanya bisa dipakai di dalam grup.')

      const chat        = db.chats[m.chat]
      if (!chat)        return m.reply('❌ Data grup tidak ditemukan.')

      const sewaExpired = chat.expired || 0
      if (!sewaExpired || sewaExpired <= now)
        return m.reply('❌ Grup ini tidak memiliki sewa bot aktif.\nPremGrup hanya tersedia di grup yang menyewa bot.')

      const sisaSewa = sewaExpired - now
      const maxHari  = Math.floor(sisaSewa / 86400000)
      if (maxHari < 1) return m.reply('❌ Sisa sewa bot kurang dari 1 hari.')

      // Cek pending premgrup di grup ini
      const pending = Object.values(db.orders).find(o => o.type === 'premgrup' && o.chat === m.chat)
      if (pending)
        return m.reply(`⚠️ Masih ada order premgrup pending!\nID: *${pending.id}*\nBatalkan dulu: ${usedPrefix}cancelorder ${pending.id}`)

      // Parse hari — args[1] bisa: 'ikut', angka, atau kode diskon
      let hari
      let kodeRaw = null

      if (!args[1] || args[1].toLowerCase() === 'ikut') {
        hari    = maxHari
        kodeRaw = args[2] || null
      } else if (!isNaN(parseInt(args[1]))) {
        hari    = parseInt(args[1])
        kodeRaw = args[2] || null
      } else {
        // args[1] bukan angka dan bukan 'ikut' → anggap kode diskon, hari = ikut
        hari    = maxHari
        kodeRaw = args[1]
      }

      if (hari <= 0)        return m.reply('❌ Durasi tidak valid.')
      if (hari > maxHari)   return m.reply(`❌ Maks ${maxHari} hari (ikut sisa sewa bot).`)

      const hargaAsli = HARGA_PREMGRUP * hari
      let hargaFinal  = hargaAsli
      let potongan    = 0
      let diskonData  = null
      let diskonInfo  = ''
      let kodeUpper   = ''

      if (kodeRaw) {
        const hasil = hitungDiskon(hargaAsli, kodeRaw, hari)
        if (hasil.error) return m.reply(hasil.error)
        ;({ hargaFinal, potongan, diskonData, diskonInfo, kodeUpper } = hasil)
      }

      // Hitung expired premgrup (tidak boleh melebihi sewa bot)
      const baseTime    = (chat.premgrup && chat.premgrupTime > now) ? chat.premgrupTime : now
      const premExpired = Math.min(baseTime + hari * 86400000, sewaExpired)
      const finalHari   = Math.floor((premExpired - baseTime) / 86400000)

      await m.reply('⏳ Membuat QRIS pembayaran...')

      let qrisResult
      try {
        qrisResult = await generateQRIS(hargaFinal)
      } catch (e) {
        console.error('GENERATE QRIS ERROR:', e)
        return m.reply('❌ Gagal membuat QRIS. Coba lagi nanti.')
      }

      const id    = genId()
      const order = {
        id,
        user:        m.sender,
        name:        m.pushName || 'User',
        chat:        m.chat,
        package:     'premgrup',
        type:        'premgrup',
        days:        finalHari,
        price:       hargaAsli,
        hargaFinal,
        potongan,
        kodeDiskon:  kodeUpper || null,
        premExpired,
        created:     now,
        expired:     now + (qrisResult.expired || 300) * 1000,
        status:      'pending',
        qr_url:      qrisResult.qr_url,
        qrisAmount:  qrisResult.amount,
        randomAdd:   qrisResult.randomAdd
      }

      db.orders[id] = order

      await conn.sendMessage(m.chat, {
        image:   { url: qrisResult.qr_url },
        caption:
          `╭━━━〔 🧾 ORDER PREMGRUP 〕━━━\n` +
          `┃ 🆔 *ID      :* ${id}\n` +
          `┃ ⭐ *Produk  :* PremGrup\n` +
          `┃ ⏳ *Durasi  :* ${finalHari} hari\n` +
          `┃ 💰 *Harga   :* ${rupiah(hargaAsli)}\n` +
          (kodeUpper ? `┃ 🏷️ *Diskon  :* ${kodeUpper} (-${rupiah(potongan)})\n` : '') +
          `┃ 💳 *Bayar   :* ${rupiah(qrisResult.amount)}\n` +
          `┃ ⌛ *Expired :* ${Math.ceil((qrisResult.expired || 300) / 60)} menit\n` +
          `╰━━━━━━━━━━━━━━\n\n` +
          `⚠️ Pastikan bayar tepat *${rupiah(qrisResult.amount)}*\n` +
          `⚡ Dikonfirmasi otomatis tiap 15 detik.`
      })

      const intervalId = setInterval(async () => {
        const o = db.orders[id]
        if (!o) return clearInterval(intervalId)

        if (Date.now() > o.expired) {
          clearInterval(intervalId)
          delete db.orders[id]
          return conn.sendMessage(o.chat, { text: `⌛ Order PremGrup *${id}* expired dan dibatalkan otomatis.` })
        }

        const match = await cekPembayaran(o.qrisAmount)
        if (!match) return

        clearInterval(intervalId)
        delete db.orders[id]

        const brand    = match.brand?.name || 'QRIS'
        const chatData = db.chats[o.chat]
        if (chatData) {
          chatData.premgrup     = true
          chatData.premgrupTime = o.premExpired
        }

        if (o.kodeDiskon && db.diskon?.[o.kodeDiskon])
          db.diskon[o.kodeDiskon].dipakai = (db.diskon[o.kodeDiskon].dipakai || 0) + 1

        await conn.sendMessage(o.chat, {
          text:
            `✅ *PremGrup Berhasil Diaktifkan!*\n\n` +
            `⭐ Durasi   : *${o.days} hari*\n` +
            `💳 Via      : *${brand}*\n` +
            `💰 Harga    : *${rupiah(o.price)}*\n` +
            (o.kodeDiskon ? `🏷️ Diskon   : *${o.kodeDiskon}* (-${rupiah(o.potongan)})\n` : '') +
            `💳 Dibayar  : *${rupiah(o.qrisAmount)}*\n` +
            `⏳ Expired  : *${new Date(o.premExpired).toLocaleString('id-ID')}*\n\n` +
            `Semua member grup sekarang bisa menikmati fitur premium! 🎉`,
          mentions: [o.user]
        })

        await conn.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', {
          text:
            `💰 *PREMGRUP TERBELI!*\n\n` +
            `🆔 Order   : *${o.id}*\n` +
            `👤 Pembeli : *${o.name}* (${o.user.replace('@s.whatsapp.net', '')})\n` +
            `💬 Grup    : *${o.chat}*\n` +
            `⭐ Durasi  : *${o.days} hari*\n` +
            `💰 Harga   : *${rupiah(o.price)}*\n` +
            (o.kodeDiskon ? `🏷️ Diskon  : *${o.kodeDiskon}* (-${rupiah(o.potongan)})\n` : '') +
            `💳 Bayar   : *${rupiah(o.qrisAmount)}* (+${o.randomAdd} random)\n` +
            `🏷️ Via     : *${brand}*\n` +
            `🕐 Waktu   : *${match.tanggal}*\n` +
            `📝 Ket     : ${match.keterangan}`
        })
      }, CHECK_INTERVAL)

      db.orders[id].intervalId = intervalId
      return
    }

    // ────────────────────────────────────
    //  PREMIUM & SEWA
    // ────────────────────────────────────
    const pkg = PRODUCTS[productCode]
    if (!pkg) return m.reply('❌ Produk tidak ditemukan.\nKetik *.order* untuk melihat daftar produk.')

    let target  = null
    let kodeRaw = null

    if (pkg.type === 'sewa') {
      // .order sewa1 <link> [kode]
      if (!args[1]) return m.reply(
        `❌ Link grup wajib untuk produk sewa.\n` +
        `Contoh: ${usedPrefix}order sewa1 https://chat.whatsapp.com/xxx\n` +
        `Dengan diskon: ${usedPrefix}order sewa1 https://chat.whatsapp.com/xxx KODEDISKON`
      )
      target  = args[1].replace(/\?.*$/, '')
      kodeRaw = args[2] || null
    } else {
      // .order prem1 [kode]
      kodeRaw = args[1] || null
    }

    const hargaAsli = pkg.price
    let hargaFinal  = hargaAsli
    let potongan    = 0
    let diskonData  = null
    let diskonInfo  = ''
    let kodeUpper   = ''

    if (kodeRaw) {
      const hasil = hitungDiskon(hargaAsli, kodeRaw, pkg.days)
      if (hasil.error) return m.reply(hasil.error)
      ;({ hargaFinal, potongan, diskonData, diskonInfo, kodeUpper } = hasil)
    }

    await m.reply('⏳ Membuat QRIS pembayaran...')

    let qrisResult
    try {
      qrisResult = await generateQRIS(hargaFinal)
    } catch (e) {
      console.error('GENERATE QRIS ERROR:', e)
      return m.reply('❌ Gagal membuat QRIS. Coba lagi nanti.')
    }

    const id  = genId()
    const order = {
      id,
      user:       m.sender,
      name:       m.pushName || 'User',
      chat:       m.chat,
      package:    productCode,
      type:       pkg.type,
      days:       pkg.days,
      price:      hargaAsli,
      hargaFinal,
      potongan,
      kodeDiskon: kodeUpper || null,
      bonus:      pkg.bonus || null,
      target,
      created:    now,
      expired:    now + (qrisResult.expired || 300) * 1000,
      status:     'pending',
      qr_url:     qrisResult.qr_url,
      qrisAmount: qrisResult.amount,
      randomAdd:  qrisResult.randomAdd
    }

    db.orders[id] = order

    await conn.sendMessage(m.chat, {
      image:   { url: qrisResult.qr_url },
      caption:
        `╭━━━〔 🧾 ORDER DIBUAT 〕━━━\n` +
        `┃ 🆔 *ID      :* ${id}\n` +
        `┃ 📦 *Produk  :* ${productCode.toUpperCase()}\n` +
        `┃ ⏳ *Durasi  :* ${pkg.days} hari\n` +
        `┃ 💰 *Harga   :* ${rupiah(hargaAsli)}\n` +
        (kodeUpper ? `┃ 🏷️ *Diskon  :* ${kodeUpper} (-${rupiah(potongan)})\n` : '') +
        `┃ 💳 *Bayar   :* ${rupiah(qrisResult.amount)}\n` +
        `┃ ⌛ *Expired :* ${Math.ceil((qrisResult.expired || 300) / 60)} menit\n` +
        `╰━━━━━━━━━━━━━━\n\n` +
        `⚠️ Pastikan bayar tepat *${rupiah(qrisResult.amount)}*\n` +
        `⚡ Dikonfirmasi otomatis tiap 15 detik.`
    })

    const intervalId = setInterval(async () => {
      const o = db.orders[id]
      if (!o) return clearInterval(intervalId)

      if (Date.now() > o.expired) {
        clearInterval(intervalId)
        delete db.orders[id]
        return conn.sendMessage(o.chat, {
          text: `⌛ Order *${id}* telah expired dan dibatalkan otomatis.`
        })
      }

      const match = await cekPembayaran(o.qrisAmount)
      if (!match) return

      clearInterval(intervalId)
      delete db.orders[id]

      const brand = match.brand?.name || 'QRIS'

      // Update pemakaian diskon
      if (o.kodeDiskon && db.diskon?.[o.kodeDiskon])
        db.diskon[o.kodeDiskon].dipakai = (db.diskon[o.kodeDiskon].dipakai || 0) + 1

      // ── Aktivasi premium ──────────────────────────────
      if (o.type === 'premium') {
        if (!db.users[o.user]) db.users[o.user] = { premium: false, premiumTime: 0, limit: 0, money: 0 }
        let u  = db.users[o.user]
        let ms = o.days * 86400000
        u.premium     = true
        u.premiumTime = u.premiumTime > Date.now() ? u.premiumTime + ms : Date.now() + ms
        u.limit += o.bonus.limit
        u.money += o.bonus.money

        await conn.sendMessage(o.chat, {
          text:
            `✅ *Pembayaran Berhasil!*\n\n` +
            `🆔 Order  : *${o.id}*\n` +
            `📦 Produk : *${o.package.toUpperCase()}*\n` +
            `💳 Via    : *${brand}*\n` +
            `💰 Harga  : *${rupiah(o.price)}*\n` +
            (o.kodeDiskon ? `🏷️ Diskon  : *${o.kodeDiskon}* (-${rupiah(o.potongan)})\n` : '') +
            `💳 Dibayar: *${rupiah(o.qrisAmount)}*\n` +
            `⏳ Premium: *${o.days} hari*\n` +
            `🎁 Bonus  : +${o.bonus.limit} limit & +${rupiah(o.bonus.money)} money\n\n` +
            `Terima kasih, ${o.name}! 🙏`,
          mentions: [o.user]
        })
      }

      // ── Aktivasi sewa ──────────────────────────────────
      if (o.type === 'sewa' && o.target) {
        const c   = o.target.match(/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/)
        const inv = c?.[1]
        if (inv) {
          try { await conn.groupAcceptInvite(inv) } catch (e) { console.error('JOIN GROUP ERROR:', e?.message) }
          if (!db.chats[inv]) db.chats[inv] = {}
          db.chats[inv].expired = Date.now() + o.days * 86400000
        }

        await conn.sendMessage(o.chat, {
          text:
            `✅ *Pembayaran Berhasil!*\n\n` +
            `🆔 Order  : *${o.id}*\n` +
            `📦 Produk : *${o.package.toUpperCase()}*\n` +
            `💳 Via    : *${brand}*\n` +
            `💰 Harga  : *${rupiah(o.price)}*\n` +
            (o.kodeDiskon ? `🏷️ Diskon  : *${o.kodeDiskon}* (-${rupiah(o.potongan)})\n` : '') +
            `💳 Dibayar: *${rupiah(o.qrisAmount)}*\n` +
            `🤖 Sewa   : *${o.days} hari*\n` +
            `🔗 Grup   : ${o.target}\n\n` +
            `Bot berhasil join grup! Terima kasih, ${o.name}! 🙏`,
          mentions: [o.user]
        })
      }

      // ── Notif owner ────────────────────────────────────
      await conn.sendMessage(OWNER_NUMBER + '@s.whatsapp.net', {
        text:
          `💰 *PEMBAYARAN MASUK!*\n\n` +
          `🆔 Order  : *${o.id}*\n` +
          `👤 Pembeli: *${o.name}* (${o.user.replace('@s.whatsapp.net', '')})\n` +
          `📦 Produk : *${o.package.toUpperCase()}*\n` +
          `💰 Harga  : *${rupiah(o.price)}*\n` +
          (o.kodeDiskon ? `🏷️ Diskon  : *${o.kodeDiskon}* (-${rupiah(o.potongan)})\n` : '') +
          `💳 Bayar  : *${rupiah(o.qrisAmount)}* (+${o.randomAdd} random)\n` +
          `🏷️ Via    : *${brand}*\n` +
          `🕐 Waktu  : *${match.tanggal}*\n` +
          `📝 Ket    : ${match.keterangan}`
      })
    }, CHECK_INTERVAL)

    db.orders[id].intervalId = intervalId
    return
  }

  // ══════════════════════════════════════
  //  LIST ORDER: .orderlist
  // ══════════════════════════════════════
  if (command === 'orderlist') {
    const list = Object.values(db.orders).filter(o => o.user === m.sender)
    if (!list.length) return m.reply('📭 Tidak ada order aktif.')

    let txt = '📄 *ORDER AKTIF KAMU*\n\n'
    for (let o of list) {
      let sisaMenit = Math.ceil((o.expired - Date.now()) / 60000)
      txt +=
        `🆔 *${o.id}*\n` +
        `📦 ${o.package.toUpperCase()} — ${rupiah(o.price)}\n` +
        (o.kodeDiskon ? `🏷️ Diskon : ${o.kodeDiskon} (-${rupiah(o.potongan)})\n` : '') +
        `💳 Bayar  : ${rupiah(o.qrisAmount)}\n` +
        `⏱ Sisa   : ${sisaMenit} menit\n\n`
    }
    return m.reply(txt.trim())
  }

  // ══════════════════════════════════════
  //  CANCEL ORDER: .cancelorder <id>
  // ══════════════════════════════════════
  if (command === 'cancelorder') {
    const id = args[0]
    if (!id) return m.reply(`❌ Masukkan ID order.\nContoh: ${usedPrefix}cancelorder ORD123456`)
    const o = db.orders[id]
    if (!o)                  return m.reply('❌ Order tidak ditemukan.')
    if (o.user !== m.sender) return m.reply('❌ Bukan order kamu.')
    if (o.intervalId) clearInterval(o.intervalId)
    delete db.orders[id]
    return m.reply(`✅ Order *${id}* berhasil dibatalkan.`)
  }
}

handler.help    = ['order', 'orderlist', 'cancelorder']
handler.tags    = ['shop']
handler.command = /^(order|orderlist|cancelorder)$/i
handler.group   = true

export default handler