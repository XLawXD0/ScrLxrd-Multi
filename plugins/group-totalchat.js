import fs from 'fs'

const chatDbPath = './lib/chat.json'

if (!fs.existsSync('./lib')) fs.mkdirSync('./lib', { recursive: true })
if (!fs.existsSync(chatDbPath)) fs.writeFileSync(chatDbPath, JSON.stringify({}))

const loadChatData = () => {
  try { return JSON.parse(fs.readFileSync(chatDbPath, 'utf-8')) } catch { return {} }
}

const saveChatData = (data) => {
  fs.writeFileSync(chatDbPath, JSON.stringify(data, null, 2))
}

// ── Catat chat realtime ──────────────────────────────────────
export async function all(m) {
  if (!m.isGroup)  return
  if (!m.sender)   return
  if (m.isBaileys) return

  const chatData = loadChatData()
  if (!chatData[m.chat])           chatData[m.chat] = {}
  if (!chatData[m.chat][m.sender]) chatData[m.chat][m.sender] = 0
  chatData[m.chat][m.sender]++
  saveChatData(chatData)
}

// ── Command totalchat ────────────────────────────────────────
let handler = async (m, { conn }) => {
  const chatData    = loadChatData()
  const groupMeta   = await conn.groupMetadata(m.chat)
  const participants = groupMeta.participants

  if (!chatData[m.chat]) chatData[m.chat] = {}
  participants.forEach(({ id }) => {
    if (!chatData[m.chat][id]) chatData[m.chat][id] = 0
  })
  saveChatData(chatData)

  const participantCounts = chatData[m.chat]
  const medals  = ['🥇', '🥈', '🥉']
  const allJids = participants.map(p => p.id)

  const adminJids = new Set(
    participants.filter(p => p.admin).map(p => p.id)
  )

  const sortedAll = Object.entries(participantCounts)
    .sort((a, b) => b[1] - a[1])

  const admins  = sortedAll.filter(([jid]) => adminJids.has(jid))
  const members = sortedAll.filter(([jid]) => !adminJids.has(jid))

  const formatRow = ([jid, total], i, isAdmin = false) => {
    const nomor = jid.replace(/(\d+)@.+/, '@$1')
    const rank  = medals[i] || `${i + 1}.`
    const crown = isAdmin ? ' 👑' : ''
    return `┃ ${rank} ${nomor}${crown} — ${total} pesan`
  }

  const adminRows  = admins.map((e, i) => formatRow(e, i, true)).join('\n')
  const memberRows = members.map((e, i) => formatRow(e, i, false)).join('\n')

  const totalPesan  = sortedAll.reduce((acc, [, v]) => acc + v, 0)
  const totalMember = participants.length

  const teks =
    `╭━━━〔 📊 TOTAL CHAT GRUP 〕━━━\n` +
    `┃ 👥 Member : ${totalMember} orang\n` +
    `┃ 💬 Total  : ${totalPesan} pesan\n` +
    `┣━━━━━━━━━━━━━━\n` +
    (admins.length
      ? `┃ 👑 *ADMIN*\n${adminRows}\n┣━━━━━━━━━━━━━━\n`
      : '') +
    `┃ 👤 *MEMBER*\n${memberRows}\n` +
    `╰━━━━━━━━━━━━━━`

  await conn.sendMessage(m.chat, {
    text:     teks,
    mentions: allJids
  }, { quoted: m })
}

handler.help    = ['totalchat']
handler.tags    = ['group']
handler.command = /^(totalchat)$/i
handler.admin = handler.group   = true

export default handler