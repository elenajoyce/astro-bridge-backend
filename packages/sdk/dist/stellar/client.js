"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StellarHTLCClient = void 0;
const stellar_sdk_1 = require("stellar-sdk");
class StellarHTLCClient {
    rpcServer;
    networkPassphrase;
    htlcContractId;
    registryContractId;
    keypair;
    constructor(rpcUrl, networkPassphrase, htlcContractId, registryContractId, keypair) {
        this.rpcServer = new stellar_sdk_1.rpc.Server(rpcUrl);
        this.networkPassphrase = networkPassphrase;
        this.htlcContractId = htlcContractId;
        this.registryContractId = registryContractId;
        this.keypair = keypair;
    }
    async getAccount(publicKey) {
        return await this.rpcServer.getAccount(publicKey);
    }
    async lock(orderId, recipient, hashlock, timelock, amount // stroops i128
    ) {
        if (!this.keypair)
            throw new Error('Keypair required to write');
        const contract = new stellar_sdk_1.Contract(this.htlcContractId);
        const orderIdBytes = Buffer.from(orderId, 'utf-8');
        const hashlockBytes = Buffer.from(hashlock.replace(/^0x/, ''), 'hex');
        // Construct ScVal for i128 correctly
        const value = BigInt(amount);
        const loVal = value & 0xffffffffffffffffn;
        const hiVal = value >> 64n;
        const parts = new stellar_sdk_1.xdr.Int128Parts({
            lo: stellar_sdk_1.xdr.Uint64.fromString(loVal.toString()),
            hi: stellar_sdk_1.xdr.Int64.fromString(hiVal.toString()),
        });
        const amountScVal = stellar_sdk_1.xdr.ScVal.scvI128(parts);
        const callArgs = [
            stellar_sdk_1.xdr.ScVal.scvBytes(orderIdBytes),
            new stellar_sdk_1.Address(recipient).toScVal(),
            stellar_sdk_1.xdr.ScVal.scvBytes(hashlockBytes),
            stellar_sdk_1.xdr.ScVal.scvU64(stellar_sdk_1.xdr.Uint64.fromString(timelock.toString())),
            amountScVal,
        ];
        const operation = contract.call('lock', ...callArgs);
        return await this.submitTransaction(operation);
    }
    async claim(orderId, secret) {
        if (!this.keypair)
            throw new Error('Keypair required to write');
        const contract = new stellar_sdk_1.Contract(this.htlcContractId);
        const orderIdBytes = Buffer.from(orderId, 'utf-8');
        const secretBytes = Buffer.from(secret.replace(/^0x/, ''), 'hex');
        const operation = contract.call('claim', stellar_sdk_1.xdr.ScVal.scvBytes(orderIdBytes), stellar_sdk_1.xdr.ScVal.scvBytes(secretBytes));
        return await this.submitTransaction(operation);
    }
    async refund(orderId) {
        if (!this.keypair)
            throw new Error('Keypair required to write');
        const contract = new stellar_sdk_1.Contract(this.htlcContractId);
        const orderIdBytes = Buffer.from(orderId, 'utf-8');
        const operation = contract.call('refund', stellar_sdk_1.xdr.ScVal.scvBytes(orderIdBytes));
        return await this.submitTransaction(operation);
    }
    async getOrder(orderId) {
        const contract = new stellar_sdk_1.Contract(this.htlcContractId);
        const orderIdBytes = Buffer.from(orderId, 'utf-8');
        const account = new stellar_sdk_1.Account('G'.padEnd(56, 'A'), '1');
        const tx = new stellar_sdk_1.TransactionBuilder(account, {
            fee: '100',
            networkPassphrase: this.networkPassphrase,
        })
            .addOperation(contract.call('get_order', stellar_sdk_1.xdr.ScVal.scvBytes(orderIdBytes)))
            .setTimeout(30)
            .build();
        const simRes = await this.rpcServer.simulateTransaction(tx);
        if (stellar_sdk_1.rpc.Api.isSimulationSuccess(simRes)) {
            const resultVal = simRes.result?.retval;
            if (!resultVal || resultVal.switch() === stellar_sdk_1.xdr.ScValType.scvVoid()) {
                return null;
            }
            return resultVal;
        }
        throw new Error('Simulation failed or order not found');
    }
    async submitTransaction(operation) {
        if (!this.keypair)
            throw new Error('Keypair required');
        const sourcePubkey = this.keypair.publicKey();
        const sequence = await this.fetchSequenceNumber(sourcePubkey);
        const account = new stellar_sdk_1.Account(sourcePubkey, sequence);
        const tx = new stellar_sdk_1.TransactionBuilder(account, {
            fee: '10000',
            networkPassphrase: this.networkPassphrase,
        })
            .addOperation(operation)
            .setTimeout(30)
            .build();
        const preparedTx = await this.rpcServer.prepareTransaction(tx);
        preparedTx.sign(this.keypair);
        const result = await this.rpcServer.sendTransaction(preparedTx);
        if (result.status === 'ERROR') {
            throw new Error(`Transaction failed: ${JSON.stringify(result.errorResult)}`);
        }
        let status = result.status;
        const txHash = result.hash;
        let retries = 10;
        while (status === 'PENDING' && retries > 0) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            const statusRes = await this.rpcServer.getTransaction(txHash);
            status = statusRes.status;
            if (status === 'SUCCESS') {
                return txHash;
            }
            if (status === 'FAILED') {
                throw new Error(`Transaction execution failed: ${JSON.stringify(statusRes.resultXdr || statusRes)}`);
            }
            retries--;
        }
        return txHash;
    }
    async fetchSequenceNumber(publicKey) {
        try {
            const account = await this.rpcServer.getAccount(publicKey);
            return account.sequenceNumber();
        }
        catch {
            return '1';
        }
    }
}
exports.StellarHTLCClient = StellarHTLCClient;
