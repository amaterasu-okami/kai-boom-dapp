import React, { useCallback, useMemo } from "react";
import { notification } from "antd";
import classNames from "classnames";
import { ENV, NETWORK_CONFIG } from "@/constants/env";
import ManageWallet from "./manageWallet";
import { useAppKitNetwork } from "@reown/appkit/react";
import { AppKitNetwork } from "@reown/appkit/networks";
import { ButtonType } from ".";
import BorderButton from "@/components/buttons/border";
import DefaultButton from "@/components/buttons/default";
import PrimaryButton from "@/components/buttons/primary";
import { useIntl } from "@umijs/max";

interface SwitchChainProps {
  currentChain?: AppKitNetwork;
  buttonType: ButtonType;
  className?: string;
  text?: string;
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

function SwitchChain(props: SwitchChainProps) {
  const { switchNetwork } = useAppKitNetwork();

  const intl = useIntl();

  // Memoize default chain configuration
  const defaultChainConfig = useMemo(() => {
    const chains = NETWORK_CONFIG[ENV]?.chains;
    return chains && chains.length > 0 ? chains[0] : null;
  }, []);

  // Handle chain switch with error notification
  const handleSwitchChain = useCallback(async () => {
    try {
      if (!defaultChainConfig) {
        throw new Error("No default chain configuration available");
      }

      await switchNetwork(props.currentChain || defaultChainConfig);
    } catch (switchError) {
      notification.error({
        key: "switchNetworkError",
        message: "Switch Network Error",
        description:
          (switchError as Error)?.message || "Failed to switch network",
      });
    }
  }, [props.currentChain, defaultChainConfig, switchNetwork]);

  // Memoize button classes and styles
  const buttonClasses = useMemo(
    () => classNames(
      "relative flex flex-row items-center justify-center w-full h-12 cursor-pointer transition-all duration-300 ease-in-out gap-2.5 text-base",
      props.className
    ),
    [props.className],
  );

  return (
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
              id: "context.walletProvider.switchChain",
              defaultMessage: "Switch Chain",
            }),
          }}
          onClick={handleSwitchChain}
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
          icon={{
            asset: props.icon || (() => null),
          }}
          label={{
            text: props.text || intl.formatMessage({
              id: "context.walletProvider.switchChain",
              defaultMessage: "Switch Chain",
            }),
          }}
          onClick={handleSwitchChain}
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
          icon={{
            asset: props.icon || (() => null),
          }}
          label={{
            text: props.text || intl.formatMessage({
              id: "context.walletProvider.switchChain",
              defaultMessage: "Switch Chain",
            }),
          }}
          onClick={handleSwitchChain}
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
  )
};

export default React.memo(SwitchChain);
