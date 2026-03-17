import axios from "axios";
import FormData from "form-data";

async function uploadScrLxrd(buffer, filename, mime, expiredMs = 3600000) {
  const fd = new FormData();
  fd.append("file", buffer, {
    filename,
    contentType: mime
  });
  fd.append("expired", expiredMs);

  const res = await axios.post(`${APIs.scrlxrd}/api/upload`, fd, {
    headers: fd.getHeaders(),
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
    timeout: 60000
  });

  const data = res.data;

  if (!data.status) throw new Error(data.error || "Upload gagal");

  return data.result;
}

let handler = async (m, { conn }) => {
  try {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || "";

    if (!mime) return m.reply("❌ Reply / kirim media dulu, lalu ketik *.tourl*");

    await m.react("🕒");

    const buffer = await q.download();
    if (!buffer) throw new Error("Gagal download media");

    const ext = mime.split("/")[1] || "bin";
    const filename = `file.${ext}`;

    const result = await uploadScrLxrd(buffer, filename, mime);

    await conn.sendMessage(
      m.chat,
      {
        text: `🔗 *UPLOAD BERHASIL* (expired 1 jam)

• *File*      : ${result.filename}
• *Size*      : ${(result.size / 1024).toFixed(2)} KB
• *URL*       : ${result.url}
• *Short URL* : ${result.shortUrl}`
      },
      { quoted: m }
    );

    await m.react("✅");
  } catch (e) {
    console.error("TOURL ERROR:", e);
    await m.react("❌");
    m.reply("❌ Upload gagal\n" + e.message);
  }
};

handler.help = ["tourl", "tolink"];
handler.tags = ["tools"];
handler.command = /^(tourl|tolink)$/i;
handler.limit = true;

export default handler;