import { DEBUG } from "@/constants/env";
import { LOCAL_ACCESS_TOKEN, LOCAL_ACCESS_TOKEN_EXPIRE } from "@/constants/stroage";
import { handleHttpError } from "@/services/http/error";
import { useModel } from "@umijs/max";
import { notification } from "antd";
import { useEffect } from "react";
import { useDisconnect } from "@reown/appkit/react";

export default () => {
  const {
    accessToken,
    accessTokenExpire,
    setAccessToken,
    setAccessTokenExpire,
    setIsUserInfoLoading,
  } = useModel("states.account");

  const { disconnect } = useDisconnect();

  // useEffect(() => {
  //   if (!accessToken) return;
  //   setIsUserInfoLoading(true);
  //   const fetchUserInfo = async () => {
  //     try {
  //       const res = await GetUserInfo(accessToken);
  //       setUserInfo(res.data);
  //     } catch (error) {
  //       await handleHttpError({
  //         error,
  //         cleanAccessToken,
  //       });
  //       DEBUG && console.error("Error fetching user info:", error);
  //     } finally {
  //       setIsUserInfoLoading(false);
  //     }
  //   };

  //   fetchUserInfo();
  // }, [accessToken]);

  // Check access token expire
  useEffect(() => {
    if (!accessTokenExpire) return;
    const timer = setInterval(() => {
      if (!!accessTokenExpire && accessTokenExpire < new Date().getTime()) {
        cleanAccessToken();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [accessTokenExpire]);

  // Clean access token
  const cleanAccessToken = async () => {
    try {
      // Disconnect wallet to prevent auto-reconnect after logout
      await disconnect();
      DEBUG && console.log('Wallet disconnected successfully');
    } catch (error) {
      DEBUG && console.warn('Failed to disconnect wallet:', error);
      // Continue with logout even if wallet disconnect fails
    }
    
    localStorage.removeItem(LOCAL_ACCESS_TOKEN);
    localStorage.removeItem(LOCAL_ACCESS_TOKEN_EXPIRE);
    setAccessToken(null);
    setAccessTokenExpire(null);
    window.location.reload();
  };

  return {
    cleanAccessToken,
  };
};