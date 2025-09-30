import React from "react";
import { Spin } from "antd";
import { ReactComponent as LoadingIcon } from "@/assets/icons/loading.svg";
import classNames from "classnames";

export interface PrimaryButtonType {
  icon?: {
    asset: React.FunctionComponent<React.SVGProps<SVGSVGElement> & {
      title?: string;
    }>;
    size?: string;
    position?: "left" | "right";
    className?: string;
  };
  label?: {
    text: string | React.ReactNode;
    color?: string;
    size?: string;
    weight?: string;
    className?: string;
  };
  danger?: boolean;
  block?: boolean;
  padding?: string;
  margin?: string;
  gap?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function PrimaryButton(props: PrimaryButtonType) {
  const baseClasses = classNames(
    // 基本布局
    "group flex flex-row justify-center items-center h-full",
    // 邊框和背景
    "border-0 rounded-full",
    // 間距和文字
    "p-3",
    "gap-x-2",
    "gap-y-4",
    "whitespace-nowrap",
    // 游標和轉場
    "cursor-pointer transition-all duration-300 ease-in-out",
    // 條件樣式 - 一般按鈕
    {
      // Primary 按鈕樣式
      "bg-[var(--vn-primary-button-background-color)]": !props.danger,
      "hover:bg-[var(--vn-primary-button-hover-background-color)]": !props.danger,
      "active:bg-[var(--vn-primary-button-active-background-color)]": !props.danger,
      "disabled:bg-[var(--vn-primary-button-disabled-background-color)]": !props.danger,

      // Danger 按鈕樣式
      "bg-[var(--vn-danger-button-background-color)]": props.danger,
      "hover:bg-[var(--vn-danger-button-hover-background-color)]": props.danger,
      "active:bg-[var(--vn-danger-button-active-background-color)]": props.danger,
    },
    // Disabled 狀態
    "disabled:cursor-not-allowed",
    props.className
  );

  return (
    <button
      className={baseClasses}
      style={{
        fontSize: props.label?.size,
        fontWeight: props.label?.weight,
        padding: props.padding,
        margin: props.margin,
        flexDirection: !!props.icon?.position && props.icon?.position === "right" ? "row-reverse" : "row",
        gap: props.gap,
        width: props.block ? "100%" : "auto",
      }}
      disabled={props.disabled || props.loading}
      onMouseEnter={props.onMouseEnter}
      onMouseLeave={props.onMouseLeave}
      onClick={() => {
        if (!props.loading && !props.disabled && props.onClick) {
          props.onClick();
        }
      }}
    >
      {props.loading ? (
        <Spin
          indicator={
            <LoadingIcon
              className={classNames(
                "flex justify-center items-center",
                "w-6 h-6",
                "aspect-square",
                "text-[var(--vn-primary-button-text-color)]",
                "animate-spin"
              )}
            />
          }
        />
      ) : (
        <>
          {!!props.icon?.asset && (
            <div
              className={classNames(
                "flex justify-center items-center",
                "w-6 h-6",
                "text-[var(--vn-primary-button-text-color)]",
                "aspect-square transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-primary-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-primary-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-primary-button-disabled-text-color)]",
                props.icon?.className
              )}
              style={{
                width: props.icon?.size,
                height: props.icon?.size,
              }}
            >
              <props.icon.asset className="w-full h-full" />
            </div>
          )}
          {!!props.label?.text && (
            <span
              className={classNames(
                "text-base",
                "font-semibold",
                "text-[var(--vn-primary-button-text-color)]",
                "transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-primary-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-primary-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-primary-button-disabled-text-color)]"
              )}
              style={{
                fontSize: props.label?.size,
                fontWeight: props.label?.weight,
                color: props.label?.color,
              }}
            >
              {props.label.text}
            </span>
          )}
        </>
      )}
    </button>
  )
};