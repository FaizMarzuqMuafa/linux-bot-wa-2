import { proto } from '../../WAProto/index.js';
import type { BinaryNode } from '../WABinary/index.js';

export type SelectiveDeliveryMode = 'include' | 'exclude';
export type SelectiveDeviceMode = 'all' | 'primary' | 'secondary';

export interface SelectiveDeliveryOptions {
    messageId?: string;
    additionalAttributes?: { [key: string]: string };
    useUserDevicesCache?: boolean;
    useCachedGroupMetadata?: boolean;
    statusJidList?: string[];
    additionalNodes?: BinaryNode[];
    targetMe?: boolean;
    mode?: SelectiveDeliveryMode;
    target?: string[];
    hideDecryptFail?: boolean;
    deviceMode?: SelectiveDeviceMode;
}

export declare function encodeVarint(value: number): Buffer;
export declare function generateSigningKeyPair(): { privateKey: Buffer; publicKey: Buffer };
export declare function getMessageKey(seed: Buffer): { iv: Buffer; cipherKey: Buffer };
export declare function deriveReportingTag(message: proto.IMessage, msgId: string, remoteJid: string): Buffer;
export declare function encryptGroupMessage(plaintext: Buffer | Uint8Array, chainSeed: Buffer, privateKeyObject: Buffer, keyId: number): Buffer;
export declare function createSKDM(keyId: number, iteration: number, chainSeed: Buffer, signingPubKey: Buffer): Buffer;
export declare function sPR(conn: any, jid: string, message: proto.IMessage, options?: SelectiveDeliveryOptions): Promise<string>;
export declare const relayMessageSelective: typeof sPR;
export default sPR;
