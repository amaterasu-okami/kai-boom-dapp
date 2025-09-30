import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { userService } from '@/services/http/vn/user.service';
import { UserTypes } from '@/types/user';
import { useAccount } from 'wagmi';
import { useModel } from '@umijs/max';
import { LOCAL_ACCESS_TOKEN } from '@/constants/stroage';
import { message } from 'antd';
import { tradingService } from '@/services/http/vn/trading.service';
import { videoService } from '@/services/http/vn/video.service';
import { VideoTypes } from '@/types/video';
import { TradingTypes } from '@/types/trading';
import { useAvatarUpload } from '@/hooks/useFileUpload';

/**
 * 用户资料管理Hook
 * 支持查看当前用户或其他用户的资料信息
 * 
 * @param uid 用户ID，如果不提供则查看当前用户资料
 * @returns 用户资料相关的数据和操作方法
 * 
 * @example
 * ```typescript
 * // 查看当前用户资料
 * const { userInfo, isLoadingUserInfo } = useUserProfile();
 * 
 * // 通过用户ID查看其他用户资料
 * const { userInfo } = useUserProfile(123);
 * 
 * // 字符串形式的用户ID
 * const { userInfo } = useUserProfile('123');
 * ```
 */
export const useUserProfile = (uid?: string | number) => {
    const { address: currentAddress } = useAccount();
    const { accessToken } = useModel("states.account");
    const queryClient = useQueryClient();
    
    // 统一的查询键 - 只使用uid，当uid为空时表示查看自己
    const userQueryKey = uid ? ['userInfo', uid] : ['userInfo', 'current'];

    const { data: userInfo, isLoading: isLoadingUserInfo } = useQuery({
        queryKey: userQueryKey,
        queryFn: () => {
            if (uid) {
                // 查看其他用户资料，使用用户ID查询API
                return userService.getUserInfoByUid(uid);
            } else {
                // 查看自己的资料，使用当前用户信息API
                return userService.getCurrentUserInfo();
            }
        },
        staleTime: 5 * 60 * 1000, // 5分钟内数据被认为是新鲜的，不会重新请求
        gcTime: 10 * 60 * 1000, // 10分钟后清理缓存
        retry: 2, // 失败后重试2次
        enabled: !uid || !!accessToken, // 查看他人资料时总是启用，查看自己时需要登录
        select: (response) => response.data,
    });

    const { data: userMarketCap, isLoading: isLoadingUserMarketCap } = useQuery({
        queryKey: ['userMarketCap', currentAddress],
        queryFn: () => tradingService.getUserMarketData(currentAddress!),
        enabled: !!currentAddress,
        staleTime: 2 * 60 * 1000, // 2分钟缓存
        select: (response) => response.totalMarketCap,
    });

    const { mutateAsync: updateProfile, isPending: isUpdatingProfile } = useMutation({
        mutationFn: (data: UserTypes.UpdateUserProfileParams) => userService.updateUserProfile(data),
        onSuccess: () => {
            // 只无效化相关的查询
            queryClient.invalidateQueries({ queryKey: userQueryKey });
        },
    });

    const { mutateAsync: followUser, isPending: isFollowing } = useMutation({
        mutationFn: (params: UserTypes.FollowActionParams) => userService.followUser(params),
        onSuccess: () => {
            // 无效化用户信息和关注列表
            queryClient.invalidateQueries({ queryKey: userQueryKey });
            queryClient.invalidateQueries({ queryKey: ['followList', userInfo?.uid] });
        },
    });

    const { mutateAsync: unfollowUser, isPending: isUnfollowing } = useMutation({
        mutationFn: (params: UserTypes.FollowActionParams) => userService.unfollowUser(params),
        onSuccess: () => {
            // 无效化用户信息和关注列表
            queryClient.invalidateQueries({ queryKey: userQueryKey });
            queryClient.invalidateQueries({ queryKey: ['followList', userInfo?.uid] });
        },
    });

    // 使用新的头像上传 hook
    const avatarUploadMutation = useAvatarUpload(async (avatarUrl) => {
        // 上传成功后更新用户信息
        await updateProfile({ headImg: avatarUrl });
        queryClient.invalidateQueries({ queryKey: userQueryKey });
    });

    const uploadAvatar = async ({ file, onProgress }: { file: File; onProgress?: (progress: number) => void }) => {
        // 检查用户是否已登录
        if (!accessToken) {
            throw new Error('User not authenticated, please connect wallet first');
        }

        return avatarUploadMutation.mutateAsync({ file, onProgress });
    };

    const isUploadingAvatar = avatarUploadMutation.isPending;

    // 使用 react-query 的 useInfiniteQuery 获取用户交易记录（支持分页）
    const {
        data: transactionsData,
        isLoading: isLoadingTransactions,
        fetchNextPage: fetchNextTransactionPage,
        hasNextPage: hasNextTransactionPage,
        refetch: refetchTransactions,
    } = useInfiniteQuery<TradingTypes.UserTransactionListResponse, Error>({
        queryKey: ['userTransactions', userInfo?.uid],
        queryFn: async ({ pageParam = 1 }) => {
            if (!userInfo?.uid) throw new Error('User ID not available');
            
            const response = await tradingService.getUserTransactions({
                userId: userInfo.uid,
                pageNumber: pageParam as number,
                pageSize: 20,
            });
            return response;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const { _meta } = lastPage;
            if (_meta.currentPage < _meta.pageCount) {
                return _meta.currentPage + 1;
            }
            return undefined;
        },
        enabled: !!userInfo?.uid,
        staleTime: 30 * 1000, // 30秒缓存交易数据
    });

    // 从 infinite query 数据中提取交易记录列表
    const transactions = transactionsData?.pages.flatMap(page => page.list) || [];
    const transactionsPagination = {
        currentPage: transactionsData?.pages[transactionsData.pages.length - 1]?._meta.currentPage || 1,
        pageCount: transactionsData?.pages[0]?._meta.pageCount || 1,
        totalCount: transactionsData?.pages[0]?._meta.totalCount || 0,
        hasMore: hasNextTransactionPage || false,
    };

    const {
        data: userVideosRawData,
        isLoading: isLoadingUserVideos,
        fetchNextPage,
        hasNextPage,
        refetch: refetchUserVideos,
    } = useInfiniteQuery<VideoTypes.UserVideoResponse['data'], Error>({
        queryKey: ['userVideos', userInfo?.uid, currentAddress],
        queryFn: async ({ pageParam = 1 }) => {
            if (!userInfo?.uid) throw new Error('User ID not available');
            
            const queryParams: VideoTypes.UserVideoQueryParams = {
                kolUserId: userInfo?.uid,
                sortType: 1,
                pageNum: pageParam as number,
                pageSize: 20,
                address: currentAddress,
            };
            
            const response = await videoService.fetchVideosByUserId(queryParams);
            if (response.code === 200 && response.data) {
                return response.data;
            }
            throw new Error('Failed to fetch videos');
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (lastPage.videoInfos.pageNum < lastPage.videoInfos.maxPage) {
                return lastPage.videoInfos.pageNum + 1;
            }
            return undefined;
        },
        enabled: !!userInfo?.uid,
        staleTime: 60 * 1000, // 1分钟缓存视频数据
    });

    // 从 infinite query 数据中提取视频列表
    const userVideos = userVideosRawData?.pages.flatMap(page => page.videoInfos.list) || [];
    const userVideosPagination = {
        pageNum: userVideosRawData?.pages[userVideosRawData.pages.length - 1]?.videoInfos.pageNum || 1,
        pageSize: userVideosRawData?.pages[0]?.videoInfos.pageSize || 20,
        total: userVideosRawData?.pages[0]?.videoInfos.total || 0,
        hasMore: hasNextPage || false,
    };

    // 重命名一些函数以保持向后兼容
    const refreshTransactions = () => refetchTransactions();
    const loadMoreTransactions = () => fetchNextTransactionPage();
    const refreshUserVideos = () => refetchUserVideos();
    const loadMoreUserVideos = () => fetchNextPage();

    return {
        userInfo,
        isLoadingUserInfo,
        userMarketCap,
        isLoadingUserMarketCap,
        updateProfile,
        isUpdatingProfile,
        followUser,
        isFollowing,
        unfollowUser,
        isUnfollowing,
        uploadAvatar,
        isUploadingAvatar,
        transactions,
        isLoadingTransactions,
        transactionsPagination,
        refreshTransactions,
        loadMoreTransactions,
        // 用户视频相关
        userVideos,
        userVideosRawData,
        isLoadingUserVideos,
        userVideosPagination,
        refreshUserVideos,
        loadMoreUserVideos,
    };
}; 