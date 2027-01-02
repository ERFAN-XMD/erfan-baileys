export declare const sleep: (ms: number) => Promise<void>
export declare function normalizePhone(input?: string): string
export declare function toJid(input?: string): string
export declare const isGroupJid: (jid: string) => boolean
export declare const isNewsletterJid: (jid: string) => boolean
export declare const isUserJid: (jid: string) => boolean
export declare const jidUser: (jid: string) => string
export declare function extractChannelId(link?: string): string | null
export declare function extractGroupInviteCode(link?: string): string | null
export declare function formatPairingCode(code?: string): string
export declare function unwrapMessage(message: any): any
export declare function getMessageText(message: any): string
export declare function mentionJids(text?: string): string[]
export declare function chunk<T>(arr: T[], size: number): T[][]
export declare function retry<T>(fn: (attempt: number) => Promise<T>, opts?: { tries?: number; delay?: number }): Promise<T>
export declare function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]>
export declare function formatBytes(bytes?: number): string
export declare function formatUptime(ms?: number): string
export declare function sendReact(sock: any, jid: string, key: any, emoji: string): Promise<any>
export declare function newsletterReact(sock: any, newsletterJid: string, messageId: string, emoji: string): Promise<any>
export declare function requestPairing(sock: any, phone: string): Promise<string>
export declare function parseCommand(text?: string, prefix?: string): { command: string; args: string[]; text: string } | null
export declare function extractUrls(text?: string): string[]
export declare const isUrl: (text: string) => boolean
export declare function truncate(text?: string, max?: number): string
export declare function randomPick<T>(arr: T[]): T
export declare function shuffle<T>(arr: T[]): T[]
export declare function withTimeout<T>(promise: Promise<T>, ms?: number, label?: string): Promise<T>
export declare function debounce<T extends (...args: any[]) => void>(fn: T, ms?: number): T
export declare function createCooldown(ms?: number): { check(key: string): number; hit(key: string): void; clear(key: string): void }
export declare function getMessageType(message: any): string | null
export declare function getQuotedText(message: any): string
export declare const senderJid: (msg: any) => string
export declare function groupAdmins(metadata: any): string[]
export declare function isGroupAdmin(metadata: any, jid: string): boolean
export declare function parseDuration(input?: string): number | null
export declare function timeAgo(ts: number): string
export declare function waLink(phone: string, text?: string): string
export declare function makeVCard(name: string, phone: string): string
export declare function formatCompact(n?: number): string
export declare const isLidJid: (jid: string) => boolean
export declare function refreshSession(sock: any, jid: string): Promise<boolean>
export declare function sendWithFreshSession(sock: any, jid: string, content: any, options?: any): Promise<any>
export declare function legacyLidSessionAddress(jid: string, device?: number): string
export declare function lidSessionAddress(jid: string, device?: number): string
export declare function migrateLegacyLidSessions(keys: any, lidJids?: string[], opts?: { devices?: number[] }): Promise<{ migrated: number; skipped: number; missing: number; migratedIds: string[] }>
export declare function disconnectStatusCode(error: any): number | null
export declare function reconnectPlan(error: any, attempt?: number, opts?: { baseMs?: number; maxMs?: number; jitterMs?: number; maxAttempts?: number }): { shouldReconnect: boolean; statusCode: number | null; attempt: number; delayMs: number; reason: string }
export declare function waitBeforeReconnect(error: any, attempt?: number, opts?: { baseMs?: number; maxMs?: number; jitterMs?: number; maxAttempts?: number }): Promise<{ shouldReconnect: boolean; statusCode: number | null; attempt: number; delayMs: number; reason: string }>
export declare function isStaleSession(lastActivityAt: number, idleMs?: number, now?: number): boolean
export declare function createDeafSessionWatchdog(sock: any, opts: { idleMs?: number; checkMs?: number; onStale: (info: { lastActivityAt: number; idleForMs: number; idleMs: number }) => void | Promise<void> }): { touch(): void; lastActivityAt(): number; isStale(): boolean; stop(): void }
