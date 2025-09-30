import { useState } from 'react';
import { useModel } from '@umijs/max';
import { notification } from 'antd';
import { userService } from '@/services/http/vn/user.service';
import { LOCAL_ACCESS_TOKEN, LOCAL_ACCESS_TOKEN_EXPIRE } from '@/constants/stroage';
import { UserTypes } from '@/types/user';
import { DEBUG } from '@/constants/env';

export interface WalletLoginParams {
  address: string;
  // signature: string;
  chainId: string;
  inviterCode?: string;
  kolInviterCode?: string;
}

export const useWalletLogin = () => {
  const [isLogging, setIsLogging] = useState(false);
  const { setAccessToken, setAccessTokenExpire } = useModel('states.account');
  const { cleanAccessToken } = useModel('effects.account');

  const login = async (params: WalletLoginParams): Promise<UserTypes.UserInfo | null> => {
    setIsLogging(true);
    
    try {
      const loginResponse = await userService.login({
        walletType: 1, // 钱包类型：1=ETH
        chainId: params.chainId, // 链ID
        address: params.address,
        // signature: params.signature,
      });

      if (loginResponse.success && loginResponse.data.token) {
        // 存储访问令牌
        localStorage.setItem(LOCAL_ACCESS_TOKEN, loginResponse.data.token);
        // 设置token过期时间为24小时后
        const expireTime = Date.now() + 24 * 60 * 60 * 1000;
        localStorage.setItem(LOCAL_ACCESS_TOKEN_EXPIRE, expireTime.toString());

        // 更新状态
        setAccessToken(loginResponse.data.token);
        setAccessTokenExpire(expireTime);

        DEBUG && console.log('Login successful:', loginResponse.data);
        return loginResponse.data;
      } else {
        throw new Error(loginResponse.message || 'Login failed');
      }
    } catch (error: any) {
      DEBUG && console.error('登录错误:', error);
      
      // 处理401错误
      if (error?.response?.status === 401) {
        cleanAccessToken();
      }
      
      notification.error({
        key: "loginError",
        message: "登录失败",
        description: error?.response?.data?.message || error?.message || "请稍后重试",
      });
      
      throw error;
    } finally {
      setIsLogging(false);
    }
  };

  return {
    login,
    isLogging,
  };
}; 