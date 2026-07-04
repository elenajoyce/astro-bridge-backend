import { Chain } from '../types';
export interface AssetInfo {
    symbol: string;
    decimals: number;
    contractAddress?: string;
}
export declare const ASSET_MAPPING: Record<Chain, Record<string, AssetInfo>>;
export declare function getAssetInfo(chain: Chain, symbol: string): AssetInfo;
export declare function isValidRoute(sourceChain: Chain, sourceAsset: string, destChain: Chain, destAsset: string): boolean;
