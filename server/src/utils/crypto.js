import crypto from 'crypto'

const ENC_SECRET = (process.env.ENC_SECRET || 'dev_encryption_secret_32_chars_minimum____').slice(0, 32)
const IV_LEN = 16

export function encrypt (text) {
  const iv = crypto.randomBytes(IV_LEN)
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENC_SECRET), iv)
  let enc = cipher.update(text, 'utf8', 'hex')
  enc += cipher.final('hex')
  return iv.toString('hex') + ':' + enc
}

export function decrypt (payload) {
  const [ivHex, data] = (payload || '').split(':')
  if (!ivHex || !data) return ''
  const iv = Buffer.from(ivHex, 'hex')
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENC_SECRET), iv)
  let dec = decipher.update(data, 'hex', 'utf8')
  dec += decipher.final('utf8')
  return dec
}
