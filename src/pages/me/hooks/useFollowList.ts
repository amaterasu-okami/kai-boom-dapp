import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/http/vn/user.service';
import { UserTypes } from '@/types/user';

export const useFollowList = (params: UserTypes.UserFollowersAndFollowingParams) => {
    const { data, isLoading, error } = useQuery({
        queryKey: ['followList', params.visitUid, params.type],
        queryFn: () => userService.getUserFollowersAndFollowing(params),
        enabled: !!params.visitUid,
    });

    return {
        followList: data?.data.rows,
        total: data?.data.total,
        isLoading,
        error,
    };
}; 