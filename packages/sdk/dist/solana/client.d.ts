import * as anchor from '@coral-xyz/anchor';
import { Connection, TransactionSignature } from '@solana/web3.js';
export interface SolanaOrder {
    orderId: string;
    sender: string;
    recipient: string;
    hashlock: string;
    amount: string;
    timelock: number;
    status: 'locked' | 'claimed' | 'refunded';
}
export declare class SolanaHTLCClient {
    private connection;
    private programId?;
    private wallet?;
    private isSimulation;
    private mockDb;
    constructor(connection: Connection, programIdStr?: string, wallet?: anchor.Wallet);
    lock(orderId: string, recipient: string, hashlock: string, timelock: number, amount: string): Promise<TransactionSignature | string>;
    claim(orderId: string, secret: string): Promise<TransactionSignature | string>;
    refund(orderId: string): Promise<TransactionSignature | string>;
    getOrder(orderId: string): Promise<SolanaOrder | null>;
}
