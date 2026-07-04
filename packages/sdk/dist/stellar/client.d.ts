import { Account, Keypair } from 'stellar-sdk';
export declare class StellarHTLCClient {
    private rpcServer;
    private networkPassphrase;
    private htlcContractId;
    private registryContractId;
    private keypair?;
    constructor(rpcUrl: string, networkPassphrase: string, htlcContractId: string, registryContractId: string, keypair?: Keypair);
    getAccount(publicKey: string): Promise<Account>;
    lock(orderId: string, recipient: string, hashlock: string, timelock: number, amount: string): Promise<string>;
    claim(orderId: string, secret: string): Promise<string>;
    refund(orderId: string): Promise<string>;
    getOrder(orderId: string): Promise<any>;
    private submitTransaction;
    private fetchSequenceNumber;
}
