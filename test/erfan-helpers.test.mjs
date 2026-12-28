import assert from 'node:assert'
import * as h from '../helpers/erfan-helpers.js'
assert.equal(h.toJid('+92 300-1234567'), '923001234567@s.whatsapp.net')
assert.equal(h.isGroupJid('120@g.us'), true)
assert.equal(h.isNewsletterJid('120@newsletter'), true)
assert.equal(h.extractChannelId('https://whatsapp.com/channel/0029VaABC'), '0029VaABC')
assert.equal(h.extractGroupInviteCode('https://chat.whatsapp.com/AbC123'), 'AbC123')
assert.equal(h.formatPairingCode('abcd1234'), 'ABCD-1234')
assert.equal(h.getMessageText({ extendedTextMessage: { text: 'hi' } }), 'hi')
assert.equal(h.getMessageText({ viewOnceMessage: { message: { imageMessage: { caption: 'x' } } } }), 'x')
assert.deepEqual(h.mentionJids('hi @923001234567'), ['923001234567@s.whatsapp.net'])
assert.deepEqual(h.chunk([1,2,3,4,5], 2), [[1,2],[3,4],[5]])
assert.equal(h.formatBytes(1536), '1.5 KB')
assert.equal(h.formatUptime(3661000), '1h 1m 1s')
let n = 0
assert.equal(await h.retry(async () => { if (++n < 3) throw new Error('x'); return 'ok' }, { delay: 1 }), 'ok')
assert.deepEqual(await h.mapLimit([1,2,3], 2, async x => x * 2), [2,4,6])
console.log('erfan-helpers: all tests passed')
