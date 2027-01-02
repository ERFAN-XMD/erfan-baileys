<div align="center">

# erfan-baileys

### ERFAN MD WhatsApp Web Library — Fast, Lightweight & Feature Rich

A WhatsApp Web library maintained for the **[Erfan MD](https://erfanmd.com)** bot project,
with an extra set of lightweight helpers for building bots faster.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen.svg)](https://nodejs.org)
[![Website](https://img.shields.io/badge/Website-erfanmd.com-blue.svg)](https://erfanmd.com)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Pairing Code Login](#pairing-code-login)
- [Receiving Messages](#receiving-messages)
- [Sending Messages](#sending-messages)
- [Erfan Helpers](#erfan-helpers)
- [Repository Layout](#repository-layout)
- [Documentation](#documentation)
- [License and Credits](#license-and-credits)

---

## Overview

`erfan-baileys` connects to WhatsApp Web and lets you build WhatsApp bots and
automation tools in Node.js. It supports pairing-code login (no QR scan needed),
groups, channels (newsletters), media messages, reactions, and much more.

On top of the core library, this edition ships **Erfan helpers** — small,
zero-dependency utilities that load only when you import them, so socket startup
and message handling stay fast. The core library itself is untouched.

## Features

- **Pairing-code login** — connect with an 8-character code, no QR scanning.
- **Groups** — create groups, manage participants, admins, settings and invites.
- **Channels (newsletters)** — follow channels and react to channel posts.
- **Media** — send and receive images, videos, audio, stickers and documents.
- **Reactions, polls and status** — full message-type support.
- **Erfan helpers** — JID/link parsing, command parsing, cooldowns, retry and
  timeout utilities, and more (see [Erfan Helpers](#erfan-helpers)).
- **Fast by design** — helpers are a separate module; nothing extra loads
  unless you import it.

## Requirements

- **Node.js 18 or newer**
- A WhatsApp account to pair with

## Installation

Install directly from GitHub:

```bash
npm install github:ERFAN-XMD/erfan-baileys
```

> The npm package `erfan-baileys` is prepared from `packages/baileys` in this
> repository. Until it is published to npm, use the GitHub install above.

## Quick Start

Create a socket, save your credentials, and reconnect automatically when the
connection drops:

```js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from 'erfan-baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth')
const sock = makeWASocket({ auth: state })

// Save login credentials whenever they change
sock.ev.on('creds.update', saveCreds)

// Watch the connection state
sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
  if (connection === 'open') {
    console.log('Connected to WhatsApp')
  }

  if (connection === 'close') {
    const statusCode = lastDisconnect?.error?.output?.statusCode
    const shouldReconnect = statusCode !== DisconnectReason.loggedOut
    console.log('Connection closed. Reconnect:', shouldReconnect)
  }
})
```

## Pairing Code Login

No QR code needed. Create the socket, then request a pairing code for your
number (country code + number, digits only) and enter it in WhatsApp under
**Settings → Linked Devices → Link with phone number**:

```js
import makeWASocket, { useMultiFileAuthState } from 'erfan-baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth')
const sock = makeWASocket({ auth: state })

sock.ev.on('creds.update', saveCreds)

if (!sock.authState.creds.registered) {
  const code = await sock.requestPairingCode('923001234567')
  console.log('Your pairing code:', code)
}
```

## Receiving Messages

Listen for incoming messages with the `messages.upsert` event:

```js
sock.ev.on('messages.upsert', ({ messages }) => {
  for (const msg of messages) {
    if (!msg.message || msg.key.fromMe) continue

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      ''

    console.log('From:', msg.key.remoteJid)
    console.log('Text:', text)
  }
})
```

## Sending Messages

Send a text message to any user, group or channel JID:

```js
// To a user
await sock.sendMessage('923001234567@s.whatsapp.net', {
  text: 'Hello from Erfan MD!'
})

// To a group
await sock.sendMessage('120363000000000000@g.us', {
  text: 'Hello group!'
})
```

## Erfan Helpers

Lightweight, zero-dependency utilities in
[`helpers/erfan-helpers.js`](./helpers/erfan-helpers.js). They load only when
you import them, so your bot stays fast.

```js
import {
  toJid,
  getMessageText,
  extractChannelId,
  requestPairing,
  parseCommand,
  mapLimit
} from './helpers/erfan-helpers.js'
```

| Category | Helpers | What they do |
|---|---|---|
| **JID** | `normalizePhone`, `toJid`, `isGroupJid`, `isNewsletterJid`, `isUserJid`, `jidUser` | Build and identify user, group and channel JIDs |
| **Links** | `extractChannelId`, `extractGroupInviteCode` | Pull the ID/code out of channel and group invite links |
| **Pairing** | `requestPairing`, `formatPairingCode` | Request a pairing code, formatted like `ABCD-1234` |
| **Messages** | `getMessageText`, `unwrapMessage`, `mentionJids`, `getMessageType`, `getQuotedText`, `senderJid` | Read text/captions, mentions, quoted messages and senders |
| **Groups** | `groupAdmins`, `isGroupAdmin` | List admins and check admin status from group metadata |
| **Reactions** | `sendReact`, `newsletterReact` | React to chat messages and channel posts |
| **Commands** | `parseCommand`, `createCooldown` | Parse `.play song` into command/args/text, per-user cooldowns |
| **Text** | `extractUrls`, `isUrl`, `truncate`, `randomPick`, `shuffle`, `formatCompact` | Everyday text utilities |
| **Speed** | `retry`, `mapLimit`, `withTimeout`, `debounce`, `chunk`, `sleep` | Retries with backoff, concurrency limits, timeouts so slow calls never hang the bot |
| **Time** | `parseDuration`, `timeAgo`, `formatUptime` | `2h` → milliseconds, relative time, uptime formatting |
| **Contact** | `waLink`, `makeVCard`, `formatBytes` | wa.me links, contact cards, file-size formatting |
| **Session** | `refreshSession`, `sendWithFreshSession`, `isLidJid` | Force a fresh Signal session before sending when a recipient keeps requesting retries and delivery stalls (upstream WhiskeySockets/Baileys#3556); opt-in, normal sends stay fast |
| **LID migration** | `migrateLegacyLidSessions`, `lidSessionAddress`, `legacyLidSessionAddress` | After upgrading 6.7.x → 7.x, old `@lid` sessions sit under `<lid>.<device>` while 7.x reads `<lid>_1.<device>`, so they look missing (upstream WhiskeySockets/Baileys#3598). Run once before connecting with your known LID JIDs; copies to the 7.x address, keeps the legacy entry, never overwrites |
| **Reconnect** | `reconnectPlan`, `waitBeforeReconnect`, `disconnectStatusCode` | Baileys reports why a socket closed but ships no reconnect policy, so bots reconnect instantly in a loop and drop again together (408/428/513, upstream WhiskeySockets/Baileys#3078). This returns a plan: never reconnect on 401 logged-out / 403 / 440 replaced, restart fast on 515, otherwise exponential backoff with jitter so sessions do not all return at once |
| **Deaf-session watchdog** | `createDeafSessionWatchdog`, `isStaleSession` | A session can go "deaf" after 30+ minutes: socket open, keepAlive fine, no close event, but `messages.upsert` stops, so the bot looks healthy while receiving nothing (upstream WhiskeySockets/Baileys#2491). Opt-in watchdog: if no incoming activity arrives for `idleMs` (default 15 min) while connected, `onStale` fires once per idle stretch so you can reconnect; one unref'd timer, busy bots pay ~nothing |

Run the helper tests with:

```bash
node test/erfan-helpers.test.mjs
```

## Repository Layout

| Package | Path | Description |
|---|---|---|
| `erfan-baileys` | `packages/baileys/` | The TypeScript WhatsApp Web library (Erfan MD edition) |
| `baileys-core` | `packages/core/` | Rust-to-WebAssembly core: binary protocol, Noise, Signal and app-state crypto |
| `protococktail` | `packages/proto/` | WhatsApp protobuf schema and generated bindings |
| `libsignal` | `packages/libsignal/` | Signal sessions and sender keys |
| Erfan helpers | `helpers/` | Lightweight bot utilities (this edition) |

## Documentation

- Library documentation: [baileys.wiki](https://baileys.wiki)
- Erfan MD website: [erfanmd.com](https://erfanmd.com)

## License and Credits

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE)
and [NOTICE](./NOTICE). The original copyright credit is preserved as required
by the license.

<div align="center">

**ERFAN MD** · [erfanmd.com](https://erfanmd.com)

</div>

> This project is not affiliated with WhatsApp or Meta. Use it responsibly and
> follow WhatsApp's Terms of Service; automated or bulk messaging can get a
> number banned.
