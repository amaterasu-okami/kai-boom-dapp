import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useModel } from "@umijs/max";
import { CHAIN_MAP, NETWORK_CONFIG, ENV, DEBUG, DEFAULT_CHAIN } from "@/constants/env";
import { useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";
import { AppKitNetwork } from "@reown/appkit/networks";

import ConnectWallet from "./connectWallet";
import SwitchChain from "./switchChain";

export type WalletStep = "connect" | "switchChain" | "callback";
export type ButtonType = "border" | "default" | "primary";

interface WalletProviderProps {
  children: React.ReactNode;
  buttonType: ButtonType;
  currentChain?: AppKitNetwork;
  callback?: () => void;
  className?: string;
  style?: React.CSSProperties;
  connectButton?: {
    text: string;
    icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    className?: string;
  };
  switchButton?: {
    text: string;
    icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    className?: string;
  };
  manageButton?: {
    text?: string;
    icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    className?: string;
  };
}

export default function WalletProvider(props: WalletProviderProps) {
  const { setChainNamespace } = useModel("states.wallet");

  const [walletStep, setWalletStep] = useState<WalletStep>("connect");

  // 添加連接狀態追蹤
  const { caipNetwork, caipNetworkId, chainId } = useAppKitNetwork();
  const eip155Account = useAppKitAccount({ namespace: "eip155" });

  const { switchNetwork } = useAppKitNetwork();

  // 檢查任一錢包是否已連接
  const isAnyWalletConnected = useMemo(() => {
    const evm = eip155Account.isConnected && !!eip155Account.address;
    return evm;
  }, [eip155Account]);

  // Determine wallet step logic with connection attempt handling
  const determineWalletStep = useCallback(() => {
    // 檢查是否有任何錢包連接
    if (!isAnyWalletConnected) {
      return "connect";
    }

    // 檢查鏈是否被支持
    const isChainSupported = (() => {
      if (!chainId) return false;
      return !!NETWORK_CONFIG[ENV].chains?.find((chain) => chain.id === chainId);
    })();

    // 檢查是否是指定的鏈
    const isCorrectChain = (() => {
      if (!chainId) return false;
      return !props.currentChain || props.currentChain.id === chainId;
    })();

    // 如果鏈不被支持或不是指定的鏈，需要切換鏈
    if (!isChainSupported || !isCorrectChain) {
      return "switchChain";
    }

    // 钱包连接和网络都正确，直接回调
    return "callback";
  }, [
    isAnyWalletConnected,
    walletStep,
    chainId,
    props.currentChain,
  ]);

  // Update wallet step and chain namespace
  useEffect(() => {
    const nextStep = determineWalletStep();

    // 只有當步驟真正改變時才更新
    if (nextStep !== walletStep) {
      setWalletStep(nextStep);
    }

    // 設置鏈命名空間
    if (!!chainId && CHAIN_MAP[chainId.toString()]) {
      setChainNamespace(() => {
        DEBUG && console.log("Set chain namespace", CHAIN_MAP[chainId.toString()]);
        return CHAIN_MAP[chainId.toString()]?.chainNamespace
      });
    }

    if (DEBUG) {
      console.log("WalletStep", nextStep);
      console.log("EIP155 Address", eip155Account.address);
      console.log("Connect ChainId", chainId);
      console.log("Connect CAIPNetwork", caipNetwork?.id);
      console.log("Connect CAIPNetworkId", caipNetworkId);
    }
  }, [
    eip155Account,
    chainId,
    caipNetwork,
    caipNetworkId,
    props.currentChain,
    determineWalletStep,
  ]);

  // 判斷當前namespace是否對應地址
  useEffect(() => {
    if (!!eip155Account?.address && caipNetwork?.chainNamespace !== "eip155") {
      switchNetwork(DEFAULT_CHAIN[ENV]?.eip155);
    }
  }, [eip155Account, caipNetwork]);

  // Trigger callback when reaching callback step
  useEffect(() => {
    if (props.callback && walletStep === "callback") {
      props.callback();
    }
  }, [walletStep, props.callback]);

  // Memoized render props for better performance
  const renderProps = useMemo(() => ({
    props,
  }), [props]);

  return (
    <div
      style={props.style}
      className={`flex flex-col items-center justify-center w-full ${props.className || ''}`}
    >
      {walletStep === "connect" && (
        <ConnectWallet
          buttonType={renderProps.props.buttonType}
          className={renderProps.props.connectButton?.className}
          text={renderProps.props.connectButton?.text}
          icon={renderProps.props.connectButton?.icon}
        />
      )}
      {walletStep === "switchChain" && (
        <SwitchChain
          currentChain={renderProps.props.currentChain}
          buttonType={renderProps.props.buttonType}
          className={renderProps.props.switchButton?.className}
          text={renderProps.props.switchButton?.text}
          icon={renderProps.props.switchButton?.icon}
          manageButton={{
            text: renderProps.props.manageButton?.text,
            icon: renderProps.props.manageButton?.icon,
            className: renderProps.props.manageButton?.className,
          }}
        />
      )}
      {walletStep === "callback" && props.children}
    </div>
  )
};