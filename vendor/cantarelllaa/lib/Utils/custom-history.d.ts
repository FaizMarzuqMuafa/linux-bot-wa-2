import { proto } from '../../WAProto/index.js';
import type { AnyMessageContent } from '../Types/index.js';

export interface CustomHistoryMessageOptions {
    participant: string;
    timestamp: number;
    fromMe?: boolean;
    messageId?: string;
    pushName?: string;
}

export interface CustomHistoryTextOptions extends CustomHistoryMessageOptions {
    quoted?: string | proto.IWebMessageInfo | null;
}

export interface CustomHistoryImageOptions extends CustomHistoryMessageOptions {
    caption?: string;
    quoted?: string | proto.IWebMessageInfo | null;
}

export interface CustomHistoryReactionOptions {
    participant: string;
    timestamp: number;
    fromMe?: boolean;
    messageId?: string;
}

export interface CustomHistoryBundleResult {
    id: string;
    group: string;
    target: string;
    messages: number;
    upload: string;
    phash: string;
    serialized: number;
    compressed: number;
}

export declare function computePhashV2(jids: string[]): string;
export declare function varint(n: number): Buffer;
export declare function field1(buf: Buffer): Buffer;
export declare function encodeGroupHistory(messages: proto.IWebMessageInfo[]): { serialized: Buffer; compressed: Buffer };
export declare function encryptMedia(compressed: Buffer): {
    mediaKey: Buffer;
    encrypted: Buffer;
    fileSha256: Buffer;
    fileEncSha256: Buffer;
};
export declare function loadImageBuffer(source: string | Buffer): Promise<Buffer>;
export declare function prepareImageMessage(sock: any, source: string | Buffer | proto.IImageMessage): Promise<proto.IImageMessage>;
export declare function sendBundle(sock: any, groupJid: string, messages: proto.IWebMessageInfo[], targetJid: string): Promise<CustomHistoryBundleResult>;
export declare const sendCustomGroupHistory: typeof sendBundle;

export declare class CFCBuilder {
    sock: any;
    messages: proto.IWebMessageInfo[];
    byId: Map<string, proto.IWebMessageInfo>;
    constructor(sock: any);
    addRaw(options: CustomHistoryMessageOptions & { message: proto.IMessage }): proto.IWebMessageInfo;
    addText(text: string, options: CustomHistoryTextOptions): proto.IWebMessageInfo;
    addImage(source: string | Buffer | proto.IImageMessage, options: CustomHistoryImageOptions): Promise<proto.IWebMessageInfo>;
    addReaction(target: string | proto.IWebMessageInfo, emoji: string, options: CustomHistoryReactionOptions): proto.IWebMessageInfo;
    build(): proto.IWebMessageInfo[];
    materialize(groupJid: string): proto.IWebMessageInfo[];
    send(groupJid: string, targetJid: string): Promise<CustomHistoryBundleResult>;
}

export declare const CustomHistoryBuilder: typeof CFCBuilder;

export declare class CFC {
    sock: any;
    constructor(sock: any);
    builder(): CFCBuilder;
    send(groupJid: string, targetJid: string, messages: proto.IWebMessageInfo[]): Promise<CustomHistoryBundleResult>;
}

export declare const CustomHistory: typeof CFC;
