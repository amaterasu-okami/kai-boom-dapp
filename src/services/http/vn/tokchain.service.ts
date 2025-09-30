import { getAPIClient } from "@/services/core/apiClient";
import { CoreTypes } from "@/types/core";
import { TOKChainTypes } from "@/types/tokChain";

const tokchainClient = getAPIClient('tokchain');

export const tokchainService = {
    async getPoolOnChain(contractAddress: string): Promise<TOKChainTypes.LiquidityPool> {
        const response = await tokchainClient.get<CoreTypes.APIResponse<TOKChainTypes.LiquidityPool[]>>(
            `/Swap/Pool`
        );
        return response.data.data.find((pool: TOKChainTypes.LiquidityPool) =>
            pool.token0.toLowerCase() === contractAddress.toLowerCase() ||
            pool.token1.toLowerCase() === contractAddress.toLowerCase()
        ) || ({} as TOKChainTypes.LiquidityPool);
    },
    async getPairOverView(pairAddress: string): Promise<TOKChainTypes.AddressOverviewResponse> {
        const response = await tokchainClient.post<CoreTypes.APIResponse<TOKChainTypes.AddressOverviewResponse>>(
            `/Scan/AddressOverview`,
            { address: pairAddress }
        );
        return response.data.data;
    },
};
