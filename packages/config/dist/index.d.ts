import { z } from 'zod';
declare const configSchema: z.ZodObject<{
    ETHEREUM_RPC_URL: z.ZodString;
    RELAYER_PRIVATE_KEY: z.ZodString;
    RELAYER_STELLAR_SECRET: z.ZodString;
    SOLANA_RPC_URL: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    SOLANA_HTLC_PROGRAM: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    NETWORK_MODE: z.ZodDefault<z.ZodEnum<["testnet", "mainnet"]>>;
    VITE_MAINNET_ENABLED: z.ZodDefault<z.ZodEffects<z.ZodBoolean, boolean, unknown>>;
    PORT: z.ZodDefault<z.ZodEffects<z.ZodNumber, number, unknown>>;
    DATABASE_URL: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    ETHEREUM_RPC_URL: string;
    RELAYER_PRIVATE_KEY: string;
    RELAYER_STELLAR_SECRET: string;
    NETWORK_MODE: "testnet" | "mainnet";
    VITE_MAINNET_ENABLED: boolean;
    PORT: number;
    DATABASE_URL: string;
    SOLANA_RPC_URL?: string | undefined;
    SOLANA_HTLC_PROGRAM?: string | undefined;
}, {
    ETHEREUM_RPC_URL: string;
    RELAYER_PRIVATE_KEY: string;
    RELAYER_STELLAR_SECRET: string;
    SOLANA_RPC_URL?: string | undefined;
    SOLANA_HTLC_PROGRAM?: string | undefined;
    NETWORK_MODE?: "testnet" | "mainnet" | undefined;
    VITE_MAINNET_ENABLED?: unknown;
    PORT?: unknown;
    DATABASE_URL?: string | undefined;
}>;
export type Config = z.infer<typeof configSchema>;
export declare function getConfig(): Config;
export {};
