export namespace UserTypes {
    export interface UserInfo {
        token?: string;
        uid: number;
        nickname: string;
        headImg: string;
        address: string;
        newVisitCount: number;
        hasAppUpdate: boolean;
        inviteCode: string;
        balance: number;
        vntBalance: number;
        tvlTotal: number;
        termsCount: number;
        interactCount: number;
        followingCount: number;
        followerCount: number;
        gender: number;
        biography: string;
        isFollowing: number;
        visitorsCount: number;
        messageCount: number;
        showVnWalletBalance: number;
        showFollowingNumber: number;
        showGender: number;
        showFeeds: number;
        showSearchHistory: number;
        readPrivacyAgreement: number;
        readUserAgreement: number;
        state: number;
        isDeveloper: number;
        searchRewardTimes: number;
        publishRewardTimes: number;
        chainId?: string;
        kolInviteCode?: string;
        did?: string;
    }

    export interface UserInfoResponse {
        code: number;
        total: number;
        message: string;
        data: UserInfo;
        success: boolean;
    }

    export interface UpdateUserProfileParams {
        nickname?: string;
        headImg?: string;
        gender?: number;
        biography?: string;
        showVnWalletBalance?: number;
        showFollowingNumber?: number;
        showGender?: number;
        showFeeds?: number;
        showSearchHistory?: number;
    }

    export interface UpdateUserProfileResponse {
        code: number;
        total: number;
        message: string;
        data: boolean;
        success: boolean;
    }

    export enum FollowListType {
        Friends = '1',
        Following = '2',
        Followers = '3'
    }

    export interface FollowActionParams {
        followUserId: number;
    }

    export interface UserFollowersAndFollowingParams {
        visitUid?: string;
        type?: FollowListType;
        pageNo?: string;
        pageSize?: string;
        sort?: string;
    }

    export interface FollowActionResponse {
        code: number;
        message: string;
        success: boolean;
    }

    export interface FollowInfo {
        userId: number;
        nickname: string;
        address: string;
        headImg: string;
        isFriend: number;
        isFollower: number;
        isFollowing: number;
    }

    export interface FollowInfoListResponse {
        code: number;
        total: number;
        message: string;
        data: {
            total: number;
            pageCount: number;
            currentPage: number;
            rows: FollowInfo[];
        };
        success: boolean;
    }

    export interface Transaction {
        id: string;
        type: number;
        amount: number;
        status: number;
        createTime: string;
        description: string;
        fromAddress: string;
        toAddress: string;
    }

    export interface TransactionQueryParams {
        address?: string;
        type?: number;
        pageNo?: number;
        pageSize?: number;
        startTime?: string;
        endTime?: string;
    }

    export interface TransactionListResponse {
        code: number;
        message: string;
        data: {
            total: number;
            rows: Transaction[];
        };
    }

    // 登录请求参数
    export interface LoginParams {
        walletType?: number;  // 钱包类型 1=ETH
        chainId?: string;     // 链Id
        address?: string;     // 钱包地址
        signature?: string;   // 钱包签名
        inviterCode?: string; // 邀请人code
        kolInviterCode?: string; // kol邀请人code
        platformType?: string;   // 设备类型
        channelId?: number;      // 1 - VN; 2 - TRUMPS
    }

    // 登录响应数据
    export interface LoginResponse {
        code: number;
        total: number;
        message: string;
        data: UserInfo;
        success: boolean;
    }

    // 获取签名 nonce 的响应数据
    export interface NonceData {
        type: number;      // 登陆类型 1=注册， 2=登陆
        nonce: string;     // 签名用随机字符
    }

    export interface NonceResponse {
        code: number;
        total: number;
        message: string;
        data: NonceData;
        success: boolean;
    }
} 