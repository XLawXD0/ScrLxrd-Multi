let handler = async (m, { args, usedPrefix, command }) => {
  const db = global.db.data
  if (!db.diskon) db.diskon = {}

  const sub = (args[0] || '').toLowerCase()

  // LIST
  if (!sub || sub === 'list') {
    const list = Object.entries(db.diskon)
    if (!list.length) return m.reply('📭 Belum ada kode diskon.')

    const now = Date.now()

    const rows = list.map(([k, v], i) => {
      const isExpired = v.expiredTs && v.expiredTs <= now
      const expStr = v.expiredTs
        ? `${new Date(v.expiredTs).toLocaleString('id-ID')}${isExpired ? ' ❌ EXPIRED' : ' ✅'}`
        : 'Tanpa batas ♾️'

      return `${i + 1}. *${k}*${isExpired ? ' _(expired)_' : ''}
💸 ${v.tipe === 'persen' ? v.nilai + '%' : 'Rp ' + Number(v.nilai).toLocaleString('id-ID')}
📅 Min beli: ${v.minHari > 0 ? v.minHari + ' hari' : 'Bebas'}
⌛ Expired : ${expStr}
🔢 Dipakai : ${v.dipakai || 0}x`
    }).join('\n\n')

    return m.reply(`╭━━━〔 🏷️ DAFTAR DISKON 〕━━━\n\n${rows}\n\n╰━━━━━━━━━━━━━━`)
  }

  // ADD
  if (sub === 'add') {
    const kode = (args[1] || '').toUpperCase()
    const nilai = parseInt(args[2])
    const minHari = parseInt(args[3]) || 0
    const tipe = (args[4] || 'persen').toLowerCase() === 'flat' ? 'flat' : 'persen'
    const tglInput = args[5] || null

    if (!kode || isNaN(nilai) || nilai <= 0)
      return m.reply(`❌ Format:\n${usedPrefix}diskon add <kode> <nilai> <minhari> <persen/flat> [expired]`)

    let expiredTs = null
    if (tglInput) {
      const [tgl, jam] = tglInput.split('-')
      const [dd, mm, yyyy] = tgl.split('/')
      const [hh, mnt] = (jam || '00:00').split(':')

      expiredTs = new Date(+yyyy, +mm - 1, +dd, +(hh || 0), +(mnt || 0)).getTime()
      if (isNaN(expiredTs) || expiredTs <= Date.now())
        return m.reply('❌ Tanggal expired tidak valid.')
    }

    db.diskon[kode] = {
      nilai,
      tipe,
      minHari,
      expiredTs,
      dibuat: Date.now(),
      dipakai: 0
    }

    return m.reply(`✅ Kode diskon *${kode}* berhasil dibuat.`)
  }

  // EDIT
  if (sub === 'edit') {
    const kode = (args[1] || '').toUpperCase()
    const field = (args[2] || '').toLowerCase()
    const val = args[3]

    const d = db.diskon[kode]
    if (!d) return m.reply(`❌ Kode ${kode} tidak ditemukan.`)

    if (field === 'nilai') {
      d.nilai = parseInt(val)
      return m.reply(`✅ Nilai diskon ${kode} diubah.`)
    }

    if (field === 'tipe') {
      d.tipe = val
      return m.reply(`✅ Tipe diskon ${kode} diubah.`)
    }

    if (field === 'minhari') {
      d.minHari = parseInt(val)
      return m.reply(`✅ Min hari diskon ${kode} diubah.`)
    }

    if (field === 'hapusexpired') {
      d.expiredTs = null
      return m.reply(`✅ Expired diskon ${kode} dihapus.`)
    }

    return m.reply('❌ Field tidak dikenal.')
  }

  // DELETE
  if (sub === 'del' || sub === 'hapus') {
    const kode = (args[1] || '').toUpperCase()
    if (!db.diskon[kode]) return m.reply('❌ Kode tidak ditemukan.')

    delete db.diskon[kode]
    return m.reply(`✅ Diskon ${kode} dihapus.`)
  }
}

handler.help = ['diskon list', 'diskon add', 'diskon edit', 'diskon del']
handler.tags = ['owner']
handler.command = /^diskon$/i
handler.owner = true

export default handler