import { VideoTypes } from "./video";

export declare namespace TradingTypes {
	interface TokenInfo {
		symbol: string;
		name: string;
		contractAddress: string;
		price: number;
		priceChange1h: number;
		priceChange1d: number;
		marketCap: number;
		totalSupply: number;
		holders: number;
		totalTransfers: number;
	}

	interface TokenPriceInfo {
		id: number;
		videoId: number;
		contractAddress: string;
		symbol: string;
		coinName: string;
		marketCap: number;
		newPrice: number;
		priceChange1h: number;
		priceChange1d: number;
		totalSupply: number;
		createTime: number;
		updateTime: number;
	}

	interface ChartData {
		timestamp: number;
		open: number;
		close: number;
		high: number;
		low: number;
	}

	interface TransferRecord {
		type: string;
		ts: number;
		symbol: string;
		name: string;
		from: string;
		amount: string;
		hash: string | null; // hash字段可能为null
		marketCap: string; // API返回字符串格式的市值
		userId: number;
		did: string;
		headImg: string;
	}

	interface MarketData {
		address: string;
		symbol: string;
		marketCap: string;
		price: string;
		priceChange1h: number | string; // API可能返回字符串格式的数字
		priceChange1d: number | string; // API可能返回字符串格式的数字
		totalSupply: string;
		holders: number;
		totalTransfers: number;
		ks: ChartData[] | null; // ks字段可能为null
		transfers: TransferRecord[];
	}

	interface TradingOrder {
		bsFlag: 'B' | 'S'; // Buy or Sell
		baseCoin: string;
		baseAmount: number;
		valuateCoin: string;
		valuateAmount: number;
		symbol: string;
		coinName: string;
		videoId?: string;
		hash?: string;
		contractAddress: string;
	}

	interface TokenBalance {
		symbol: string;
		balance: number;
		usdValue: number;
	}

	interface TradingRecord {
		id: string;
		type: 'Buy' | 'Sell';
		symbol: string;
		amount: number;
		price: number;
		timestamp: number;
		hash: string;
	}

	type ChartTimeframe = '1h' | '4h' | '1d' | '1w' | '1M' | '1y';

	interface CandlestickData {
		time: number;
		open: number;
		high: number;
		low: number;
		close: number;
	}

	interface DateRange {
		from: number;
		to: number;
	}

	type ChartType = 'candlestick' | 'area' | 'line';

	interface TradingPageProps {
		tokenAddress?: string;
		videoId?: string;
	}

	interface TokenData {
		videoInfo?: VideoTypes.Video;
		marketData?: MarketData;
	}

	interface SwapOrder {
		type: 'buy' | 'sell';
		value: number | string;
		order: TradingOrder;
		videoInfo: TokenData['videoInfo'];
	}

	interface BalanceData {
		value: bigint;
		symbol: string;
		decimals: number;
	}

	interface ContractReadResult {
		result: bigint;
	}

	interface PoolReserves {
		tokReserve: number;
		targetTokenReserve: number;
	}

	interface CommentParams {
		parentId: string;
		to: string;
		videoId: string;
		content: string;
	}

	interface Comment {
		id: string;
		parentId: string;
		userId: string;
		from: string;
		fromDid: string | null;
		fromAddress: string;
		fromHeadImg: string;
		to: string;
		toDid: string;
		toAddress: string;
		toHeadImg: string;
		videoId: number;
		content: string;
		createTime: number;
		updateTime: number;
		children: string[];
	}


    interface UserMarketData {
        totalMarketCap: number;  // 持有币的总市值
        totalVolume: number;     // 持有币的总流通量
        totalChange: number;     // 持有币的总涨跌幅
    }

    interface UserMarketResponse {
        success: boolean;
        code: number;
        message: string;
        costTime: number;
        data: UserMarketData;
    }

    // 用户交易记录查询参数
    interface UserTransactionQueryParams {
        userId: number;
        pageNumber?: number;
        pageSize?: number;
    }

    // 用户交易记录数据结构
    interface UserTransaction {
        id: number;
        userId: number;
        address: string;
        symbol: string;
        coinName: string;
        videoId: number;
        baseCoin: string;
        baseAmount: number;
        valuateCoin: string;
        valuateAmount: number;
        contractAddress: string;
        bsFlag: 'B' | 'S'; // Buy or Sell
        currentPrice: number;
        hash: string;
        createTime: number;
        updateTime: number;
    }

    // 用户交易记录响应数据结构
    interface UserTransactionListResponse {
        list: UserTransaction[];
        totalCount?: number;
        _meta: {
            totalCount: number;
            pageCount: number;
            currentPage: number;
            perPage: number;
        };
    }

}