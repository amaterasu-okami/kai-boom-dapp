import { defineChain } from "viem/utils";

// 导入调试配置
const DEBUG = process.env.UMI_APP_IN_DEV || process.env.UMI_APP_ENV === 'development';
const ENV = process.env.UMI_APP_ENV || 'development';

// 统一的TOK链配置
const tokConfig = {
  id: parseInt(process.env.UMI_APP_TOK_CHAIN_ID!),
  name: process.env.UMI_APP_TOK_CHAIN_NAME!,
  iconUrl: 'https://scan.tokchain.org/favicon.ico',
  iconBackground: '#000',
  nativeCurrency: {
    decimals: 18,
    name: process.env.UMI_APP_TOK_CHAIN_NAME!,
    symbol: 'TOK',
  },
  rpcUrls: {
    default: {
      http: [process.env.UMI_APP_TOK_RPC_URL!],
      webSocket: [process.env.UMI_APP_TOK_WSS_URL!],
    },
  },
  blockExplorers: {
    default: { 
      name: ENV === 'production' ? 'TOK Blockchain Explorer' : 'TOK Dev Explorer', 
      url: process.env.UMI_APP_TOK_EXPLORER_URL!
    },
  },
};

// Debug: Log TOK chain configuration
if (DEBUG) {
  console.log('⛓️  [TOK-CHAIN] 当前环境:', ENV);
  console.log('⛓️  [TOK-CHAIN] 链配置:', {
    chainId: tokConfig.id,
    name: tokConfig.name,
    rpcUrl: tokConfig.rpcUrls.default.http[0],
    wssUrl: tokConfig.rpcUrls.default.webSocket?.[0],
    explorerUrl: tokConfig.blockExplorers.default.url
  });
}

// 导出当前环境的TOK链定义
export const tok = /*#__PURE__*/ defineChain(tokConfig);

// 导出核心常量
export const TOK_CHAIN_ID = tokConfig.id;
export const TOK_CHAIN_NAME = tokConfig.name;
export const TOK_RPC_URL = tokConfig.rpcUrls.default.http[0];
export const TOK_WSS_URL = tokConfig.rpcUrls.default.webSocket?.[0];
export const TOK_EXPLORER_URL = tokConfig.blockExplorers.default.url;
export const TOK_TOKEN_CONTRACT = process.env.UMI_APP_TOK_TOKEN_CONTRACT!;
export const TOK_SWAP_API_BASE = process.env.UMI_APP_TOK_SWAP_API!;
export const TOK_SCAN_API_BASE = process.env.UMI_APP_TOK_SCAN_API!;


// Swap Configuration
export const SWAP_CONFIG = {
  FEE_MULTIPLIER: BigInt(997), // 0.3% fee (99.7%)
  FEE_DENOMINATOR: BigInt(1000),
  SLIPPAGE_TOLERANCE: 0.005, // 0.5%
  DEFAULT_DEADLINE: 20 * 60, // 20 minutes in seconds
} as const;
