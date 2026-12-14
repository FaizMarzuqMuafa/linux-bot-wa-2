"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeUSyncSocket = void 0;
const boom_1 = require("@hapi/boom");
const WABinary_1 = require("../WABinary");
const WAUSync_1 = require("../WAUSync");
const socket_1 = require("./socket");
const makeUSyncSocket = (config) => {
    const sock = (0, socket_1.makeSocket)(config);
    const { generateMessageTag, query, } = sock;
    const executeUSyncQuery = async (usyncQuery) => {
        if (usyncQuery.protocols.length === 0) {
            throw new boom_1.Boom('USyncQuery must have at least one protocol');
        }
        // todo: validate users, throw WARNING on no valid users
        // variable below has only validated users
        const validUsers = usyncQuery.users;
        const userNodes = validUsers.map((user) => {
            return {
                tag: 'user',
                attrs: {
                    jid: !user.phone ? user.id : undefined,
                },
                content: usyncQuery.protocols
                    .map((a) => a.getUserElement(user))
                    .filter(a => a !== null)
            };
        });
        const listNode = {
            tag: 'list',
            attrs: {},
            content: userNodes
        };
        const queryNode = {
            tag: 'query',
            attrs: {},
            content: usyncQuery.protocols.map((a) => a.getQueryElement())
        };
        const iq = {
            tag: 'iq',
            attrs: {
                to: WABinary_1.S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'usync',
            },
            content: [
                {
                    tag: 'usync',
                    attrs: {
                        context: usyncQuery.context,
                        mode: usyncQuery.mode,
                        sid: generateMessageTag(),
                        last: 'true',
                        index: '0',
                    },
                    content: [
                        queryNode,
                        listNode
                    ]
                }
            ],
        };
        const result = await query(iq);
        return usyncQuery.parseUSyncQueryResult(result);
    };
    /**
     * Ambil pasangan PN -> LID dari server lewat USync (protokol LID).
     * Sengaja TIDAK dipasang otomatis ke lidMapping karena mengubah cara sesi Signal diberi kunci
     * (PN -> LID). Aktifkan dengan opsi config `enableLidUsyncLookup: true`.
     */
    const pnFromLIDUSync = async (jids) => {
        var _a;
        const usyncQuery = new WAUSync_1.USyncQuery().withLIDProtocol().withContext('background');
        for (const jid of jids) {
            if ((0, WABinary_1.isLidUser)(jid)) {
                (_a = config.logger) === null || _a === void 0 ? void 0 : _a.warn('LID user found in LID fetch call');
                continue;
            }
            usyncQuery.withUser(new WAUSync_1.USyncUser().withId(jid));
        }
        if (usyncQuery.users.length === 0) {
            return [];
        }
        try {
            const results = await executeUSyncQuery(usyncQuery);
            if (results) {
                return results.list.filter(a => !!a.lid).map(({ lid, id }) => ({ pn: id, lid: lid }));
            }
        }
        catch (error) {
            (_a = config.logger) === null || _a === void 0 ? void 0 : _a.warn({ error }, 'USync LID lookup failed');
        }
        return [];
    };
    if (config.enableLidUsyncLookup && sock.signalRepository && sock.signalRepository.lidMapping) {
        sock.signalRepository.lidMapping.pnToLIDFunc = pnFromLIDUSync;
    }
    return {
        ...sock,
        executeUSyncQuery,
        pnFromLIDUSync,
    };
};
exports.makeUSyncSocket = makeUSyncSocket;
