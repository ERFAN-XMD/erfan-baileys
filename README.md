# erfan-baileys

**Erfan MD edition of the Baileys WhatsApp Web library.**

`erfan-baileys` is maintained for the [Erfan MD](https://erfanmd.com) WhatsApp bot project, licensed under the MIT License — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).

## Install

```bash
npm install erfan-baileys
```

> The npm package is prepared from `packages/baileys` in this repository. Until it is published, install directly from GitHub:

```bash
npm install github:ERFAN-XMD/erfan-baileys
```

## Usage

```js
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from 'erfan-baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth')
const sock = makeWASocket({ auth: state })

sock.ev.on('creds.update', saveCreds)
sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
  if (connection === 'open') console.log('Connected')
  if (connection === 'close') {
    const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
    console.log('Connection closed, reconnect:', shouldReconnect)
  }
})
```

For pairing-code login, request a code after the socket is created:

```js
const code = await sock.requestPairingCode('923001234567')
console.log('Pairing code:', code)
```

## Erfan helpers (new)

Lightweight, zero-dependency utilities in `helpers/erfan-helpers.js`. They load only when you import them, so socket startup and message handling stay fast — the core is untouched.

```js
import { toJid, getMessageText, extractChannelId, requestPairing, mapLimit } from './helpers/erfan-helpers.js'
```

- **JID helpers** — `normalizePhone`, `toJid`, `isGroupJid`, `isNewsletterJid`, `isUserJid`, `jidUser`
- **Link helpers** — `extractChannelId` (channel link → ID), `extractGroupInviteCode`
- **Pairing** — `requestPairing(sock, phone)` returns a formatted `ABCD-1234` code, `formatPairingCode`
- **Message helpers** — `getMessageText` (text/caption, ephemeral unwrapped), `unwrapMessage`, `mentionJids`
- **Channel/group actions** — `newsletterReact`, `sendReact`
- **Speed helpers** — `retry` with backoff, `mapLimit` concurrency limit (fast without flooding the socket), `chunk`, `sleep`
- **Formatting** — `formatBytes`, `formatUptime`

- **Command helpers** — `parseCommand('.play song')` → command/args/text, `createCooldown` per-user command cooldown
- **Text helpers** — `extractUrls`, `isUrl`, `truncate`, `randomPick`, `shuffle`, `formatCompact`
- **Message/group helpers** — `getMessageType`, `getQuotedText`, `senderJid`, `groupAdmins`, `isGroupAdmin`
- **Time helpers** — `parseDuration('2h')`, `timeAgo`, `withTimeout` (slow calls never hang the bot), `debounce`
- **Contact helpers** — `waLink` (wa.me link), `makeVCard`

Tests: `node test/erfan-helpers.test.mjs`

## Repository layout

| Package | Path | Description |
|---|---|---|
| `erfan-baileys` | `packages/baileys/` | The TypeScript WhatsApp Web library (Erfan MD edition). |
| `baileys-core` | `packages/core/` | Rust to WebAssembly core: binary protocol, Noise, Signal and app-state crypto. |
| `protococktail` | `packages/proto/` | WhatsApp protobuf schema and generated bindings. |
| `libsignal` | `packages/libsignal/` | Signal sessions and sender keys. |

## Documentation

Documentation lives at [baileys.wiki](https://baileys.wiki).

## Credits and license

- License: MIT — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE) for the original copyright credit, which is preserved as required.
- Erfan MD: [erfanmd.com](https://erfanmd.com)

This project is not affiliated with WhatsApp or Meta. Use it responsibly and follow WhatsApp's Terms of Service; automated or bulk messaging can get a number banned.
