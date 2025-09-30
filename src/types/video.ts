import { TradingTypes } from "./trading";

export declare namespace VideoTypes {
	interface Video {
		id: number;
		title: string | null; // 修正：title可能为null
		content: string | null;
		url: string;
		viewsCount: number | null;
		kolName: string;
		kolDid: string | null;
		userId: number;
		kolImageUrl: string;
		tokenName: string;
		tokenAmount: number;
		tokenImageUrl: string;
		address: string;
		contractAddress: string;
		recallType: number;
		createTime: number;
		marketRanking: number;
		tokenSymbol: string;
		likeCount: number;
		shareCount: number;
		commentCount: number;
		isLike: boolean | null;
		tradeChannel: number;
		tagInfos: Array<{ id: number; name: string }> | null;
		tagNames: string[]; 
		awsTagNames: string[];
		countrys: string[];
		score: number;
		basicTokenInfo?: TradingTypes.MarketData | null;
	}

	interface VideosResponse {
		code: number;
		message: string;
		data: {
			pageNum: number;
			pageSize: number;
			total: number;
			pageTotal: number;
			maxPage: number;
			list: Video[];
		}
		timeCost: number;
	}

	interface VideoFromLocation {
		contractAddress?: string;
		countrys?: string[];
		id?: number;
		/**;
		 * 召回类型 ：1,区域召回,2 全域召回 默认 1;
		 */
		recallType?: number;
		tokenName?: string;
		url?: string;
		viewsCount?: number;
		[property: string]: any;
	}

	interface VideoRank {
		/**;
		 * 用户钱包地址或合约地址;
		 */
		address: string;
		/**;
		 * 总金额;
		 */
		amount: string;
		/**;
		 * 用户头像或视频封面;
		 */
		cover: string;
		/**;
		 * 用户 ID 或视频 ID;
		 */
		id: string;
		/**;
		 * 用户 DID 或视频标题;
		 */
		name: string;
		/**;
		 * 视频地址 URL;
		 */
		url: string;
		/**;
		 * 总个数;
		 */
		value: string;
		[property: string]: any;
	}

	interface KolVideo {
		id: number;
		title: string;
		content: string;
		url: string;
		viewsCount: number;
		kolName: string;
		kolImageUrl: string;
		tokenName: string;
		tokenAmount: number;
		tokenImageUrl: string;
		address: string;
		contractAddress: string;
	}

	interface UserVideoQueryParams {
		kolUserId: number;
		sortType?: number;      // 排序类型：1.综合排序 2.count 默认:1
		pageNum?: number;       // 请求页码,从1开始计数，默认为1
		pageSize?: number;      // 每页条数
		page?: number;          // 请求页码（兼容旧服务参数）「已废弃」
		size?: number;          // 每页条数（兼容旧服务参数）「已废弃」
		userId?: number;        // 用户 ID 埋点使用
		address?: string;       // 钱包地址 address
		source?: string;        // 请求来源: 1.pc、2.ios、 3.安卓
	}

	interface UserInfo {
		id: number;
		address: string;
		headImg: string;
		nickname: string;
		did: string;
		gender: number;
		biography: string;
	}

	interface UserVideoResponse {
		code: number;
		message: string;
		data: {
			userInfo: UserInfo;
			videoInfos: {
				pageNum: number;
				pageSize: number;
				total: number;
				pageTotal: number;
				maxPage: number;
				list: Video[];
			};
		};
		timeCost: number;
	}
}