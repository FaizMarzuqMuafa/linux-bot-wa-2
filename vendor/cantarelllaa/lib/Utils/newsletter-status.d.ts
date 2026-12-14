import { proto } from '../../WAProto/index.js';

export type NewsletterStatusMediaType = 'audio' | 'gif' | 'image' | 'video';
export type NewsletterStatusInteractionType = 'question' | 'question_response' | 'question_reshare';
export type NewsletterStatusContentType = 'text' | 'media' | 'reaction';

export interface NewsletterStatusSendOptions {
    messageId?: string;
    mediaHandle?: string | number;
    mediaId?: string | number;
    parentServerId?: string | number;
    responseServerId?: string | number;
    interactionType?: NewsletterStatusInteractionType;
    aiContent?: boolean;
    statusAttribution?: boolean;
    ackTimeoutMs?: number;
    resolveServerId?: boolean;
    serverIdTimeoutMs?: number;
    transport?: string;
    backgroundColor?: string;
    font?: number;
    [key: string]: any;
}

export interface NewsletterStatusNodeInput {
    jid: string;
    message?: proto.IMessage;
    payload?: Uint8Array;
    messageId: string;
    mediaType?: NewsletterStatusMediaType;
    mediaHandle?: string | number;
    mediaId?: string | number;
    parentServerId?: string | number;
    responseServerId?: string | number;
    interactionType?: NewsletterStatusInteractionType;
    aiContent?: boolean;
}

export interface NewsletterStatusReactionNodeInput {
    jid: string;
    messageId: string;
    parentServerId: string | number;
    reaction?: string;
}

export interface NewsletterStatusRevokeNodeInput {
    jid: string;
    statusId: string | number;
}

export interface NewsletterStatusAck {
    class?: string;
    from?: string;
    id?: string;
    t?: number;
    serverId?: number;
    edit?: string;
    error?: string;
    applicationError?: number;
    backoff?: number;
    node: any;
}

export interface NewsletterStatusFetchOptions {
    count?: number;
    before?: string | number;
    after?: string | number;
    viewRole?: string;
}

export interface NewsletterAdminProfileInfo {
    id?: string;
    name?: string;
    pictureId?: string;
    pictureDirectPath?: string;
}

export interface NewsletterStatusEntry {
    id?: string;
    serverId?: number;
    t?: number;
    isSender: boolean;
    type?: string;
    edit?: string;
    mediaType?: NewsletterStatusMediaType;
    interactionType?: NewsletterStatusInteractionType;
    reaction?: string;
    adminProfile?: NewsletterAdminProfileInfo;
    paidPartnership: boolean;
    aiContent: boolean;
    editTimestamp?: number;
    originalTimestamp?: number;
    reactionCounts?: { code?: string; count?: number }[];
    viewsCount?: number;
    responsesCount?: number;
    message?: proto.Message;
    node: any;
}

export interface NewsletterStatusUpdatesFetchOptions {
    count?: number;
    since?: number;
    before?: string | number;
    after?: string | number;
}

export interface NewsletterStatusList {
    jid?: string;
    t?: number;
    statuses: NewsletterStatusEntry[];
}

export type NewsletterStatusSendResult = proto.WebMessageInfo & {
    newsletterStatusServerId?: number;
    newsletterStatusAck?: NewsletterStatusAck;
    newsletterStatusResponse?: any;
    newsletterStatusDelivered?: any;
};

export interface NewsletterStatusStanzaResult {
    key: {
        remoteJid: string;
        fromMe: true;
        id: string;
    };
    status: number;
    newsletterStatusServerId?: number;
    newsletterStatusAck?: NewsletterStatusAck;
    newsletterStatusResponse?: any;
}

