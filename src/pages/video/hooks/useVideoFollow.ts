import { useUserProfile } from "@/pages/me/hooks/useUserProfile";
import { useState, useRef, useEffect, useCallback } from "react";

export const useVideoFollow = (userId: number) => {
    const { userInfo, followUser, unfollowUser, isFollowing, isUnfollowing } = useUserProfile(userId);


    // Optimistic follow state - start with server data
    const [optimisticFollowState, setOptimisticFollowState] = useState<boolean>(false);
    const followDebounceTimer = useRef<NodeJS.Timeout | null>(null);


    // Sync optimistic state with server data when userInfo changes
    useEffect(() => {
        setOptimisticFollowState(userInfo?.isFollowing === 1);
    }, [userInfo?.isFollowing]);


    // Cleanup follow debounce timer on component unmount
    useEffect(() => {
        return () => {
            if (followDebounceTimer.current) {
                clearTimeout(followDebounceTimer.current);
            }
        };
    }, []);

    // Optimistic follow handler - similar to handleLike
    const handleOptimisticFollow = useCallback(() => {
        if (followDebounceTimer.current) {
            clearTimeout(followDebounceTimer.current);
        }

        // Store the current state before toggling
        const currentFollowState = optimisticFollowState;

        // Perform optimistic update - toggle follow state
        setOptimisticFollowState(prevState => !prevState);

        followDebounceTimer.current = setTimeout(() => {
            if (currentFollowState) {
                // Was following, now unfollow
                unfollowUser({ followUserId: userId }).catch(() => {
                    // Revert on error
                    setOptimisticFollowState(userInfo?.isFollowing === 1);
                });
            } else {
                // Was not following, now follow
                followUser({ followUserId: userId }).catch(() => {
                    // Revert on error
                    setOptimisticFollowState(userInfo?.isFollowing === 1);
                });
            }
        }, 300); // 300ms debounce
    }, [optimisticFollowState, followUser, unfollowUser, userId, userInfo?.isFollowing]);


    return {
        followState: optimisticFollowState,
        handleOptimisticFollow,
    };
};