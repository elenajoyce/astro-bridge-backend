"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EthereumListener = void 0;
const ethers_1 = require("ethers");
const sdk_1 = require("@astro-bridge/sdk");
class EthereumListener {
    provider;
    contractAddress;
    contract;
    orderService;
    constructor(rpcUrl, contractAddress, orderService) {
        this.provider = new ethers_1.ethers.JsonRpcProvider(rpcUrl);
        this.contractAddress = contractAddress;
        this.orderService = orderService;
        this.contract = new ethers_1.ethers.Contract(contractAddress, sdk_1.HTLC_ESCROW_ABI, this.provider);
    }
    start() {
        console.log(`📡 Starting Ethereum listener on ${this.contractAddress}...`);
        // Listen to OrderLocked
        this.contract.on('OrderLocked', async (orderIdRaw, sender, recipient, amount, hashlock, timelock, event) => {
            try {
                const orderId = ethers_1.ethers.decodeBytes32String(orderIdRaw).trim();
                console.log(`[EVM Event] OrderLocked: ${orderId}`);
                await this.orderService.lockSource(orderId, event.log.transactionHash);
            }
            catch (err) {
                console.error(`Error processing EVM OrderLocked event:`, err);
            }
        });
        // Listen to OrderClaimed
        this.contract.on('OrderClaimed', async (orderIdRaw, secret, event) => {
            try {
                const orderId = ethers_1.ethers.decodeBytes32String(orderIdRaw).trim();
                console.log(`[EVM Event] OrderClaimed: ${orderId}`);
                await this.orderService.claimDestination(orderId, event.log.transactionHash, secret);
            }
            catch (err) {
                console.error(`Error processing EVM OrderClaimed event:`, err);
            }
        });
        // Listen to OrderRefunded
        this.contract.on('OrderRefunded', async (orderIdRaw, event) => {
            try {
                const orderId = ethers_1.ethers.decodeBytes32String(orderIdRaw).trim();
                console.log(`[EVM Event] OrderRefunded: ${orderId}`);
                await this.orderService.refund(orderId);
            }
            catch (err) {
                console.error(`Error processing EVM OrderRefunded event:`, err);
            }
        });
    }
    async stop() {
        await this.contract.removeAllListeners();
    }
}
exports.EthereumListener = EthereumListener;
