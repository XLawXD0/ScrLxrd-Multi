export async function all(m) {
    if (!m.isGroup) return

    // Pastikan objek chats ada
    if (!global.db.data.chats[m.chat]) return

    let chats = global.db.data.chats[m.chat]

    // Kalau tidak ada expired, lewati (bukan return !0)
    if (!chats.expired || chats.expired === null) return

    // Cek apakah sudah expired
    if (Date.now() > chats.expired) {
        try {
            await this.sendMessage(m.chat, { text: '👋 Bye! Masa sewa bot sudah habis. Bot akan leave.' })
            await this.groupLeave(m.chat)
        } catch (e) {
            console.error('LEAVE GROUP ERROR:', e?.message)
        } finally {
            chats.expired = null
        }
    }
}