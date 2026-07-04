"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SorobanListener = void 0;
const stellar_sdk_1 = require("stellar-sdk");
class SorobanListener {
    rpcServer;
    htlcContractId;
    orderService;
    startLedger = 0;
    pollInterval = null;
    constructor(rpcUrl, htlcContractId, orderService) {
        this.rpcServer = new stellar_sdk_1.rpc.Server(rpcUrl);
        this.htlcContractId = htlcContractId;
        this.orderService = orderService;
    }
    async start() {
        console.log(`📡 Starting Soroban listener on contract ${this.htlcContractId}...`);
        // Initialize start ledger
        try {
            const latest = await this.rpcServer.getLatestLedger();
            this.startLedger = latest.sequence;
        }
        catch {
            this.startLedger = 1;
        }
        this.pollInterval = setInterval(() => this.pollEvents(), 5000);
    }
    async pollEvents() {
        try {
            const latest = await this.rpcServer.getLatestLedger();
            if (latest.sequence < this.startLedger)
                return;
            const eventsRes = await this.rpcServer.getEvents({
                startLedger: this.startLedger,
                filters: [
                    {
                        type: 'contract',
                        contractIds: [this.htlcContractId],
                    },
                ],
                limit: 50,
            });
            for (const event of eventsRes.events) {
                this.processEvent(event);
            }
            this.startLedger = latest.sequence + 1;
        }
        catch (err) {
            console.error('Error polling Soroban events:', err);
        }
    }
    processEvent(event) {
        try {
            const topics = event.topic;
            if (topics.length === 0)
                return;
            const eventType = topics[0].sym()?.toString();
            console.log(`[Soroban Event] type: ${eventType}`);
            if (eventType === 'lock') {
                const orderIdBytes = topics[2].bytes();
                const orderId = orderIdBytes.toString('utf-8');
                console.log(`[Soroban Event] Lock order detected: ${orderId}`);
                this.orderService.lockSource(orderId, event.txHash);
            }
            else if (eventType === 'claim') {
                const orderIdBytes = topics[1].bytes();
                const orderId = orderIdBytes.toString('utf-8');
                const secretBytes = topics[2].bytes();
                const secret = secretBytes.toString('hex');
                console.log(`[Soroban Event] Claim order detected: ${orderId}`);
                this.orderService.claimDestination(orderId, event.txHash, secret);
            }
            else if (eventType === 'refund') {
                const orderIdBytes = topics[1].bytes();
                const orderId = orderIdBytes.toString('utf-8');
                console.log(`[Soroban Event] Refund order detected: ${orderId}`);
                this.orderService.refund(orderId);
            }
        }
        catch (err) {
            console.error('Error processing Soroban event:', err);
        }
    }
    stop() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }
    }
}
exports.SorobanListener = SorobanListener;
