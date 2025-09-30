import { LOCAL_ACCESS_TOKEN, LOCAL_ACCESS_TOKEN_EXPIRE } from "@/constants/stroage";
import { useState } from "react";

export default () => {
  const accessTokenCache = localStorage.getItem(LOCAL_ACCESS_TOKEN);
  const accessTokenExpireCache = localStorage.getItem(LOCAL_ACCESS_TOKEN_EXPIRE);

  const [accessToken, setAccessToken] = useState<string | null>(accessTokenCache);
  const [accessTokenExpire, setAccessTokenExpire] = useState<number | null>(
    accessTokenExpireCache ? parseInt(accessTokenExpireCache) : null,
  );

  const [isUserInfoLoading, setIsUserInfoLoading] = useState<boolean>(true);

  return {
    accessToken,
    setAccessToken,
    accessTokenExpire,
    setAccessTokenExpire,
    isUserInfoLoading,
    setIsUserInfoLoading,
  };
};