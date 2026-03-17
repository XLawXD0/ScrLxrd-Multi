import fetch from 'node-fetch'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'

const API_URL = `${APIs.scrlxrd}/api/tools/upload?apikey=${APIKeys[APIs.scrlxrd]}`

export async function uploader(buffer) {
  if (!buffer) throw new Error("Buffer tidak boleh kosong")

  const type = await fileTypeFromBuffer(buffer)
  if (!type) throw new Error("Format file tidak dikenali")

  const form = new FormData()
  form.append('file', buffer, { filename: `upload.${type.ext}`, contentType: type.mime })

  const res = await fetch(API_URL, {
    method: 'POST',
    body: form,
    headers: form.getHeaders()
  })

  const json = await res.json().catch(() => null)
  if (!json?.status || !json?.result?.url) {
    console.error('[UPLOADER] Response:', json)
    throw new Error("Upload gagal: " + (json?.message || 'unknown error'))
  }

  return json.result.url
}

export default uploader