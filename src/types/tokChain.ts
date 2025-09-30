export declare namespace TOKChainTypes {
  /**
 * Swap API types
 * Types for DEX/Swap related data structures
 */

  /**
   * Liquidity Pool data structure
   * Represents a trading pair on the DEX
   */
  interface LiquidityPool {
    /** Ranking position by TVL */
    rank: number;

    /** Pair contract address */
    pair: string;

    /** Total Value Locked in USD */
    tvl: number;

    /** 24-hour trading volume */
    dayVol: number;

    /** 30-day trading volume */
    day30Vol: number;

    /** Volume to TVL ratio (24h) - indicator of pool activity */
    volTvlRatio24h: number;

    /** First token contract address */
    token0: string;

    /** First token symbol */
    symbol0: string;

    /** Second token contract address */
    token1: string;

    /** Second token symbol */
    symbol1: string;
  }

  /**
   * Address overview response
   * Response from the blockchain scanner API
   */
  interface AddressOverviewResponse {
    /** Main overview data */
    overview: {
      /** Native token balance */
      balance: number;

      /** Token holdings by type */
      tokenHoldings: {
        /** ERC20 token holdings */
        'ERC20-Tokens': TokenHolding[];
      }
    }

    /** Additional information */
    moreInfo: {
      /** Token tracker information */
      tokenTracker?: {
        /** Contract address */
        contract: string;

        /** Token name */
        name: string;

        /** Token symbol */
        symbol: string;

        /** Token decimals */
        decimals: string;
      }

      /** Contract information */
      contractInfo?: {
        /** Creator address */
        creator: string;

        /** Transaction hash of contract creation */
        creatorTxnHash: string;

        /** Verification status (1 = verified) */
        verified: number;
      }
    }
  }

  /**
   * Token holding in a pair contract
   * Represents a token balance held by a pair contract
   */
  interface TokenHolding {
    /** Token contract address */
    contract: string;

    /** Token name */
    name: string;

    /** Token symbol */
    symbol: string;

    /** Token decimals (as string) */
    decimals: string;

    /** Token balance (as string) */
    value: string;
  }

  /**
   * Pair contract details
   * Detailed information about a pair contract
   */
  interface PairContractDetails {
    /** Pair address */
    address: string;

    /** Token holdings */
    tokenHoldings: TokenHolding[];

    /** Token tracker info */
    tokenTracker?: {
      name: string;
      symbol: string;
      decimals: string;
    }

    /** Contract creator */
    creator?: string;

    /** Creation transaction hash */
    creationTxHash?: string;

    /** Verification status */
    isVerified?: boolean;
  }
}