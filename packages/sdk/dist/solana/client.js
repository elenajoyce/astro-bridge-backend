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
exports.SolanaHTLCClient = void 0;
const anchor = __importStar(require("@coral-xyz/anchor"));
const web3_js_1 = require("@solana/web3.js");
class SolanaHTLCClient {
    connection;
    programId;
    wallet;
    isSimulation = true;
    mockDb = new Map();
    constructor(connection, programIdStr, wallet) {
        this.connection = connection;
        if (programIdStr) {
            this.programId = new web3_js_1.PublicKey(programIdStr);
            this.isSimulation = false;
        }
        this.wallet = wallet;
    }
    async lock(orderId, recipient, hashlock, timelock, amount) {
        if (this.isSimulation) {
            console.log(`[Solana simulation] Locking ${amount} SOL for recipient ${recipient} with hashlock ${hashlock}`);
            const mockTxHash = `sim_sol_lock_${Math.random().toString(36).substring(2, 15)}`;
            this.mockDb.set(orderId, {
                orderId,
                sender: this.wallet?.publicKey.toBase58() || 'sim_sender',
                recipient,
                hashlock,
                amount,
                timelock,
                status: 'locked',
            });
            return mockTxHash;
        }
        if (!this.wallet || !this.programId) {
            throw new Error('Wallet and program ID are required for live mode');
        }
        // Live Anchor program integration code
        const provider = new anchor.AnchorProvider(this.connection, this.wallet, {});
        const program = new anchor.Program({
            version: '0.1.0',
            name: 'solana_htlc',
            instructions: [
                {
                    name: 'lockOrder',
                    accounts: [
                        { name: 'order', isMut: true, isSigner: false },
                        { name: 'sender', isMut: true, isSigner: true },
                        { name: 'recipient', isMut: false, isSigner: false },
                        { name: 'systemProgram', isMut: false, isSigner: false },
                    ],
                    args: [
                        { name: 'orderId', type: 'string' },
                        { name: 'hashlock', type: { array: ['u8', 32] } },
                        { name: 'timelock', type: 'u64' },
                        { name: 'amount', type: 'u64' },
                    ],
                },
            ],
        }, provider); // Cast to any to avoid deep typescript recursion errors
        const hashlockBytes = Array.from(Buffer.from(hashlock.replace(/^0x/, ''), 'hex'));
        const orderPda = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('order'), Buffer.from(orderId)], this.programId)[0];
        const tx = await program.methods
            .lockOrder(orderId, hashlockBytes, new anchor.BN(timelock), new anchor.BN(amount))
            .accounts({
            order: orderPda,
            sender: this.wallet.publicKey,
            recipient: new web3_js_1.PublicKey(recipient),
            systemProgram: anchor.web3.SystemProgram.programId,
        })
            .rpc();
        return tx;
    }
    async claim(orderId, secret) {
        if (this.isSimulation) {
            console.log(`[Solana simulation] Claiming order ${orderId} using secret ${secret}`);
            const order = this.mockDb.get(orderId);
            if (!order)
                throw new Error('Order not found');
            order.status = 'claimed';
            this.mockDb.set(orderId, order);
            return `sim_sol_claim_${Math.random().toString(36).substring(2, 15)}`;
        }
        if (!this.wallet || !this.programId) {
            throw new Error('Wallet and program ID are required for live mode');
        }
        const provider = new anchor.AnchorProvider(this.connection, this.wallet, {});
        const program = new anchor.Program({
            version: '0.1.0',
            name: 'solana_htlc',
            instructions: [
                {
                    name: 'claimOrder',
                    accounts: [
                        { name: 'order', isMut: true, isSigner: false },
                        { name: 'recipient', isMut: true, isSigner: true },
                    ],
                    args: [{ name: 'secret', type: { array: ['u8', 32] } }],
                },
            ],
        }, provider); // Cast to any to avoid deep typescript recursion errors
        const secretBytes = Array.from(Buffer.from(secret.replace(/^0x/, ''), 'hex'));
        const orderPda = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('order'), Buffer.from(orderId)], this.programId)[0];
        return await program.methods
            .claimOrder(secretBytes)
            .accounts({
            order: orderPda,
            recipient: this.wallet.publicKey,
        })
            .rpc();
    }
    async refund(orderId) {
        if (this.isSimulation) {
            console.log(`[Solana simulation] Refunding order ${orderId}`);
            const order = this.mockDb.get(orderId);
            if (!order)
                throw new Error('Order not found');
            order.status = 'refunded';
            this.mockDb.set(orderId, order);
            return `sim_sol_refund_${Math.random().toString(36).substring(2, 15)}`;
        }
        if (!this.wallet || !this.programId) {
            throw new Error('Wallet and program ID are required for live mode');
        }
        const provider = new anchor.AnchorProvider(this.connection, this.wallet, {});
        const program = new anchor.Program({
            version: '0.1.0',
            name: 'solana_htlc',
            instructions: [
                {
                    name: 'refundOrder',
                    accounts: [
                        { name: 'order', isMut: true, isSigner: false },
                        { name: 'sender', isMut: true, isSigner: true },
                    ],
                    args: [],
                },
            ],
        }, provider); // Cast to any to avoid deep typescript recursion errors
        const orderPda = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('order'), Buffer.from(orderId)], this.programId)[0];
        return await program.methods
            .refundOrder()
            .accounts({
            order: orderPda,
            sender: this.wallet.publicKey,
        })
            .rpc();
    }
    async getOrder(orderId) {
        if (this.isSimulation) {
            return this.mockDb.get(orderId) || null;
        }
        // live check would query program account info and decode
        return null;
    }
}
exports.SolanaHTLCClient = SolanaHTLCClient;