export type NewsletterStatusErrorCode =
    | 'NOT_ADMIN'
    | 'MISSING_CHANNEL_STATUS_PRODUCER'
    | 'CHANNEL_STATUS_CREATION_DISABLED'
    | 'CHANNEL_NOT_ACTIVE'
    | 'METADATA_FETCH_FAILED'
    | 'METADATA_MISMATCH'
    | 'CAPABILITIES_FETCH_FAILED'
    | 'NEWSLETTER_STATUS_NOT_AUTHORIZED';

export interface NewsletterCanPostStatusResult {
    jid: string;
    canPost: boolean;
    canPostMusic: boolean;
    capabilities: string[];
    adminCapabilities: string[];
    hasProducerCapability: boolean;
    hasMusicCapability: boolean;
    isAdmin: boolean;
    role: string | null;
    state: string | null;
    channelStatusCreation: boolean | null;
    code: 'OK' | NewsletterStatusErrorCode;
    reason: string;
}

export declare const NEWSLETTER_STATUS_ERROR_CODES: Readonly<Record<string, NewsletterStatusErrorCode>>;
export declare function isNewsletterAdminRole(role?: string | null): boolean;
export declare function parseChannelStatusCreationFlag(props?: Record<string, any> | null): boolean | null;
export declare function createNewsletterStatusError(code: NewsletterStatusErrorCode, details?: Record<string, any>): Error & { code: NewsletterStatusErrorCode; data?: any; output?: any };

export declare const NEWSLETTER_SERVER_ID_MIN: number;
export declare const NEWSLETTER_SERVER_ID_MAX: number;
export declare const NEWSLETTER_STATUS_CONTENT_TYPES: Set<NewsletterStatusContentType>;
export declare const NEWSLETTER_STATUS_MEDIA_TYPES: Set<NewsletterStatusMediaType>;
export declare const NEWSLETTER_STATUS_WEB_MEDIA_TYPES: Set<NewsletterStatusMediaType>;

export declare function toNewsletterServerId(value: string | number, label?: string): string;
export declare function getNewsletterStatusMediaType(message: proto.IMessage): NewsletterStatusMediaType | undefined;
export declare function withNewsletterStatusAttribution<T extends Record<string, any>>(content: T): T;
export declare function parseNewsletterStatusAck(node: any, reference?: { jid?: string; messageId?: string }): NewsletterStatusAck;
export declare function waitForNewsletterStatusServerId(sock: any, options: {
    jid?: string;
    messageId?: string;
    timeoutMs?: number;
}): Promise<{ serverId: number; node: any } | undefined> & { cancel(): void };
export declare function buildNewsletterAdminProfileStatusMessage(message: proto.IMessage): proto.Message;
export declare function buildNewsletterStatusNode(input: NewsletterStatusNodeInput): any;
export declare function buildNewsletterStatusReactionNode(input: NewsletterStatusReactionNodeInput): any;
export declare function buildNewsletterStatusRevokeNode(input: NewsletterStatusRevokeNodeInput): any;
export declare function makeNewsletterStatusSender(sock: any, config: any): (jid: string, content: any, options?: NewsletterStatusSendOptions) => Promise<NewsletterStatusSendResult>;
export declare function makeNewsletterStatusReactionSender(sock: any): (jid: string, parentServerId: string | number, reaction?: string, options?: Pick<NewsletterStatusSendOptions, 'messageId' | 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
export declare function makeNewsletterStatusRevokeSender(sock: any): (jid: string, statusId: string | number, options?: Pick<NewsletterStatusSendOptions, 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
export declare function makeNewsletterStatusFetcher(sock: any): (jid: string, options?: NewsletterStatusFetchOptions) => Promise<NewsletterStatusList>;
export declare function parseNewsletterStatusesResponse(node: any): NewsletterStatusList;
export declare function parseNewsletterStatusUpdatesResponse(node: any): NewsletterStatusList;
export declare function makeNewsletterStatusUpdatesFetcher(sock: any): (jid: string, options?: NewsletterStatusUpdatesFetchOptions) => Promise<NewsletterStatusList>;
