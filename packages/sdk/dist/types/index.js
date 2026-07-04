"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwapOrderSchema = exports.OrderStatusSchema = exports.ChainSchema = void 0;
const zod_1 = require("zod");
exports.ChainSchema = zod_1.z.enum(['ethereum', 'stellar', 'solana']);
exports.OrderStatusSchema = zod_1.z.enum([
    'PENDING',
    'LOCKED',
    'RESOLVER_LOCKED',
    'CLAIMED',
    'SETTLED',
    'REFUNDED',
    'FAILED',
]);
exports.SwapOrderSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    sender: zod_1.z.string(),
    recipient: zod_1.z.string(),
    sourceChain: exports.ChainSchema,
    destChain: exports.ChainSchema,
    sourceAsset: zod_1.z.string(),
    destAsset: zod_1.z.string(),
    amount: zod_1.z.string(),
    destAmount: zod_1.z.string(),
    hashlock: zod_1.z.string().regex(/^0x[a-fA-F0-9]{64}$|^[a-fA-F0-9]{64}$/),
    secret: zod_1.z.string().regex(/^0x[a-fA-F0-9]{64}$|^[a-fA-F0-9]{64}$/).optional(),
    timelock: zod_1.z.number(),
    status: exports.OrderStatusSchema,
    txHashSource: zod_1.z.string().optional(),
    txHashDest: zod_1.z.string().optional(),
    txHashClaim: zod_1.z.string().optional(),
    resolverAddress: zod_1.z.string(),
    createdAt: zod_1.z.number(),
});
