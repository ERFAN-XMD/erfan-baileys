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
export declare const isViewOnce: (message: any) => boolean
export declare function mentionJids(text?: string): string[]
export declare function chunk<T>(arr: T[], size: number): T[][]
export declare function retry<T>(fn: (attempt: number) => Promise<T>, opts?: { tries?: number; delay?: number }): Promise<T>
export declare function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]>
export declare function formatBytes(bytes?: number): string
export declare function formatUptime(ms?: number): string
export declare const createPoll: (name: string, options: string[], selectableCount?: number) => any
export declare function sendReact(sock: any, jid: string, key: any, emoji: string): Promise<any>
export declare function newsletterReact(sock: any, newsletterJid: string, messageId: string, emoji: string): Promise<any>
export declare function requestPairing(sock: any, phone: string): Promise<string>
