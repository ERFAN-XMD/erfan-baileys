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
    m = m.ephemeralMessage?.message || m.documentWithCaptionMessage?.message || m
    if (!m.ephemeralMessage && !m.documentWithCaptionMessage) break
  }
  return m || {}
}

export function getMessageText(message) {
  const m = unwrapMessage(message)
  return m.conversation || m.extendedTextMessage?.text ||
    m.imageMessage?.caption || m.videoMessage?.caption ||
    m.documentMessage?.caption || ''
}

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

// --- Batch 2: command, group, time and text helpers ---

// Parse ".play song name" -> { command: 'play', args: ['song','name'], text: 'song name' }
export function parseCommand(text = '', prefix = '.') {
  const t = String(text).trim()
  if (!t.startsWith(prefix)) return null
  const body = t.slice(prefix.length).trim()
  if (!body) return null
  const parts = body.split(/\s+/)
  return { command: parts[0].toLowerCase(), args: parts.slice(1), text: parts.slice(1).join(' ') }
}

export function extractUrls(text = '') {
  return [...String(text).matchAll(/https?:\/\/[^\s<>"']+/g)].map(m => m[0].replace(/[).,!?]+$/, ''))
}

export const isUrl = text => /^https?:\/\/\S+$/.test(String(text).trim())

export function truncate(text = '', max = 100) {
  const s = String(text)
  return s.length > max ? s.slice(0, Math.max(0, max - 1)) + '…' : s
}

export const randomPick = arr => arr[Math.floor(Math.random() * arr.length)]

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Reject if fn does not finish in time — keeps slow calls from hanging the bot.
export function withTimeout(promise, ms = 30000, label = 'timeout') {
  let timer
  return Promise.race([
    Promise.resolve(promise).finally(() => clearTimeout(timer)),
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label)), ms) })
  ])
}

export function debounce(fn, ms = 300) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}

// Per-user command cooldown: check(key) -> ms left (0 = allowed), then hit(key).
export function createCooldown(ms = 3000) {
  const seen = new Map()
  return {
    check(key) {
      const left = (seen.get(key) || 0) + ms - Date.now()
      return left > 0 ? left : 0
    },
    hit(key) { seen.set(key, Date.now()) },
    clear(key) { seen.delete(key) }
  }
}

export function getMessageType(message) {
  const m = unwrapMessage(message)
  return Object.keys(m).find(k => k.endsWith('Message') || k === 'conversation') || null
}

export function getQuotedText(message) {
  const m = unwrapMessage(message)
  const q = m.extendedTextMessage?.contextInfo?.quotedMessage
  return q ? getMessageText(q) : ''
}

export const senderJid = msg => msg?.key?.participant || msg?.key?.remoteJid || ''

export function groupAdmins(metadata) {
  return (metadata?.participants || []).filter(p => p.admin).map(p => p.id)
}

export function isGroupAdmin(metadata, jid) {
  return groupAdmins(metadata).includes(jid)
}

// "2h", "30m", "45s", "1d" -> milliseconds (null if invalid)
export function parseDuration(input = '') {
  const m = String(input).trim().toLowerCase().match(/^(\d+)\s*(s|m|h|d)$/)
  if (!m) return null
  return Number(m[1]) * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[m[2]]
}

