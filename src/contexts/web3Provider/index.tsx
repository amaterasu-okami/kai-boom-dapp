"use client";

import React, { createContext, useContext } from "react";
import { fallback, http, WagmiProvider, webSocket } from "wagmi";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { createAppKit } from "@reown/appkit/react";
import { mainnet, sepolia } from "@reown/appkit/networks";
import { structuralSharing } from "wagmi/query";
import { ENV, NETWORK_CONFIG, CUSTOM_RPC } from "@/constants/env";
import { WALLETCONNECT_CONFIG } from "@/constants/walletconnect";
import { tok } from "@/constants/chains/tok";

// Optimize query client configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Consider adding more global query settings
      structuralSharing,
      staleTime: 5 * 60 * 1000, // 5 minutes cache time
      retry: 10, // Limit retry attempts
    },
  },
});

// Centralize adapter creation logic
const createWagmiAdapters = (): Record<string, WagmiAdapter> => ({
  production: new WagmiAdapter({
    transports: {
      [tok.id]: fallback([
        webSocket(CUSTOM_RPC.websocket?.tok?.mainnet),
        http(CUSTOM_RPC.http.tok?.mainnet),
        http(),
      ]),

      [mainnet.id]: fallback([
        webSocket(CUSTOM_RPC.websocket?.ethereum?.mainnet),
        http(CUSTOM_RPC.http.ethereum?.mainnet),
        http(),
      ]),
    },
    projectId: WALLETCONNECT_CONFIG.projectId,
    networks: NETWORK_CONFIG[ENV].chains,
  }),

  development: new WagmiAdapter({
    transports: {
      [tok.id]: fallback([
        webSocket(CUSTOM_RPC.websocket?.tok?.testnet),
        http(CUSTOM_RPC.http.tok?.testnet),
        http(),
      ]),

      [sepolia.id]: fallback([
        webSocket(CUSTOM_RPC.websocket?.ethereum?.sepolia),
        http(CUSTOM_RPC.http.ethereum?.sepolia),
        http(),
      ]),
    },
    projectId: WALLETCONNECT_CONFIG.projectId,
    networks: NETWORK_CONFIG[ENV].chains,
  }),
});

// Create adapters once
const wagmiAdapters = createWagmiAdapters();
const currentEnvironmentWagmiAdapter = wagmiAdapters[ENV];

// Initialize AppKit once
createAppKit({
  adapters: [
    currentEnvironmentWagmiAdapter,
  ],
  networks: NETWORK_CONFIG[ENV].chains,
  projectId: WALLETCONNECT_CONFIG.projectId,
  metadata: WALLETCONNECT_CONFIG.metadata,
  features: {
    analytics: true,
    email: true,
  },
  enableWalletGuide: false,
  featuredWalletIds: [
    // Metamask
    "c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96",
    // Binance
    "8a0ee50d1f22f6651afcae7eb4253e52a3310b90af5daef78a8c4929a9bb99d4",
    // OKX
    "971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709",
    // Bitget
    "38f5d18bd8522c244bdd70cb4a68e0e718865155811c043f052fb9f1c51de662",
    // Bybit
    "15c8b91ade1a4e58f3ce4e7a0dd7f42b47db0c8df7e0d84f63eb39bcb96c4e0f",
  ],
  allowUnsupportedChain: true,
  themeMode: "dark",
  themeVariables: {
    "--w3m-z-index": 9999,
  },
});

// Create Web3 Context with better type safety
interface Web3ContextType {
  wagmiAdapter: WagmiAdapter;
}

const Web3Context = createContext<Web3ContextType>({
  wagmiAdapter: currentEnvironmentWagmiAdapter,
});

// Memoized provider component
export const Web3Provider: React.FC<{ children: React.ReactNode }> = React.memo(
  ({ children }) => (
    <WagmiProvider config={currentEnvironmentWagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <Web3Context.Provider
          value={{
            wagmiAdapter: currentEnvironmentWagmiAdapter,
          }}
        >
          {children}
        </Web3Context.Provider>
      </QueryClientProvider>
    </WagmiProvider>
  ),
);

// Improved hook with type safety and error handling
export const useWeb3 = () => {
  const context = useContext(Web3Context);

  if (!context) {
    throw new Error("useWeb3 must be used within a Web3Provider");
  }

  return context;
};