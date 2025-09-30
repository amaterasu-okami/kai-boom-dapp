import { ENV, NETWORK_CONFIG, PROJECT_CONFIG } from "./env";

export const WALLETCONNECT_CONFIG = {
  chains: NETWORK_CONFIG[ENV].chains,
  defaultChain: NETWORK_CONFIG[ENV].chains[0],
  projectId: process.env.UMI_APP_WALLET_CONNECT_PROJECT_ID!,
  metadata: {
    name: PROJECT_CONFIG[ENV].name,
    description: PROJECT_CONFIG[ENV].description,
    url: PROJECT_CONFIG[ENV].url,
    icons: [
      "https://avatars.githubusercontent.com/u/213777557",
    ],
  },
};
