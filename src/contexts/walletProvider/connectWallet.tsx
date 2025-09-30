import React, { useCallback, useMemo } from "react";
import classNames from "classnames";
import { useAppKit } from "@reown/appkit/react";
import { ButtonType } from ".";
import BorderButton from "@/components/buttons/border";
import DefaultButton from "@/components/buttons/default";
import PrimaryButton from "@/components/buttons/primary";
import { useIntl } from "@umijs/max";

interface ConnectWalletProps {
  buttonType: ButtonType;
  className?: string;
  text?: string;
  icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
    title?: string;
  }>;
}

function ConnectWallet(props: ConnectWalletProps) {
  const { open } = useAppKit();

  const intl = useIntl();

  const handleConnectWallet = useCallback(() => {
    open();
  }, [open]);

  const buttonClasses = useMemo(
    () => classNames(
      "relative flex flex-row items-center justify-center w-full h-12 cursor-pointer transition-all duration-300 ease-in-out gap-2.5 text-base",
      props.className
    ),
    [props.className],
  );

  return (
    <>
      {props.buttonType === "border" && (
        <BorderButton
          block
          className={buttonClasses}
          icon={props.icon ? {
            asset: props.icon
          } : undefined}
          label={{
            text: props.text || intl.formatMessage({
              id: "context.walletProvider.connectWallet",
              defaultMessage: "Connect Wallet",
            }),
          }}
          onClick={handleConnectWallet}
        />
      )}

      {props.buttonType === "default" && (
        <DefaultButton
          block
          className={buttonClasses}
          icon={{
            asset: props.icon || (() => null),
          }}
          label={{
            text: props.text || intl.formatMessage({
              id: "context.walletProvider.connectWallet",
              defaultMessage: "Connect Wallet",
            }),
          }}
          onClick={handleConnectWallet}
        />
      )}

      {props.buttonType === "primary" && (
        <PrimaryButton
          block
          className={buttonClasses}
          icon={{
            asset: props.icon || (() => null),
          }}
          label={{
            text: props.text || intl.formatMessage({
              id: "context.walletProvider.connectWallet",
              defaultMessage: "Connect Wallet",
            }),
          }}
          onClick={handleConnectWallet}
        />
      )}
    </>
  );
};

export default React.memo(ConnectWallet);