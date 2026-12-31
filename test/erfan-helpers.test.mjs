import assert from 'node:assert'
import * as h from '../helpers/erfan-helpers.js'
assert.equal(h.toJid('+92 300-1234567'), '923001234567@s.whatsapp.net')
assert.equal(h.isGroupJid('120@g.us'), true)
assert.equal(h.isNewsletterJid('120@newsletter'), true)
assert.equal(h.extractChannelId('https://whatsapp.com/channel/0029VaABC'), '0029VaABC')
assert.equal(h.extractGroupInviteCode('https://chat.whatsapp.com/AbC123'), 'AbC123')
assert.equal(h.formatPairingCode('abcd1234'), 'ABCD-1234')
assert.equal(h.getMessageText({ extendedTextMessage: { text: 'hi' } }), 'hi')
assert.equal(h.getMessageText({ ephemeralMessage: { message: { imageMessage: { caption: 'x' } } } }), 'x')
assert.equal('createPoll' in h, false)
assert.equal('isViewOnce' in h, false)
assert.deepEqual(h.mentionJids('hi @923001234567'), ['923001234567@s.whatsapp.net'])
assert.deepEqual(h.chunk([1,2,3,4,5], 2), [[1,2],[3,4],[5]])
assert.equal(h.formatBytes(1536), '1.5 KB')
assert.equal(h.formatUptime(3661000), '1h 1m 1s')
let n = 0
assert.equal(await h.retry(async () => { if (++n < 3) throw new Error('x'); return 'ok' }, { delay: 1 }), 'ok')
assert.deepEqual(await h.mapLimit([1,2,3], 2, async x => x * 2), [2,4,6])
console.log('erfan-helpers: all tests passed')

// batch 2
assert.deepEqual(h.parseCommand('.Play song name'), { command: 'play', args: ['song', 'name'], text: 'song name' })
assert.equal(h.parseCommand('hello'), null)
assert.deepEqual(h.extractUrls('see https://example.com/a, and http://x.io'), ['https://example.com/a', 'http://x.io'])
assert.equal(h.isUrl('https://example.com'), true)
assert.equal(h.truncate('abcdef', 4), 'abc…')
assert.equal(h.randomPick([7]), 7)
assert.deepEqual([...h.shuffle([1,2,3])].sort(), [1,2,3])
assert.equal(await h.withTimeout(Promise.resolve('ok'), 1000), 'ok')
await assert.rejects(h.withTimeout(new Promise(() => {}), 10))
const cd = h.createCooldown(1000)
assert.equal(cd.check('u'), 0); cd.hit('u'); assert.ok(cd.check('u') > 0); cd.clear('u'); assert.equal(cd.check('u'), 0)
assert.equal(h.getMessageType({ imageMessage: {} }), 'imageMessage')
assert.equal(h.getQuotedText({ extendedTextMessage: { contextInfo: { quotedMessage: { conversation: 'q' } } } }), 'q')
assert.equal(h.senderJid({ key: { participant: '1@g.us', remoteJid: '2@g.us' } }), '1@g.us')
const meta = { participants: [{ id: 'a', admin: 'admin' }, { id: 'b' }] }
assert.deepEqual(h.groupAdmins(meta), ['a'])
assert.equal(h.isGroupAdmin(meta, 'a'), true)
assert.equal(h.parseDuration('2h'), 7200000)
assert.equal(h.parseDuration('bad'), null)
assert.equal(h.timeAgo(Date.now()), 'just now')
assert.equal(h.waLink('+92 300 1234567', 'hi there'), 'https://wa.me/923001234567?text=hi%20there')
assert.ok(h.makeVCard('Ali', '923001234567').includes('FN:Ali'))
assert.equal(h.formatCompact(1500), '1.5K')
console.log('erfan-helpers batch2: all tests passed')

// batch 3: session refresh helpers (mock socket, no network)
assert.equal(h.isLidJid('123456@lid'), true)
assert.equal(h.isLidJid('923001234567@s.whatsapp.net'), false)
const calls = []
const mockSock = {
  assertSessions: async (jids, force) => { calls.push(['assert', jids, force]); return true },
  sendMessage: async (jid, content) => { calls.push(['send', jid, content.text]); return { key: { id: 'x' } } }
}
await h.sendWithFreshSession(mockSock, '123456@lid', { text: 'hi' })
assert.deepEqual(calls, [['assert', ['123456@lid'], true], ['send', '123456@lid', 'hi']])
await assert.rejects(() => h.refreshSession({}, '123456@lid'), /assertSessions/)
console.log('erfan-helpers batch 3: session refresh tests passed')

// batch 4: legacy LID session migration (mock keys store, no network)
assert.equal(h.legacyLidSessionAddress('22222222222222@lid'), '22222222222222.0')
assert.equal(h.lidSessionAddress('22222222222222@lid'), '22222222222222_1.0')
assert.equal(h.lidSessionAddress('22222222222222:3@lid'), '22222222222222_1.3')
assert.equal(h.legacyLidSessionAddress('22222222222222@lid', 2), '22222222222222.2')
const store = { session: { '22222222222222.0': 'old-session', '33333333333333.0': 'old2', '33333333333333_1.0': 'new2' } }
const mockKeys = {
  get: async (type, ids) => Object.fromEntries(ids.filter(id => store[type][id] != null).map(id => [id, store[type][id]])),
  set: async data => { for (const [type, entries] of Object.entries(data)) Object.assign(store[type], entries) }
}
const mig = await h.migrateLegacyLidSessions(mockKeys, ['22222222222222@lid', '33333333333333@lid', '44444444444444@lid', '923001234567@s.whatsapp.net'])
assert.deepEqual(mig, { migrated: 1, skipped: 2, missing: 1, migratedIds: ['22222222222222_1.0'] })
assert.equal(store.session['22222222222222_1.0'], 'old-session') // copied to 7.x address
assert.equal(store.session['22222222222222.0'], 'old-session')   // legacy kept as backup
assert.equal(store.session['33333333333333_1.0'], 'new2')        // existing 7.x session untouched
const mig2 = await h.migrateLegacyLidSessions(mockKeys, ['22222222222222@lid'])
assert.equal(mig2.migrated, 0) // idempotent: second run migrates nothing
await assert.rejects(() => h.migrateLegacyLidSessions({}, []), /keys store/)
console.log('erfan-helpers batch 4: legacy LID session migration tests passed')
