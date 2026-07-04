import { ethers } from 'ethers';
export declare const HTLC_ESCROW_ABI: string[];
export declare const RESOLVER_REGISTRY_ABI: string[];
export declare class EthereumHTLCClient {
    private provider;
    private signer?;
    private escrowAddress;
    private registryAddress;
    constructor(provider: ethers.Provider, escrowAddress: string, registryAddress: string, signer?: ethers.Signer);
    private getEscrowContract;
    private getRegistryContract;
    lock(orderId: string, recipient: string, hashlock: string, timelock: number, amount: string): Promise<ethers.TransactionResponse>;
    claim(orderId: string, secret: string): Promise<ethers.TransactionResponse>;
    refund(orderId: string): Promise<ethers.TransactionResponse>;
    getOrder(orderId: string): Promise<{
        sender: any;
        recipient: any;
        amount: any;
        hashlock: any;
        timelock: number;
        status: number;
    }>;
    registerResolver(stakeAmount: string): Promise<ethers.TransactionResponse>;
    withdrawPullBalance(): Promise<ethers.TransactionResponse>;
    getPullBalance(address: string): Promise<string>;
}
