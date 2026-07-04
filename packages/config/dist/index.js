"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
const zod_1 = require("zod");
// Load env files. Try root of the monorepo first
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config(); // fallback to local directory
const configSchema = zod_1.z.object({
    ETHEREUM_RPC_URL: zod_1.z.string().url("ETHEREUM_RPC_URL must be a valid URL"),
    RELAYER_PRIVATE_KEY: zod_1.z.string().regex(/^0x[a-fA-F0-9]{64}$/, "RELAYER_PRIVATE_KEY must be a 32-byte hex string (with 0x)"),
    RELAYER_STELLAR_SECRET: zod_1.z.string().regex(/^S[A-Z2-7]{55}$/, "RELAYER_STELLAR_SECRET must be a valid Stellar secret key (starts with S, 56 chars)"),
    SOLANA_RPC_URL: zod_1.z.string().url("SOLANA_RPC_URL must be a valid URL").optional().or(zod_1.z.literal('')),
    SOLANA_HTLC_PROGRAM: zod_1.z.string().optional().or(zod_1.z.literal('')),
    NETWORK_MODE: zod_1.z.enum(['testnet', 'mainnet']).default('testnet'),
    VITE_MAINNET_ENABLED: zod_1.z.preprocess((val) => val === 'true' || val === true, zod_1.z.boolean()).default(false),
    PORT: zod_1.z.preprocess((val) => (val ? parseInt(val, 10) : 4000), zod_1.z.number()).default(4000),
    DATABASE_URL: zod_1.z.string().default('file:./coordinator.db'),
});
let cachedConfig = null;
function getConfig() {
    if (cachedConfig) {
        return cachedConfig;
    }
    const result = configSchema.safeParse(process.env);
    if (!result.success) {
        console.error("❌ Environment validation failed:");
        result.error.errors.forEach((err) => {
            console.error(`  - ${err.path.join('.')}: ${err.message}`);
        });
        process.exit(1);
    }
    cachedConfig = result.data;
    return cachedConfig;
}
