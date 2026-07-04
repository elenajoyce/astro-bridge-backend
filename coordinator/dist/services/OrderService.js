"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const sdk_1 = require("@astro-bridge/sdk");
const crypto = __importStar(require("crypto"));
class OrderService {
    persistence;
    quoteService;
    constructor(persistence, quoteService) {
        this.persistence = persistence;
        this.quoteService = quoteService;
    }
    async createOrder(params) {
        if (!(0, sdk_1.isValidRoute)(params.sourceChain, params.sourceAsset, params.destChain, params.destAsset)) {
            throw new Error('Invalid cross-chain swap asset route');
        }
        const quote = await this.quoteService.getQuote(params.sourceChain, params.destChain, params.sourceAsset, params.destAsset, params.amount);
        const timelock = Math.floor(Date.now() / 1000) + 86400; // 24 hours timelock on source
        const order = {
            id: crypto.randomUUID(),
            sender: params.sender,
            recipient: params.recipient,
            sourceChain: params.sourceChain,
            destChain: params.destChain,
            sourceAsset: params.sourceAsset,
            destAsset: params.destAsset,
            amount: params.amount,
            destAmount: quote.destAmount,
            hashlock: params.hashlock.toLowerCase(),
            timelock,
            status: 'PENDING',
            resolverAddress: quote.resolverAddress,
            createdAt: Math.floor(Date.now() / 1000),
        };
        await this.persistence.createOrder(order);
        return order;
    }
    async getOrder(id) {
        return await this.persistence.getOrder(id);
    }
    async getOrders() {
        return await this.persistence.getOrders();
    }
    async updateOrderState(id, nextStatus, txHashField, txHashValue) {
        const order = await this.persistence.getOrder(id);
        if (!order) {
            throw new Error(`Order ${id} not found`);
        }
        // Transition state via state machine validator
        const updatedOrder = sdk_1.OrderStateMachine.transition(order, nextStatus);
        await this.persistence.updateOrderStatus(id, nextStatus, txHashField, txHashValue);
        return {
            ...updatedOrder,
            [txHashField || '']: txHashValue,
        };
    }
    async lockSource(id, txHash) {
        return await this.updateOrderState(id, 'LOCKED', 'txHashSource', txHash);
    }
    async lockDestination(id, txHash) {
        return await this.updateOrderState(id, 'RESOLVER_LOCKED', 'txHashDest', txHash);
    }
    async claimDestination(id, txHash, secret) {
        await this.persistence.storeSecret(id, secret);
        await this.persistence.query('UPDATE orders SET secret = ? WHERE id = ?', [secret, id]);
        return await this.updateOrderState(id, 'CLAIMED', 'txHashClaim', txHash);
    }
    async settleSource(id, txHash) {
        return await this.updateOrderState(id, 'SETTLED', 'txHashSource', txHash); // or just final state
    }
    async refund(id) {
        return await this.updateOrderState(id, 'REFUNDED');
    }
}
exports.OrderService = OrderService;
