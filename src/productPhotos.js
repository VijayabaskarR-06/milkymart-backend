import { randomUUID } from 'node:crypto'
import { query } from './db.js'

export async function saveProductPhoto(dataUrl) {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(dataUrl || ''))
  if (!match) return { error: 'Use a JPEG, PNG or WebP image' }
  const [, mime, encoded] = match
  const data = Buffer.from(encoded, 'base64')
  if (data.length > 5 * 1024 * 1024) return { error: 'Image must be under 5 MB' }
  const valid = mime === 'image/png' ? data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
    : mime === 'image/jpeg' ? data[0] === 255 && data[1] === 216 && data[2] === 255
      : data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP'
  if (!valid) return { error: 'The file contents do not match the image type' }
  const id = randomUUID()
  await query('INSERT INTO product_photos (id, mime, data) VALUES ($1,$2,$3)', [id, mime, data])
  return { id, bytes: data.length }
}
