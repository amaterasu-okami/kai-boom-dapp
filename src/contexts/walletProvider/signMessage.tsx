import React, { useState, useCallback, useMemo } from "react";
import { notification } from "antd";
import classNames from "classnames";
import ManageWallet from "./manageWallet";
import { useIntl } from "@umijs/max";
import { useAppKitAccount, useAppKitNetwork, useAppKitProvider } from "@reown/appkit/react";
import type { Provider as SolanaProvider } from '@reown/appkit-adapter-solana/react';
import { AppKitNetwork } from "@reown/appkit/networks";
import { ButtonType } from ".";
import BorderButton from "@/components/buttons/border";
import DefaultButton from "@/components/buttons/default";
import PrimaryButton from "@/components/buttons/primary";
import { DEBUG, DEFAULT_CHAIN, ENV, NETWORK_CONFIG } from "@/constants/env";
import { useSignMessage } from "wagmi";
import { userService } from "@/services/http/vn";

interface SignMessageProps {
  currentChain?: AppKitNetwork;
  buttonType: ButtonType;
  className?: string;
  text?: string;
  message?: string; // 支持自定义消息
  onSuccess?: (signature: string, address: string) => void; // 签名成功回调
  onError?: (error: any) => void; // 签名失败回调
  icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
    title?: string;
  }>;
  manageButton?: {
    text?: string;
    icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    className?: string;
  };
}

