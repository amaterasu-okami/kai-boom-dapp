import { getAPIClient } from "@/services/core/apiClient";
import { UserTypes } from '@/types/user';

const userClient = getAPIClient('user');

export const userService = {
    /**
     * 获取当前登录用户详细信息
     * 通过Authorization header中的token获取用户信息，无需传递参数
     * 
     * @example
     * ```typescript
     * // 获取当前用户信息
     * const response = await userService.getCurrentUserInfo();
     * console.log(response.data.nickname); // 当前用户昵称
     * ```
     */
    async getCurrentUserInfo(): Promise<UserTypes.UserInfoResponse> {
        const response = await userClient.get(`/user/page/detail`);
        return response.data;
    },

    /**
     * 根据用户ID获取他人用户信息
     * 使用 GET /user/page/others-detail API
     * 
     * @param visitUid 要查看的用户ID
     * @returns 用户信息响应
     * 
     * @example
     * ```typescript
     * // 查看ID为123的用户信息
     * const response = await userService.getUserInfoByUid(123);
     * console.log(response.data.nickname); // 用户昵称
     * console.log(response.data.isFollowing); // 是否已关注该用户
     * ```
     */
    async getUserInfoByUid(visitUid: string | number): Promise<UserTypes.UserInfoResponse> {
        const response = await userClient.get(`/user/page/others-detail`, {
            params: { visitUid }
        });
        return response.data;
    },

    /**
     * 获取用户信息的统一方法
     * 
     * @param uid 用户ID，如果不提供则获取当前用户信息
     * @returns 用户信息响应
     * 
     * @example
     * ```typescript
     * // 获取当前用户信息
     * const currentUser = await userService.getUserInfo();
     * 
     * // 获取指定用户信息
     * const otherUser = await userService.getUserInfo(123);
     * ```
     */
    async getUserInfo(uid?: string | number): Promise<UserTypes.UserInfoResponse> {
        if (uid) {
            return this.getUserInfoByUid(uid);
        } else {
            return this.getCurrentUserInfo();
        }
    },

    async genSignNonce(address: string, type: string = "1"): Promise<UserTypes.NonceResponse> {
        const response = await userClient.get(`/user/genSignNonce`, {
            params: { address, type }
        });
        return response.data;
    },

    async login(params: UserTypes.LoginParams): Promise<UserTypes.LoginResponse> {
        const response = await userClient.post(`user/login`, params);
        return response.data;
    },

    async getUserFollowersAndFollowing(params: UserTypes.UserFollowersAndFollowingParams): Promise<UserTypes.FollowInfoListResponse> {
        const response = await userClient.get(`/followFans/getFollowInfoList`, { params });
        return response.data;
    },

    async followUser(params: UserTypes.FollowActionParams): Promise<UserTypes.FollowActionResponse> {
        const response = await userClient.post(`/followFans/follow`, params);
        return response.data;
    },

    async unfollowUser(params: UserTypes.FollowActionParams): Promise<UserTypes.FollowActionResponse> {
        const response = await userClient.post(`/followFans/cancelFollow`, params);
        return response.data;
    },

    /**
     * 更新用户信息
     * @param data 用户信息更新参数
     * @returns 更新结果
     */
    async updateUserProfile(data: UserTypes.UpdateUserProfileParams): Promise<UserTypes.UpdateUserProfileResponse> {
        const response = await userClient.put<UserTypes.UpdateUserProfileResponse>(
            'user/editUserInfo',
            data
        );
        return response.data;
    },

};