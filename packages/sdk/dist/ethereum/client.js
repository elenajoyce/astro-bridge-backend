"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EthereumHTLCClient = exports.RESOLVER_REGISTRY_ABI = exports.HTLC_ESCROW_ABI = void 0;
const ethers_1 = require("ethers");
exports.HTLC_ESCROW_ABI = [
    'function lockOrder(bytes32 orderId, address recipient, bytes32 hashlock, uint256 timelock) payable external',
    'function claimOrder(bytes32 orderId, bytes32 secret) external',
    'function refundOrder(bytes32 orderId) external',
    'function withdraw() external',
    'function pullBalances(address user) external view returns (uint256)',
    'function orders(bytes32 orderId) external view returns (address sender, address recipient, uint256 amount, bytes32 hashlock, uint256 timelock, uint8 status)'
];
exports.RESOLVER_REGISTRY_ABI = [
    'function registerResolver() payable external',
    'function unregisterResolver() external',
    'function resolvers(address resolver) external view returns (uint256 stakedAmount, bool active, uint256 activeSwaps)',
    'function slashResolver(address resolver, address recipient) external'
];
class EthereumHTLCClient {
    provider;
    signer;
    escrowAddress;
    registryAddress;
    constructor(provider, escrowAddress, registryAddress, signer) {
        this.provider = provider;
        this.signer = signer;
        this.escrowAddress = escrowAddress;
        this.registryAddress = registryAddress;
    }
    getEscrowContract() {
        return new ethers_1.ethers.Contract(this.escrowAddress, exports.HTLC_ESCROW_ABI, this.signer || this.provider);
    }
    getRegistryContract() {
        return new ethers_1.ethers.Contract(this.registryAddress, exports.RESOLVER_REGISTRY_ABI, this.signer || this.provider);
    }
    async lock(orderId, recipient, hashlock, timelock, amount) {
        if (!this.signer)
            throw new Error('Signer required to lock order');
        const contract = this.getEscrowContract();
        // Ensure orderId is formatted as a 32-byte hex string
        const formattedOrderId = ethers_1.ethers.zeroPadValue(ethers_1.ethers.toBeArray(ethers_1.ethers.id(orderId)), 32);
        const formattedHashlock = hashlock.startsWith('0x') ? hashlock : `0x${hashlock}`;
        const tx = await contract.lockOrder(formattedOrderId, recipient, formattedHashlock, timelock, { value: amount });
        return tx;
    }
    async claim(orderId, secret) {
        if (!this.signer)
            throw new Error('Signer required to claim order');
        const contract = this.getEscrowContract();
        const formattedOrderId = ethers_1.ethers.zeroPadValue(ethers_1.ethers.toBeArray(ethers_1.ethers.id(orderId)), 32);
        const formattedSecret = secret.startsWith('0x') ? secret : `0x${secret}`;
        return await contract.claimOrder(formattedOrderId, formattedSecret);
    }
    async refund(orderId) {
        if (!this.signer)
            throw new Error('Signer required to refund order');
        const contract = this.getEscrowContract();
        const formattedOrderId = ethers_1.ethers.zeroPadValue(ethers_1.ethers.toBeArray(ethers_1.ethers.id(orderId)), 32);
        return await contract.refundOrder(formattedOrderId);
    }
    async getOrder(orderId) {
        const contract = this.getEscrowContract();
        const formattedOrderId = ethers_1.ethers.zeroPadValue(ethers_1.ethers.toBeArray(ethers_1.ethers.id(orderId)), 32);
        const orderData = await contract.orders(formattedOrderId);
        return {
            sender: orderData.sender,
            recipient: orderData.recipient,
            amount: orderData.amount.toString(),
            hashlock: orderData.hashlock,
            timelock: Number(orderData.timelock),
            status: Number(orderData.status), // 0: None, 1: Locked, 2: Claimed, 3: Refunded
        };
    }
    async registerResolver(stakeAmount) {
        if (!this.signer)
            throw new Error('Signer required to register resolver');
        const contract = this.getRegistryContract();
        return await contract.registerResolver({ value: stakeAmount });
    }
    async withdrawPullBalance() {
        if (!this.signer)
            throw new Error('Signer required to withdraw pull balance');
        const contract = this.getEscrowContract();
        return await contract.withdraw();
    }
    async getPullBalance(address) {
        const contract = this.getEscrowContract();
        const balance = await contract.pullBalances(address);
        return balance.toString();
    }
}
exports.EthereumHTLCClient = EthereumHTLCClient;