function SignMessage(props: SignMessageProps) {
  const [nonceLoading, setNonceLoading] = useState<boolean>(false);

  const intl = useIntl();

  const { address: eip155Address } = useAppKitAccount();
  const { chainId: eip155ChainId } = useAppKitNetwork();
  const { switchNetwork } = useAppKitNetwork();

  const { walletProvider: solanaProvider } = useAppKitProvider<SolanaProvider>('solana');
  const solanaAddress = solanaProvider?.publicKey?.toBase58();

  // EIP155
  const {
    isPending: isEIP155Pending,
    signMessageAsync,
    reset,
  } = useSignMessage();

  // 纯粹的消息签名功能
  const handleSignMessage = useCallback(async () => {
    if (!eip155Address) {
      notification.info({
        key: "signMessageError",
        message: intl.formatMessage({
          id: "error.signMessageError.message",
          defaultMessage: "Sign message failed",
        }),
        description: intl.formatMessage({
          id: "error.bindWalletNonceError.connectWallet",
          defaultMessage: "Please connect your wallet first",
        }),
      });
      return;
    }

    setNonceLoading(true);
    try {
      const targetChainId = props.currentChain?.id || DEFAULT_CHAIN[ENV].eip155.id;

      // 检查当前链 ID 是否匹配目标链 ID
      if (eip155ChainId !== targetChainId) {
        try {
          // 切换到目标网络
          await switchNetwork(props.currentChain || DEFAULT_CHAIN[ENV].eip155);
          // 等待切换完成
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (switchError) {
          notification.error({
            key: "switchNetworkError",
            message: intl.formatMessage({
              id: "error.switchNetworkError.message",
              defaultMessage: "Switch network failed",
            }),
            description: (switchError as Error)?.message || intl.formatMessage({
              id: "error.switchNetworkError.switchManually",
              defaultMessage: "Please switch network manually",
            }),
          });
          setNonceLoading(false);
          return;
        }
      }

      // 使用自定义消息或获取 nonce
      let messageToSign = props.message;
      if (!messageToSign) {
        const { data: { nonce } } = await userService.genSignNonce(eip155Address as `0x${string}`);
        messageToSign = nonce || "";
      }

      const signature = await signMessageAsync({
        account: eip155Address as `0x${string}`,
        message: messageToSign,
      });

      // 调用成功回调
      props.onSuccess?.(signature, eip155Address);

      notification.success({
        key: "signMessageSuccess",
        message: intl.formatMessage({
          id: "success.signMessageSuccess.message",
          defaultMessage: "Message signed successfully",
        }),
      });

    } catch (error: any) {
      DEBUG && console.error("Sign message error", error);

      // 处理链 ID 不匹配错误
      if (error?.name === "ConnectorChainMismatchError" ||
        (error?.message && error.message.includes("chain of the connector") && error.message.includes("does not match"))) {
        try {
          // 从错误消息中提取目标链 ID
          const targetChainIdMatch = error.message.match(/The current chain of the connector \(id: (\d+)\)/);
          const targetChainId = targetChainIdMatch ? parseInt(targetChainIdMatch[1]) : DEFAULT_CHAIN[ENV].eip155.id;

          // 找到对应的网络配置
          const targetNetwork = Object.values(NETWORK_CONFIG[ENV].chains)
            .find(chain => chain.id === targetChainId);

          if (targetNetwork) {
            await switchNetwork(targetNetwork);
            // 等待切换完成后重试
            await new Promise(resolve => setTimeout(resolve, 1000));
            // 重新尝试签名 (但要避免无限递归)
            setNonceLoading(false);
            setTimeout(() => handleSignMessage(), 500);
            return;
          }
        } catch (switchError) {
          notification.error({
            key: "switchNetworkError",
            message: intl.formatMessage({
              id: "error.switchNetworkError.message",
              defaultMessage: "Switch network failed",
            }),
            description: (switchError as Error)?.message || intl.formatMessage({
              id: "error.switchNetworkError.switchManually",
              defaultMessage: "Please switch network manually",
            }),
          });
        }
      } else {
        if (error?.name === "ConnectorChainMismatchError") return;
        
        // 调用错误回调
        props.onError?.(error);
        
        notification.info({
          key: "signMessageError",
          message: intl.formatMessage({
            id: "error.signMessageError.message",
            defaultMessage: "Sign message failed",
          }) + ` ${!!error?.response?.status ? `(Code: ${error?.response?.status})` : ""}`,
          description:
            error?.response?.data?.detail ||
            error?.response?.data?.error_description ||
            error?.message ||
            intl.formatMessage({
              id: "error.signMessageError.getPayloadFailed",
              defaultMessage: "Get wallet payload failed",
            }),
        });
      }
    } finally {
      setNonceLoading(false);
      reset();
    }
  }, [
    props.currentChain,
    props.message,
    props.onSuccess,
    props.onError,
    eip155Address,
    eip155ChainId,
    switchNetwork,
    signMessageAsync,
    intl,
    reset,
  ]);

  // Memoize button classes and styles
  const buttonClasses = useMemo(
    () => classNames(
      "relative flex flex-row items-center justify-center w-full h-12 cursor-pointer transition-all duration-300 ease-in-out gap-2.5 text-base",
      props.className
    ),
    [props.className],
  );

  return (
    <>
      <div className="flex flex-row items-stretch justify-center w-full">
        {props.buttonType === "border" && (
          <BorderButton
            block
            className={classNames(
              buttonClasses,
              "flex-[6]",
              "rounded-r-none",
              "border-r-0",
            )}
            icon={props.icon ? {
              asset: props.icon
            } : undefined}
            label={{
              text: props.text || intl.formatMessage({
                id: "context.walletProvider.signMessage",
                defaultMessage: "Sign Message",
              }),
            }}
            loading={nonceLoading || isEIP155Pending}
            onClick={handleSignMessage}
          />
        )}

        {props.buttonType === "default" && (
          <DefaultButton
            block
            className={classNames(
              buttonClasses,
              "flex-[6]",
              "rounded-r-none",
            )}
            icon={props.icon ? {
              asset: props.icon
            } : undefined}
            label={{
              text: props.text || intl.formatMessage({
                id: "context.walletProvider.signMessage",
                defaultMessage: "Sign Message",
              }),
            }}
            loading={nonceLoading || isEIP155Pending}
            onClick={handleSignMessage}
          />
        )}

        {props.buttonType === "primary" && (
          <PrimaryButton
            block
            className={classNames(
              buttonClasses,
              "flex-[6]",
              "rounded-r-none",
            )}
            icon={props.icon ? {
              asset: props.icon
            } : undefined}
            label={{
              text: props.text || intl.formatMessage({
                id: "context.walletProvider.signMessage",
                defaultMessage: "Sign Message",
              }),
            }}
            loading={nonceLoading || isEIP155Pending}
            onClick={handleSignMessage}
          />
        )}

        <ManageWallet
          buttonType={props.buttonType}
          className={classNames(
            props.manageButton?.className || '',
            "flex-[4]",
            "rounded-l-none",
            props.buttonType === "border" ? "border-l-0" : "",
          )}
          text={props.manageButton?.text}
          icon={props.manageButton?.icon}
        />
      </div>
    </>
  );
};

export default React.memo(SignMessage);
