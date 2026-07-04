"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuoteService = void 0;
class QuoteService {
    mockResolverAddress = '0x7D9ce70Aa4b3e8e2b8bb178B8b178b88b178b88b'; // Sepolia resolver address
    async getQuote(sourceChain, destChain, sourceAsset, destAsset, amount) {
        const parsedAmount = BigInt(amount);
        if (parsedAmount <= 0n) {
            throw new Error('Amount must be greater than zero');
        }
        // 0.3% bridge fee
        const fee = (parsedAmount * 3n) / 1000n;
        // For simplicity, mock 1:1 rate minus fee
        const destAmount = (parsedAmount - fee).toString();
        return {
            sourceChain,
            destChain,
            sourceAsset,
            destAsset,
            amount,
            destAmount,
            fee: fee.toString(),
            rate: '1.0',
            resolverAddress: this.mockResolverAddress,
            expiresAt: Math.floor(Date.now() / 1000) + 300, // 5 min expiry
        };
    }
}
exports.QuoteService = QuoteService;
