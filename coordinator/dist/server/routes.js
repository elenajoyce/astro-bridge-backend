"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRouter = createRouter;
const express_1 = require("express");
const sdk_1 = require("@astro-bridge/sdk");
const zod_1 = require("zod");
function createRouter(orderService, quoteService, secretService) {
    const router = (0, express_1.Router)();
    // Create Order
    router.post('/orders', async (req, res) => {
        try {
            const schema = zod_1.z.object({
                sender: zod_1.z.string(),
                recipient: zod_1.z.string(),
                sourceChain: sdk_1.ChainSchema,
                destChain: sdk_1.ChainSchema,
                sourceAsset: zod_1.z.string(),
                destAsset: zod_1.z.string(),
                amount: zod_1.z.string(),
                hashlock: zod_1.z.string(),
            });
            const body = schema.parse(req.body);
            const order = await orderService.createOrder(body);
            res.status(201).json(order);
        }
        catch (err) {
            res.status(400).json({ error: err.message });
        }
    });
    // Get Order details
    router.get('/orders/:id', async (req, res) => {
        try {
            const order = await orderService.getOrder(req.params.id);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.json(order);
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    // List all orders
    router.get('/orders', async (req, res) => {
        try {
            const orders = await orderService.getOrders();
            res.json(orders);
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    // Get quote
    router.get('/quotes', async (req, res) => {
        try {
            const schema = zod_1.z.object({
                sourceChain: sdk_1.ChainSchema,
                destChain: sdk_1.ChainSchema,
                sourceAsset: zod_1.z.string(),
                destAsset: zod_1.z.string(),
                amount: zod_1.z.string(),
            });
            const query = schema.parse(req.query);
            const quote = await quoteService.getQuote(query.sourceChain, query.destChain, query.sourceAsset, query.destAsset, query.amount);
            res.json(quote);
        }
        catch (err) {
            res.status(400).json({ error: err.message });
        }
    });
    // Store secret preimage
    router.post('/secrets', async (req, res) => {
        try {
            const schema = zod_1.z.object({
                hashlock: zod_1.z.string(),
                secret: zod_1.z.string(),
            });
            const { hashlock, secret } = schema.parse(req.body);
            await secretService.registerSecret(hashlock, secret);
            res.status(201).json({ status: 'success' });
        }
        catch (err) {
            res.status(400).json({ error: err.message });
        }
    });
    // Get secret preimage
    router.get('/secrets/:hashlock', async (req, res) => {
        try {
            const secret = await secretService.getSecret(req.params.hashlock);
            if (!secret) {
                return res.status(404).json({ error: 'Secret not found' });
            }
            res.json({ hashlock: req.params.hashlock, secret });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    // Metrics endpoint
    router.get('/metrics', async (req, res) => {
        try {
            const orders = await orderService.getOrders();
            const metrics = {
                totalOrdersCount: orders.length,
                pendingOrdersCount: orders.filter((o) => o.status === 'PENDING').length,
                lockedOrdersCount: orders.filter((o) => o.status === 'LOCKED').length,
                resolverLockedOrdersCount: orders.filter((o) => o.status === 'RESOLVER_LOCKED').length,
                claimedOrdersCount: orders.filter((o) => o.status === 'CLAIMED').length,
                settledOrdersCount: orders.filter((o) => o.status === 'SETTLED').length,
                refundedOrdersCount: orders.filter((o) => o.status === 'REFUNDED').length,
                failedOrdersCount: orders.filter((o) => o.status === 'FAILED').length,
                uptimeSeconds: Math.floor(process.uptime()),
            };
            res.json(metrics);
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    return router;
}
