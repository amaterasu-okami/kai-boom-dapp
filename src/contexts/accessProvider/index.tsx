import React, { useState, useCallback, useEffect } from "react";
import { useModel } from "@umijs/max";
import { notification } from "antd";
import { useIntl } from "@umijs/max";
import { useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";
import { useWalletLogin } from "@/hooks/useWalletLogin";
import { handleHttpError } from "@/services/http/error";
import { DEBUG } from "@/constants/env";
import Entry from "./entry";

export type AccessMode = "entry";

interface AccessContextValue {
  handleWalletLogin: () => Promise<void>;
  isLoggingIn: boolean;
  loginFailed: boolean;
  retryLogin: () => void;
}

export const AccessProvider = ({ children }: { children: React.ReactNode }) => {
  const { accessToken } = useModel("states.account");
  const { cleanAccessToken } = useModel("effects.account");
  const { login: walletLogin, isLogging } = useWalletLogin();
  
  const [mode, setMode] = useState<AccessMode>("entry");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);

  const intl = useIntl();
  const { address: eip155Address } = useAppKitAccount();
  const { chainId: eip155ChainId } = useAppKitNetwork();

  // 重试登录函数
  const retryLogin = useCallback(() => {
    setLoginFailed(false);
  }, []);

  // 统一的钱包登录处理
  const handleWalletLogin = useCallback(async () => {
    // 如果已经登录失败，不要自动重试
    if (loginFailed) {
      return;
    }

    if (!eip155Address) {
      notification.info({
        key: "loginError",
        message: intl.formatMessage({
          id: "error.loginError.message",
          defaultMessage: "Login failed",
        }),
        description: intl.formatMessage({
          id: "error.bindWalletNonceError.connectWallet",
          defaultMessage: "Please connect your wallet first",
        }),
      });
      return;
    }

    setIsLoggingIn(true);
    try {
      const userInfo = await walletLogin({
        address: eip155Address,
        chainId: eip155ChainId?.toString() || '',
      });

      if (userInfo) {
        notification.success({
          key: "loginSuccess",
          message: intl.formatMessage({
            id: "success.loginSuccess.message",
            defaultMessage: "Login successful",
          }),
          description: intl.formatMessage({
            id: "success.loginSuccess.description",
            defaultMessage: "You can now access your account and start using the application.",
          }),
        });

        // 登录成功，重置失败状态
        setLoginFailed(false);
        // 不需要刷新页面，accessToken 更新后会自动显示 children
      }
    } catch (error: any) {
      await handleHttpError({
        error,
        cleanAccessToken,
      });
      DEBUG && console.error("Wallet login error", error);
      
      // 设置登录失败状态，阻止自动重试
      setLoginFailed(true);
      
      notification.info({
        key: "loginFailed",
        message: intl.formatMessage({
          id: "error.loginError.message",
          defaultMessage: "Login failed",
        }),
        description:
          error?.response?.data?.error_description ||
          intl.formatMessage({
            id: "error.pleaseTryAgainLater",
            defaultMessage: "Please try again later",
          }),
      });
    } finally {
      setIsLoggingIn(false);
    }
  }, [eip155Address, eip155ChainId, walletLogin, cleanAccessToken, loginFailed]);

  // 当钱包地址变化时，重置登录失败状态
  useEffect(() => {
    if (eip155Address) {
      setLoginFailed(false);
    }
  }, [eip155Address]);

  const contextValue: AccessContextValue = {
    handleWalletLogin,
    isLoggingIn: isLoggingIn || isLogging,
    loginFailed,
    retryLogin,
  };

  return (
    <AccessContext.Provider value={contextValue}>
      {!!accessToken && children}
      {!accessToken && (
        <>
          {mode === "entry" && (
            <Entry />
          )}
        </>
      )}
    </AccessContext.Provider>
  )
};

export const AccessContext = React.createContext<AccessContextValue>({
  handleWalletLogin: async () => {},
  isLoggingIn: false,
  loginFailed: false,
  retryLogin: () => {},
});

export const useAccess = () => React.useContext(AccessContext);