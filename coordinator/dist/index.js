"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("@astro-bridge/config");
const persistence_1 = require("./persistence");
const QuoteService_1 = require("./services/QuoteService");
const SecretService_1 = require("./services/SecretService");
const OrderService_1 = require("./services/OrderService");
const routes_1 = require("./server/routes");
const EthereumListener_1 = require("./listeners/EthereumListener");
const SorobanListener_1 = require("./listeners/SorobanListener");
const SolanaListener_1 = require("./listeners/SolanaListener");
async function main() {
    console.log('🌟 Starting AstroBridge Coordinator Service...');
    // 1. Load config
    const config = (0, config_1.getConfig)();
    // 2. Init database persistence
    const persistence = new persistence_1.Persistence(config.DATABASE_URL);
    await persistence.init();
    console.log('💾 Database persistence layer initialized successfully.');
    // 3. Init services
    const quoteService = new QuoteService_1.QuoteService();
    const secretService = new SecretService_1.SecretService(persistence);
    const orderService = new OrderService_1.OrderService(persistence, quoteService);
    // 4. Start Blockchain Listeners
    // EVM Escrow contract deployment addresses will be loaded or fallback to default
    const evmEscrowAddress = process.env.ETHEREUM_ESCROW_ADDRESS || '0xb352339BEb000000000000000000000000000178';
    const ethListener = new EthereumListener_1.EthereumListener(config.ETHEREUM_RPC_URL, evmEscrowAddress, orderService);
    ethListener.start();
    const sorobanHtlcId = process.env.STELLAR_HTLC_PROGRAM || 'CDIKSJKV00000000000000000000000000000000000000000000CTA6JK';
    const sorobanRpcUrl = process.env.STELLAR_RPC_URL || 'https://soroban-testnet.stellar.org';
    const sorobanListener = new SorobanListener_1.SorobanListener(sorobanRpcUrl, sorobanHtlcId, orderService);
    await sorobanListener.start();
    const solanaListener = new SolanaListener_1.SolanaListener(orderService, config.SOLANA_RPC_URL, config.SOLANA_HTLC_PROGRAM);
    solanaListener.start();
    // 5. Start Express API Server
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    const apiRouter = (0, routes_1.createRouter)(orderService, quoteService, secretService);
    app.use('/api', apiRouter);
    // Healthcheck at root
    app.get('/health', (req, res) => {
        res.json({ status: 'healthy', timestamp: Date.now() });
    });
    const server = app.listen(config.PORT, () => {
        console.log(`🚀 HTTP API Server listening on port ${config.PORT}`);
        console.log(`📊 Metrics available at http://localhost:${config.PORT}/api/metrics`);
    });
    // Graceful shutdown
    const shutdown = async () => {
        console.log('\n🛑 Shutting down coordinator service gracefully...');
        server.close();
        ethListener.stop();
        sorobanListener.stop();
        solanaListener.stop();
        await persistence.close();
        console.log('👋 Coordinator service stopped. Goodbye!');
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}
main().catch((err) => {
    console.error('Fatal initialization error:', err);
    process.exit(1);
});
