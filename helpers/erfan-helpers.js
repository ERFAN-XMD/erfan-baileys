// erfan-baileys helpers — lightweight, zero-dependency utilities.
// Import only what you need; nothing here runs on socket startup,
// so the bot core stays fast.

export const sleep = ms => new Promise(r => setTimeout(r, ms))

export function normalizePhone(input = '') {
  return String(input).replace(/\D/g, '').replace(/^0+/, '')
}

export function toJid(input = '') {
  const s = String(input).trim()
  if (s.includes('@')) return s
  const n = normalizePhone(s)
  return n ? `${n}@s.whatsapp.net` : ''
}

export const isGroupJid = jid => String(jid).endsWith('@g.us')
export const isNewsletterJid = jid => String(jid).endsWith('@newsletter')
export const isUserJid = jid => String(jid).endsWith('@s.whatsapp.net')
export const jidUser = jid => String(jid).split('@')[0].split(':')[0]

export function extractChannelId(link = '') {
  const m = String(link).match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/)
  return m ? m[1] : null
}

export function extractGroupInviteCode(link = '') {
  const m = String(link).match(/chat\.whatsapp\.com\/([A-Za-z0-9_-]+)/)
  return m ? m[1] : null
}

export function formatPairingCode(code = '') {
  const c = String(code).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c
}

export function unwrapMessage(message) {
  let m = message
  for (let i = 0; i < 5 && m; i++) {
    m = m.ephemeralMessage?.message || m.viewOnceMessage?.message ||
        m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message || m
    if (!m.ephemeralMessage && !m.viewOnceMessage && !m.viewOnceMessageV2 && !m.documentWithCaptionMessage) break
  }
  return m || {}
}

export function getMessageText(message) {
  const m = unwrapMessage(message)
  return m.conversation || m.extendedTextMessage?.text ||
    m.imageMessage?.caption || m.videoMessage?.caption ||
    m.documentMessage?.caption || ''
}

export const isViewOnce = message =>
  !!(message?.viewOnceMessage || message?.viewOnceMessageV2 ||
     message?.imageMessage?.viewOnce || message?.videoMessage?.viewOnce)

export function mentionJids(text = '') {
  const out = new Set()
  for (const m of String(text).matchAll(/@(\d{7,15})/g)) out.add(`${m[1]}@s.whatsapp.net`)
  return [...out]
}

export function chunk(arr, size) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

export async function retry(fn, { tries = 3, delay = 500 } = {}) {
  let last
  for (let i = 0; i < tries; i++) {
    try { return await fn(i) } catch (e) { last = e; if (i + 1 < tries) await sleep(delay * (i + 1)) }
  }
  throw last
}

// Run async work with a concurrency limit — fast, but never floods the socket.
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i) }
  }))
  return out
}

export function formatBytes(bytes = 0) {
  const u = ['B', 'KB', 'MB', 'GB']
  let i = 0, n = Number(bytes) || 0
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++ }
  return `${n.toFixed(i ? 1 : 0)} ${u[i]}`
}

export function formatUptime(ms = 0) {
  const s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600),
        m = Math.floor(s % 3600 / 60), sec = s % 60
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${sec}s`].filter(Boolean).join(' ')
}

export const createPoll = (name, options, selectableCount = 1) => ({
  poll: { name, values: options, selectableCount }
})

export async function sendReact(sock, jid, key, emoji) {
  return sock.sendMessage(jid, { react: { text: emoji, key } })
}

export async function newsletterReact(sock, newsletterJid, messageId, emoji) {
  if (typeof sock.newsletterReactMessage !== 'function')
    throw new Error('newsletterReactMessage is not available in this build')
  return sock.newsletterReactMessage(newsletterJid, messageId, emoji)
}

export async function requestPairing(sock, phone) {
  const number = normalizePhone(phone)
  if (!number) throw new Error('A valid phone number with country code is required')
  return formatPairingCode(await sock.requestPairingCode(number))
}
