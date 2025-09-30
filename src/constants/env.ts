import {
  mainnet,
  sepolia,
} from "@reown/appkit/networks";
import { tok } from "./chains/tok";
import type { AppKitNetwork, ChainNamespace } from '@reown/appkit-common';
import { CoreTypes } from "@/types/core";

export const ENV: "production" | "development" = process.env.UMI_APP_ENV as "production" | "development";
export const IN_DEV = process.env.UMI_APP_IN_DEV === "true";
export const DEBUG = ENV === "development" || IN_DEV;

// Environment detection
export const getEnvironment = (): CoreTypes.Environment => {
  const isSSR = typeof window === 'undefined'
  const isDev = IN_DEV;
  const isMobile = !isSSR && /Mobile|Android|iPhone|iPad/.test(navigator.userAgent)

  return {
    name: isDev ? 'development' : 'production',
    platform: isMobile ? 'mobile' : 'web',
    isSSR,
  }
};

export const PROJECT_CONFIG: Record<
  string,
  {
    name: string;
    description: string;
    url: string;
  }
> = {
  production: {
    name: process.env.UMI_APP_PROJECT_NAME!,
    description: process.env.UMI_APP_PROJECT_DESCRIPTION!,
    url: process.env.UMI_APP_PROJECT_URL!,
  },

  development: {
    name: process.env.UMI_APP_PROJECT_NAME!,
    description: process.env.UMI_APP_PROJECT_DESCRIPTION!,
    url: process.env.UMI_APP_PROJECT_URL!,
  },
};

// 应用密钥配置
export const SECRET_KEY: Record<string, string> = {
  production: process.env.UMI_APP_SECRET_KEY!,
  development: process.env.UMI_APP_SECRET_KEY!,
};

export const CHAIN_MAP: Record<string, {
  chainNamespace: ChainNamespace;
  appKitNetwork: AppKitNetwork;
}> = {
  [tok.id.toString()]: {
    chainNamespace: 'eip155',
    appKitNetwork: tok,
  },

  [mainnet.id.toString()]: {
    chainNamespace: 'eip155',
    appKitNetwork: mainnet,
  },
  [sepolia.id.toString()]: {
    chainNamespace: 'eip155',
    appKitNetwork: sepolia,
  },
};

export const NETWORK_CONFIG: Record<
  string,
  {
    eip155: [AppKitNetwork, ...AppKitNetwork[]];
    chains: [AppKitNetwork, ...AppKitNetwork[]];
  }
> = {
  production: {
    eip155: [tok, mainnet],
    chains: [tok, mainnet],
  },

  development: {
    eip155: [tok, sepolia],
    chains: [tok, sepolia],
  },
};

export const DEFAULT_CHAIN: Record<string, {
  eip155: AppKitNetwork;
}> = {
  production: {
    eip155: NETWORK_CONFIG["production"].eip155[0],
  },

  development: {
    eip155: NETWORK_CONFIG["development"].eip155[0],
  },
};

export const CUSTOM_RPC: {
  http: {
    tok?: {
      mainnet?: `https://${string}`;
      testnet?: `https://${string}`;
    };

    ethereum?: {
      mainnet?: `https://${string}`;
      sepolia?: `https://${string}`;
    };
  };
  websocket?: {
    tok?: {
      mainnet?: `wss://${string}`;
      testnet?: `wss://${string}`;
    };

    ethereum?: {
      mainnet?: `wss://${string}`;
      sepolia?: `wss://${string}`;
    };
  };
} = {
  http: {
    tok: {
      mainnet: process.env.UMI_APP_TOK_RPC_URL as `https://${string}`,
      testnet: process.env.UMI_APP_TOK_RPC_URL as `https://${string}`,
    },

    ethereum: {
      mainnet: process.env.UMI_APP_ETHEREUM_RPC_URL as `https://${string}`,
      sepolia: process.env.UMI_APP_SEPOLIA_RPC_URL as `https://${string}`,
    },
  },

  websocket: {
    tok: {
      mainnet: process.env.UMI_APP_TOK_WSS_URL as `wss://${string}`,
      testnet: process.env.UMI_APP_TOK_WSS_URL as `wss://${string}`,
    },

    ethereum: {
      mainnet: process.env.UMI_APP_ETHEREUM_WSS_URL as `wss://${string}`,
      sepolia: process.env.UMI_APP_SEPOLIA_WSS_URL as `wss://${string}`,
    },
  },
};

// API 端点配置 - 统一管理所有API地址
export const API_ENDPOINTS = process.env.UMI_APP_VN_API!;

// Project name for easy access
export const PROJECT_NAME = PROJECT_CONFIG[ENV].name;