export function timeAgo(ts) {
  const s = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export function waLink(phone, text = '') {
  const n = normalizePhone(phone)
  return `https://wa.me/${n}` + (text ? `?text=${encodeURIComponent(text)}` : '')
}

export function makeVCard(name, phone) {
  const n = normalizePhone(phone)
  return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${name}`, `TEL;type=CELL;type=VOICE;waid=${n}:+${n}`, 'END:VCARD'].join('\n')
}

export function formatCompact(n = 0) {
  return Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n) || 0)
}

// --- Batch 3: session refresh (upstream issue WhiskeySockets/Baileys#3556) ---
// A recipient can keep asking for a retry while the resend reuses a stale
// session, so the message never lands. Forcing a fresh session before the
// send fixes that case. Opt-in only: normal sends pay no extra cost.
export const isLidJid = jid => String(jid).endsWith('@lid')

export async function refreshSession(sock, jid) {
  if (typeof sock?.assertSessions !== 'function')
    throw new Error('assertSessions is not available in this build')
  return sock.assertSessions([jid], true)
}

export async function sendWithFreshSession(sock, jid, content, options) {
  await refreshSession(sock, jid)
  return sock.sendMessage(jid, content, options)
}

// --- Batch 4: legacy LID session migration (upstream WhiskeySockets/Baileys#3598) ---
// 6.7.x stored a LID contact's Signal session under "<lid>.<device>", but 7.x
// looks for "<lid>_1.<device>", so after upgrading every old LID session looks
// missing (NO_SESSION) even though it is still in the store. migrateSession()
// only moves phone-number sessions to LIDs, not these. This opt-in helper
// copies each legacy entry to the 7.x address once, before connecting; the
// legacy entry is kept as a backup and an existing 7.x session is never
// overwritten. Run it once at startup, normal sends pay nothing.
function lidParts(jid) {
  const [user, device] = String(jid).split('@')[0].split(':')
  return { user, device: Number(device) || 0 }
}

export function legacyLidSessionAddress(jid, device) {
  const p = lidParts(jid)
  return `${p.user}.${device ?? p.device}`
}

export function lidSessionAddress(jid, device) {
  const p = lidParts(jid)
  return `${p.user}_1.${device ?? p.device}`
}

export async function migrateLegacyLidSessions(keys, lidJids = [], { devices } = {}) {
  if (typeof keys?.get !== 'function' || typeof keys?.set !== 'function')
    throw new Error('A keys store with get/set is required (state.keys)')
  const result = { migrated: 0, skipped: 0, missing: 0, migratedIds: [] }
  for (const jid of lidJids) {
    if (!isLidJid(jid)) { result.skipped++; continue }
    for (const device of devices ?? [lidParts(jid).device]) {
      const legacyId = legacyLidSessionAddress(jid, device)
      const newId = lidSessionAddress(jid, device)
      const found = await keys.get('session', [legacyId, newId])
      if (found?.[newId] != null) { result.skipped++; continue }
      if (found?.[legacyId] == null) { result.missing++; continue }
      await keys.set({ session: { [newId]: found[legacyId] } })
      result.migrated++; result.migratedIds.push(newId)
    }
  }
  return result
}

// --- Batch 5: reconnect policy (upstream WhiskeySockets/Baileys#3078) ---
// Baileys reports why a socket closed but ships no reconnect policy, so most
// bots reconnect instantly in a tight loop: several sessions drop together
// (408/428/513), all reconnect within seconds, and disconnect again. Worse,
// a 401 (logged out) or 440 (another session took over) can never succeed by
// reconnecting, yet loops forever. This opt-in helper turns a disconnect into
// a plan: never reconnect when it cannot work, restart fast on 515, and back
// off exponentially with jitter otherwise. It only runs on disconnect, so a
// connected bot pays nothing.
const NO_RECONNECT = {
  401: 'logged-out',          // session removed: pair again, reconnect cannot help
  403: 'forbidden',           // account restricted/banned
  411: 'multidevice-mismatch',
  440: 'connection-replaced'  // another session took over; reconnecting fights it
}

export function disconnectStatusCode(error) {
  const code = typeof error === 'number' ? error
    : error?.output?.statusCode ?? error?.statusCode ?? error?.code
  const n = Number(code)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function reconnectPlan(error, attempt = 0, { baseMs = 2000, maxMs = 60000, jitterMs = 1000, maxAttempts = 0 } = {}) {
  const statusCode = disconnectStatusCode(error)
  const tries = Math.max(0, Math.floor(Number(attempt) || 0))
  if (statusCode != null && NO_RECONNECT[statusCode])
    return { shouldReconnect: false, statusCode, attempt: tries, delayMs: 0, reason: NO_RECONNECT[statusCode] }
  if (maxAttempts > 0 && tries >= maxAttempts)
    return { shouldReconnect: false, statusCode, attempt: tries, delayMs: 0, reason: 'max-attempts' }
  // 515 = restartRequired (e.g. right after pairing): reconnect almost at once.
  const backoff = statusCode === 515 ? 500 : Math.min(maxMs, baseMs * 2 ** tries)
  const jitter = jitterMs > 0 ? Math.floor(Math.random() * jitterMs) : 0
  return {
    shouldReconnect: true, statusCode, attempt: tries, delayMs: backoff + jitter,
    reason: statusCode === 515 ? 'restart-required' : 'transient'
  }
}

export async function waitBeforeReconnect(error, attempt = 0, options) {
  const plan = reconnectPlan(error, attempt, options)
  if (plan.shouldReconnect && plan.delayMs > 0) await sleep(plan.delayMs)
  return plan
}

// --- Batch 6: deaf-session watchdog (upstream WhiskeySockets/Baileys#2491) ---
// After 30+ minutes a session can go "deaf": the WebSocket stays open,
// keepAlive pings succeed and connection.update never fires close, yet
// messages.upsert stops entirely, so the bot looks healthy while receiving
// nothing. Baileys ships no detection for this. This opt-in watchdog watches
// incoming activity only; if nothing arrives for idleMs while connected, it
// calls onStale once per idle stretch so the app can reconnect (for example
// sock.ws.close(), then reconnect with reconnectPlan above). It adds one
// unref'd timer and a few event listeners, so a busy bot pays ~nothing.
// Pick idleMs above your normal quiet periods (default 15 minutes): a bot in
// silent chats will look idle even when healthy, so treat onStale as
// "probably deaf, reconnect", not proof.
const ACTIVITY_EVENTS = [
  'messages.upsert', 'message-receipt.update', 'messages.update',
  'presence.update', 'chats.update', 'groups.update'
]

export function isStaleSession(lastActivityAt, idleMs = 900000, now = Date.now()) {
  const last = Number(lastActivityAt)
  return Number.isFinite(last) && now - last >= idleMs
}

export function createDeafSessionWatchdog(sock, { idleMs = 900000, checkMs = 60000, onStale } = {}) {
  if (typeof sock?.ev?.on !== 'function')
    throw new Error('A socket with ev.on is required (sock.ev)')
  if (typeof onStale !== 'function')
    throw new Error('onStale callback is required, e.g. () => sock.ws.close()')
  let lastActivityAt = Date.now()
  let connected = true
  let alerted = false
  let stopped = false
  const touch = () => { lastActivityAt = Date.now(); alerted = false }
  const onConnection = update => {
    if (update?.connection === 'open') { connected = true; touch() }
    else if (update?.connection === 'close') connected = false
  }
  for (const event of ACTIVITY_EVENTS) sock.ev.on(event, touch)
  sock.ev.on('connection.update', onConnection)
  const timer = setInterval(() => {
    if (stopped || !connected || alerted) return
    if (!isStaleSession(lastActivityAt, idleMs)) return
    alerted = true
    try {
      const r = onStale({ lastActivityAt, idleForMs: Date.now() - lastActivityAt, idleMs })
      if (r?.catch) r.catch(() => {})
    } catch { /* a failing reconnect hook must not crash the watchdog */ }
  }, Math.max(10, checkMs))
  timer.unref?.()
  return {
    touch,
    lastActivityAt: () => lastActivityAt,
    isStale: () => connected && isStaleSession(lastActivityAt, idleMs),
    stop() {
      stopped = true
      clearInterval(timer)
      const off = sock.ev.off?.bind(sock.ev) || sock.ev.removeListener?.bind(sock.ev)
      if (off) {
        for (const event of ACTIVITY_EVENTS) off(event, touch)
        off('connection.update', onConnection)
      }
    }
  }
}
