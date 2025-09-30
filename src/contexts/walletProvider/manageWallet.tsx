import React, { useMemo } from "react";
import classNames from "classnames";
import {
  useAppKit,
  useAppKitAccount,
} from "@reown/appkit/react";
import { useIntl, useModel } from "@umijs/max";
import { ButtonType } from ".";
import BorderButton from "@/components/buttons/border";
import DefaultButton from "@/components/buttons/default";
import PrimaryButton from "@/components/buttons/primary";

interface ManageWalletProps {
  buttonType: ButtonType;
  className?: string;
  text?: string;
  icon?: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
    title?: string;
  }>;
}

function ManageWallet(props: ManageWalletProps) {
  const { chainNamespace } =
    useModel("states.wallet");

  const { open } = useAppKit();

  const intl = useIntl();

  const eip155Account = useAppKitAccount({ namespace: "eip155" });

  // Memoize address display to prevent unnecessary re-renders
  const displayAddress = useMemo(() => {
    switch (chainNamespace) {
      case "eip155":
        if (!eip155Account?.address) return intl.formatMessage({
          id: "context.walletProvider.manageWallet",
          defaultMessage: "Manage Wallet",
        });
        return `${eip155Account?.address?.slice(0, 6)}...${eip155Account?.address?.slice(-4)}`;
      default:
        return intl.formatMessage({
          id: "context.walletProvider.manageWallet",
          defaultMessage: "Manage Wallet",
        });
    }
  }, [chainNamespace, eip155Account]);

  const handleOpenWallet = () => {
    open({ view: "Account" });
  };

  const buttonClasses = useMemo(
    () => classNames(
      // walletProviderItemSmall 樣式轉換
      "flex-1 relative flex flex-row items-center justify-center w-[30%] h-full cursor-pointer transition-all duration-300 ease-in-out text-base gap-2.5",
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
            text: props.text || displayAddress,
          }}
          onClick={handleOpenWallet}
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
            text: props.text || displayAddress,
          }}
          onClick={handleOpenWallet}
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
            text: props.text || displayAddress,
          }}
          onClick={handleOpenWallet}
        />
      )}
    </>
  )
};

export default React.memo(ManageWallet);