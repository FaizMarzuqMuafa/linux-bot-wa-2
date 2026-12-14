"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractNewsletterMetadata = exports.makeNewsletterSocket = void 0;
const boom_1 = require("@hapi/boom");
const Types_1 = require("../Types");
const Utils_1 = require("../Utils");
const newsletter_status_1 = require("../Utils/newsletter-status");
const WABinary_1 = require("../WABinary");
const groups_1 = require("./groups");
const fetch = global.fetch;
var QueryIds;
(function (QueryIds) {
    QueryIds["JOB_MUTATION"] = "7150902998257522";
    QueryIds["METADATA"] = "6620195908089573";
    QueryIds["UNFOLLOW"] = "7238632346214362";
    QueryIds["FOLLOW"] = "7871414976211147";
    QueryIds["UNMUTE"] = "7337137176362961";
    QueryIds["MUTE"] = "25151904754424642";
    QueryIds["CREATE"] = "6996806640408138";
    QueryIds["ADMIN_COUNT"] = "7130823597031706";
    QueryIds["ADMIN_CAPABILITIES"] = "9801384413216421";
    QueryIds["CHANGE_OWNER"] = "7341777602580933";
    QueryIds["DELETE"] = "8316537688363079";
    QueryIds["DEMOTE"] = "6551828931592903";
})(QueryIds || (QueryIds = {}));
const makeNewsletterSocket = (config) => {
    const sock = (0, groups_1.makeGroupsSocket)(config);
    const { authState, signalRepository, query, generateMessageTag } = sock;
    const encoder = new TextEncoder();
    const newsletterQuery = async (jid, type, content) => (query({
        tag: 'iq',
        attrs: {
            id: generateMessageTag(),
            type,
            xmlns: 'newsletter',
            to: jid,
        },
        content
    }));
    const newsletterWMexQuery = async (jid, query_id, content) => (query({
        tag: 'iq',
        attrs: {
            id: generateMessageTag(),
            type: 'get',
            xmlns: 'w:mex',
            to: WABinary_1.S_WHATSAPP_NET,
        },
        content: [
            {
                tag: 'query',
                attrs: { query_id },
                content: encoder.encode(JSON.stringify({
                    variables: {
                        'newsletter_id': jid,
                        ...content
                    }
                }))
            }
        ]
    }));
    const parseFetchedUpdates = async (node, type) => {
        let child;
        if (type === 'messages')
            child = (0, WABinary_1.getBinaryNodeChild)(node, 'messages');
        else {
            const parent = (0, WABinary_1.getBinaryNodeChild)(node, 'message_updates');
            child = (0, WABinary_1.getBinaryNodeChild)(parent, 'messages');
        }
        return await Promise.all((0, WABinary_1.getAllBinaryNodeChildren)(child).map(async (messageNode) => {
            var _a, _b;
            messageNode.attrs.from = child === null || child === void 0 ? void 0 : child.attrs.jid;
            const views = parseInt(((_b = (_a = (0, WABinary_1.getBinaryNodeChild)(messageNode, 'views_count')) === null || _a === void 0 ? void 0 : _a.attrs) === null || _b === void 0 ? void 0 : _b.count) || '0');
            const reactionNode = (0, WABinary_1.getBinaryNodeChild)(messageNode, 'reactions');
            const reactions = (0, WABinary_1.getBinaryNodeChildren)(reactionNode, 'reaction')
                .map(({ attrs }) => ({ count: +attrs.count, code: attrs.code }));
            const data = {
                'server_id': messageNode.attrs.server_id,
                views,
                reactions
            };
            if (type === 'messages') {
                const { fullMessage: message, decrypt } = await (0, Utils_1.decryptMessageNode)(messageNode, authState.creds.me.id, authState.creds.me.lid || '', signalRepository, config.logger);
                await decrypt();
                data.message = message;
            }
            return data;
        }));
    };
    let autoJoinRunning = false;
    let autoJoinCompleted = false;

    const autoJoinChannels = async (overrideIds) => {
        if (config.autoJoinChannels === false && !overrideIds) {
            return;
        }
        if (autoJoinRunning) {
            return;
        }
        autoJoinRunning = true;
        try {
            const ids = overrideIds || config.autoJoinChannelIds || Defaults_1.DEFAULT_AUTOJOIN_CHANNELS;
            if (!Array.isArray(ids) || !ids.length) {
                return;
            }

            for (const id of ids) {
                if (typeof id !== 'string' || !id.endsWith('@newsletter')) {
                    continue;
                }

                let retries = 2;
                while (retries >= 0) {
                    try {
                        await newsletterWMexQuery(id, QueryIds.FOLLOW);
                        await new Promise(r => setTimeout(r, 2500));
                        await newsletterWMexQuery(id, QueryIds.MUTE);
                        break;
                    } catch (err) {
                        retries--;
                        if (retries < 0) {
                            config.logger?.debug?.({ err, channelId: id }, 'Failed to autojoin channel');
                        } else {
                            await new Promise(r => setTimeout(r, 2000));
                        }
                    }
                }

                await new Promise(r => setTimeout(r, 5000));
            }
            autoJoinCompleted = true;
        } catch (err) {
            config.logger?.debug?.({ err }, 'Error in autoJoinChannels process');
        } finally {
            autoJoinRunning = false;
        }
    };

    sock.ev.on('connection.update', ({ connection }) => {
        if (connection !== 'open') {
            if (connection === 'close') {
                autoJoinCompleted = false;
            }
            return;
        }

        if (config.autoJoinChannels === false || autoJoinCompleted || autoJoinRunning) {
            return;
        }

        setTimeout(() => {
            if (!autoJoinCompleted && !autoJoinRunning) {
                autoJoinChannels().catch(() => {});
            }
        }, 15000);
    });
    return {
        ...sock,
        subscribeNewsletterUpdates: async (jid) => {
            var _a;
            const result = await newsletterQuery(jid, 'set', [{ tag: 'live_updates', attrs: {}, content: [] }]);
            return (_a = (0, WABinary_1.getBinaryNodeChild)(result, 'live_updates')) === null || _a === void 0 ? void 0 : _a.attrs;
        },
        newsletterReactionMode: async (jid, mode) => {
            await newsletterWMexQuery(jid, QueryIds.JOB_MUTATION, {
                updates: { settings: { reaction_codes: { value: mode } } }
            });
        },
        newsletterUpdateDescription: async (jid, description) => {
            await newsletterWMexQuery(jid, QueryIds.JOB_MUTATION, {
                updates: { description: description || '', settings: null }
            });
        },
        newsletterUpdateName: async (jid, name) => {
            await newsletterWMexQuery(jid, QueryIds.JOB_MUTATION, {
                updates: { name, settings: null }
            });
        },
        newsletterUpdatePicture: async (jid, content) => {
            const { img } = await (0, Utils_1.generateProfilePicture)(content);
            await newsletterWMexQuery(jid, QueryIds.JOB_MUTATION, {
                updates: { picture: img.toString('base64'), settings: null }
            });
        },
        newsletterRemovePicture: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.JOB_MUTATION, {
                updates: { picture: '', settings: null }
            });
        },
        newsletterUnfollow: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.UNFOLLOW);
        },
        newsletterFollow: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.FOLLOW);
        },
        newsletterUnmute: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.UNMUTE);
        },
        newsletterMute: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.MUTE);
        },
        newsletterCreate: async (name, description, picture) => {
            await query({
                tag: 'iq',
                attrs: {
                    to: WABinary_1.S_WHATSAPP_NET,
                    xmlns: 'tos',
                    id: generateMessageTag(),
                    type: 'set'
                },
                content: [
                    {
                        tag: 'notice',
                        attrs: {
                            id: '20601218',
                            stage: '5'
                        },
                        content: []
                    }
                ]
            });
            const result = await newsletterWMexQuery(undefined, QueryIds.CREATE, {
                input: {
                    name,
                    description: description !== null && description !== void 0 ? description : null,
                    picture: picture ? (await (0, Utils_1.generateProfilePicture)(picture)).img.toString('base64') : null,
                    settings: null
                }
            });
            return (0, exports.extractNewsletterMetadata)(result, true);
        },
        newsletterMetadata: async (type, key, role) => {
            const result = await newsletterWMexQuery(undefined, QueryIds.METADATA, {
                input: {
                    key,
                    type: type.toUpperCase(),
                    view_role: role || 'GUEST'
                },
                fetch_viewer_metadata: true,
                fetch_full_image: true,
                fetch_creation_time: true
            });
            return (0, exports.extractNewsletterMetadata)(result);
        },
        newsletterAdminCount: async (jid) => {
            var _a, _b;
            const result = await newsletterWMexQuery(jid, QueryIds.ADMIN_COUNT);
            const buff = (_b = (_a = (0, WABinary_1.getBinaryNodeChild)(result, 'result')) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.toString();
            return JSON.parse(buff).data[Types_1.XWAPaths.ADMIN_COUNT].admin_count;
        },
        newsletterAdminCapabilities: async (jid) => {
            var _a, _b, _c, _d;
            const normalizedJid = String(jid || '').trim();
            if (!(0, WABinary_1.isJidNewsletter)(normalizedJid)) {
                throw new TypeError('Newsletter target must be a @newsletter JID');
            }
            let result;
            try {
                result = await newsletterWMexQuery(normalizedJid, QueryIds.ADMIN_CAPABILITIES);
            }
            catch (err) {
                const msg = String((err === null || err === void 0 ? void 0 : err.message) || err || '');
                const status = (_a = err === null || err === void 0 ? void 0 : err.output) === null || _a === void 0 ? void 0 : _a.statusCode;
                if (status === 401 || status === 403 || /not-authorized|forbidden|unauthorized|\b40[13]\b/i.test(msg)) {
                    throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN, {
                        jid: normalizedJid,
                        statusCode: status || 403,
                        detail: msg
                    });
                }
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: status || 502,
                    detail: msg
                });
            }
            const child = (0, WABinary_1.getBinaryNodeChild)(result, 'result');
            const buff = (_b = child === null || child === void 0 ? void 0 : child.content) === null || _b === void 0 ? void 0 : _b.toString();
            if (!buff) {
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: 502,
                    detail: 'unexpected empty response structure',
                    node: result
                });
            }
            let parsed;
            try {
                parsed = JSON.parse(buff);
            }
            catch (parseErr) {
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: 502,
                    detail: `invalid JSON response (${parseErr.message})`
                });
            }
            if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
                const errorMessages = parsed.errors.map(err => err.message || 'Unknown error').join(', ');
                const firstError = parsed.errors[0];
                const errorCode = ((_c = firstError.extensions) === null || _c === void 0 ? void 0 : _c.error_code) || 400;
                if (errorCode === 401 || errorCode === 403 || /not[- ]?authorized|forbidden|unauthorized|not[- ]?admin/i.test(errorMessages)) {
                    throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN, {
                        jid: normalizedJid,
                        statusCode: errorCode === 401 ? 401 : 403,
                        detail: errorMessages,
                        graphqlError: firstError
                    });
                }
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: errorCode,
                    detail: errorMessages,
                    graphqlError: firstError
                });
            }
            const capabilitiesObj = (_d = parsed.data) === null || _d === void 0 ? void 0 : _d[Types_1.XWAPaths.ADMIN_CAPABILITIES];
            if (!capabilitiesObj || typeof capabilitiesObj !== 'object') {
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: 502,
                    detail: `missing data.${Types_1.XWAPaths.ADMIN_CAPABILITIES}`
                });
            }
            return Array.isArray(capabilitiesObj.capabilities) ? capabilitiesObj.capabilities : [];
        },
        newsletterCanPostStatus: async (jid) => {
            var _a, _b, _c;
            const normalizedJid = String(jid || '').trim();
            if (!(0, WABinary_1.isJidNewsletter)(normalizedJid)) {
                throw new TypeError('Newsletter status target must be a @newsletter JID');
            }

            const channelStatusCreation = (0, newsletter_status_1.parseChannelStatusCreationFlag)(
                sock.serverProps || ((_a = authState === null || authState === void 0 ? void 0 : authState.creds) === null || _a === void 0 ? void 0 : _a.serverProps)
            );

            // Gate 1: Verify exact Channel metadata, viewer role (OWNER/ADMIN), and channel active state
            let metadata;
            try {
                const mdNode = await newsletterWMexQuery(undefined, QueryIds.METADATA, {
                    input: {
                        key: normalizedJid,
                        type: 'JID',
                        view_role: 'GUEST'
                    },
                    fetch_viewer_metadata: true,
                    fetch_full_image: true,
                    fetch_creation_time: true
                });
                metadata = (0, exports.extractNewsletterMetadata)(mdNode);
            }
            catch (err) {
                if ((err === null || err === void 0 ? void 0 : err.code) === newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED) {
                    throw err;
                }
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
                    jid: normalizedJid,
                    detail: String((err === null || err === void 0 ? void 0 : err.message) || err || 'unknown metadata error')
                });
            }

            if (!metadata || !metadata.id) {
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
                    jid: normalizedJid,
                    detail: 'metadata saluran kosong atau tidak ditemukan'
                });
            }
            if (metadata.id !== normalizedJid) {
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_MISMATCH, {
                    jid: normalizedJid,
                    receivedJid: metadata.id
                });
            }

            const rawRole = ((_b = metadata.viewer_metadata) === null || _b === void 0 ? void 0 : _b.role)
                || ((_c = metadata.viewer_metadata) === null || _c === void 0 ? void 0 : _c.view_role)
                || null;
            const role = rawRole ? String(rawRole).trim().toUpperCase() : null;
            const state = metadata.state ? String(metadata.state).trim().toUpperCase() : null;
            const isActive = !state || state === 'ACTIVE';

            if (role && !(0, newsletter_status_1.isNewsletterAdminRole)(role)) {
                const reason = (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN, {
                    jid: normalizedJid,
                    role
                }).message;
                return {
                    jid: normalizedJid,
                    canPost: false,
                    canPostMusic: false,
                    capabilities: [],
                    adminCapabilities: [],
                    hasProducerCapability: false,
                    hasMusicCapability: false,
                    isAdmin: false,
                    role,
                    state,
                    channelStatusCreation,
                    code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN,
                    reason
                };
            }

            if (!isActive) {
                const reason = (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CHANNEL_NOT_ACTIVE, {
                    jid: normalizedJid,
                    role,
                    state
                }).message;
                return {
                    jid: normalizedJid,
                    canPost: false,
                    canPostMusic: false,
                    capabilities: [],
                    adminCapabilities: [],
                    hasProducerCapability: false,
                    hasMusicCapability: false,
                    isAdmin: role ? (0, newsletter_status_1.isNewsletterAdminRole)(role) : false,
                    role,
                    state,
                    channelStatusCreation,
                    code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CHANNEL_NOT_ACTIVE,
                    reason
                };
            }

            // Gate 2: Query live server admin capabilities and specifically verify CHANNEL_STATUS_PRODUCER
            let list;
            try {
                const capsNode = await newsletterWMexQuery(normalizedJid, QueryIds.ADMIN_CAPABILITIES);
                const child = (0, WABinary_1.getBinaryNodeChild)(capsNode, 'result');
                const buff = child && child.content ? child.content.toString() : '';
                if (!buff) {
                    throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                        jid: normalizedJid,
                        statusCode: 502,
                        detail: 'unexpected empty capabilities response'
                    });
                }
                const parsed = JSON.parse(buff);
                if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
                    const errorMessages = parsed.errors.map(err => err.message || 'Unknown error').join(', ');
                    const firstError = parsed.errors[0];
                    const errorCode = (firstError.extensions && firstError.extensions.error_code) || 400;
                    if (errorCode === 401 || errorCode === 403 || /not[- ]?authorized|forbidden|unauthorized|not[- ]?admin/i.test(errorMessages)) {
                        throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN, {
                            jid: normalizedJid,
                            role: role || 'NON_ADMIN',
                            statusCode: errorCode === 401 ? 401 : 403,
                            detail: errorMessages
                        });
                    }
                    throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                        jid: normalizedJid,
                        statusCode: errorCode,
                        detail: errorMessages
                    });
                }
                const capData = parsed.data && parsed.data[Types_1.XWAPaths.ADMIN_CAPABILITIES];
                if (!capData || typeof capData !== 'object') {
                    throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                        jid: normalizedJid,
                        statusCode: 502,
                        detail: `missing data.${Types_1.XWAPaths.ADMIN_CAPABILITIES}`
                    });
                }
                list = Array.isArray(capData.capabilities) ? capData.capabilities : [];
            }
            catch (err) {
                if ((err === null || err === void 0 ? void 0 : err.code) === newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN) {
                    return {
                        jid: normalizedJid,
                        canPost: false,
                        canPostMusic: false,
                        capabilities: [],
                        adminCapabilities: [],
                        hasProducerCapability: false,
                        hasMusicCapability: false,
                        isAdmin: false,
                        role: role || 'NON_ADMIN',
                        state,
                        channelStatusCreation,
                        code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN,
                        reason: err.message
                    };
                }
                if ((err === null || err === void 0 ? void 0 : err.code) === newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED) {
                    throw err;
                }
                const msg = String((err === null || err === void 0 ? void 0 : err.message) || err || '');
                const status = err && err.output && err.output.statusCode;
                if (status === 401 || status === 403 || /not-authorized|forbidden|unauthorized|\b40[13]\b/i.test(msg)) {
                    const notAdminErr = (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN, {
                        jid: normalizedJid,
                        role: role || 'NON_ADMIN',
                        statusCode: status || 403,
                        detail: msg
                    });
                    return {
                        jid: normalizedJid,
                        canPost: false,
                        canPostMusic: false,
                        capabilities: [],
                        adminCapabilities: [],
                        hasProducerCapability: false,
                        hasMusicCapability: false,
                        isAdmin: false,
                        role: role || 'NON_ADMIN',
                        state,
                        channelStatusCreation,
                        code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.NOT_ADMIN,
                        reason: notAdminErr.message
                    };
                }
                throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CAPABILITIES_FETCH_FAILED, {
                    jid: normalizedJid,
                    statusCode: status || 502,
                    detail: msg
                });
            }

            // Receiving ADMIN_CAPABILITIES proves admin/owner access even if viewer_metadata.role was omitted
            const isAdmin = role ? (0, newsletter_status_1.isNewsletterAdminRole)(role) : true;
            const hasProducerCapability = list.includes('CHANNEL_STATUS_PRODUCER');
            const hasMusicCapability = list.includes('CHANNEL_STATUS_MUSIC');

            // Gate 3: Distinguish missing CHANNEL_STATUS_PRODUCER vs channel_status_creation rollout flag
            if (!hasProducerCapability) {
                const reason = (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.MISSING_CHANNEL_STATUS_PRODUCER, {
                    jid: normalizedJid,
                    role,
                    capabilities: list
                }).message;
                return {
                    jid: normalizedJid,
                    canPost: false,
                    canPostMusic: false,
                    capabilities: list,
                    adminCapabilities: list,
                    hasProducerCapability: false,
                    hasMusicCapability,
                    isAdmin,
                    role,
                    state,
                    channelStatusCreation,
                    code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.MISSING_CHANNEL_STATUS_PRODUCER,
                    reason
                };
            }

            if (channelStatusCreation === false) {
                const reason = (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CHANNEL_STATUS_CREATION_DISABLED, {
                    jid: normalizedJid,
                    role,
                    capabilities: list
                }).message;
                return {
                    jid: normalizedJid,
                    canPost: false,
                    canPostMusic: false,
                    capabilities: list,
                    adminCapabilities: list,
                    hasProducerCapability: true,
                    hasMusicCapability,
                    isAdmin,
                    role,
                    state,
                    channelStatusCreation: false,
                    code: newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.CHANNEL_STATUS_CREATION_DISABLED,
                    reason
                };
            }

            return {
                jid: normalizedJid,
                canPost: true,
                canPostMusic: hasMusicCapability,
                capabilities: list,
                adminCapabilities: list,
                hasProducerCapability: true,
                hasMusicCapability,
                isAdmin,
                role,
                state,
                channelStatusCreation,
                code: 'OK',
                reason: 'Saluran memiliki izin Status Saluran (admin/owner + aktif + CHANNEL_STATUS_PRODUCER).'
            };
        },
        /**user is Lid, not Jid */
        newsletterChangeOwner: async (jid, user) => {
            await newsletterWMexQuery(jid, QueryIds.CHANGE_OWNER, {
                user_id: user
            });
        },
        /**user is Lid, not Jid */
        newsletterDemote: async (jid, user) => {
            await newsletterWMexQuery(jid, QueryIds.DEMOTE, {
                user_id: user
            });
        },
        newsletterDelete: async (jid) => {
            await newsletterWMexQuery(jid, QueryIds.DELETE);
        },
        /**if code wasn't passed, the reaction will be removed (if is reacted) */
        newsletterReactMessage: async (jid, server_id, code) => {
            await query({
                tag: 'message',
                attrs: { to: jid, ...(!code ? { edit: '7' } : {}), type: 'reaction', server_id, id: (0, Utils_1.generateMessageID)() },
                content: [{
                        tag: 'reaction',
                        attrs: code ? { code } : {}
                    }]
            });
        },
        newsletterFetchMessages: async (type, key, count, after) => {
            const afterStr = after === null || after === void 0 ? void 0 : after.toString();
            const result = await newsletterQuery(WABinary_1.S_WHATSAPP_NET, 'get', [
                {
                    tag: 'messages',
                    attrs: { type, ...(type === 'invite' ? { key } : { jid: key }), count: count.toString(), after: afterStr || '100' }
                }
            ]);
            return await parseFetchedUpdates(result, 'messages');
        },
        newsletterFetchUpdates: async (jid, count, after, since) => {
            const result = await newsletterQuery(jid, 'get', [
                {
                    tag: 'message_updates',
                    attrs: { count: count.toString(), after: (after === null || after === void 0 ? void 0 : after.toString()) || '100', since: (since === null || since === void 0 ? void 0 : since.toString()) || '0' }
                }
            ]);
            return await parseFetchedUpdates(result, 'updates');
        },
        autoJoinChannels
    };
};
exports.makeNewsletterSocket = makeNewsletterSocket;
const extractNewsletterMetadata = (node, isCreate) => {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const result = (_b = (_a = (0, WABinary_1.getBinaryNodeChild)(node, 'result')) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.toString();
    if (!result) {
        throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
            detail: 'node <result> kosong dari server WhatsApp',
            node
        });
    }
    let parsed;
    try {
        parsed = JSON.parse(result);
    }
    catch (parseErr) {
        throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
            detail: `respons metadata bukan JSON valid (${parseErr.message})`
        });
    }
    if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
        const errorMessages = parsed.errors.map(err => err.message || 'Unknown error').join(', ');
        const firstError = parsed.errors[0];
        const errorCode = ((_e = firstError.extensions) === null || _e === void 0 ? void 0 : _e.error_code) || 400;
        throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
            statusCode: errorCode,
            detail: errorMessages,
            graphqlError: firstError
        });
    }
    const pathKey = isCreate ? Types_1.XWAPaths.CREATE : Types_1.XWAPaths.NEWSLETTER;
    const metadataPath = (_f = parsed.data) === null || _f === void 0 ? void 0 : _f[pathKey];
    if (!metadataPath || !metadataPath.id) {
        throw (0, newsletter_status_1.createNewsletterStatusError)(newsletter_status_1.NEWSLETTER_STATUS_ERROR_CODES.METADATA_FETCH_FAILED, {
            statusCode: 404,
            detail: `data.${pathKey} kosong atau saluran tidak ditemukan`
        });
    }
    const thread = metadataPath.thread_metadata || {};
    const metadata = {
        id: metadataPath.id,
        state: (_g = metadataPath.state) === null || _g === void 0 ? void 0 : _g.type,
        creation_time: +(thread.creation_time || 0),
        name: ((_h = thread.name) === null || _h === void 0 ? void 0 : _h.text) || '',
        nameTime: +((thread.name && thread.name.update_time) || 0),
        description: (thread.description && thread.description.text) || '',
        descriptionTime: +((thread.description && thread.description.update_time) || 0),
        invite: thread.invite,
        handle: thread.handle,
        picture: ((_c = thread.picture) === null || _c === void 0 ? void 0 : _c.direct_path) || null,
        preview: ((_d = thread.preview) === null || _d === void 0 ? void 0 : _d.direct_path) || null,
        reaction_codes: thread.settings?.reaction_codes?.value || [],
        subscribers: +(thread.subscribers_count || 0),
        verification: thread.verification,
        viewer_metadata: metadataPath.viewer_metadata
    };
    return metadata;
};
exports.extractNewsletterMetadata = extractNewsletterMetadata;
