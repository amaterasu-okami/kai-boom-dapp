import React from "react";
import { Spin } from "antd";
import { ReactComponent as LoadingIcon } from "@/assets/icons/loading.svg";
import classNames from "classnames";

export interface BorderButtonType {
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
  block?: boolean;
  padding?: string;
  margin?: string;
  gap?: string;
  border?: string;
  backgroundColor?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function BorderButton(props: BorderButtonType) {
  const baseClasses = classNames(
    // 基本布局
    "group flex flex-row justify-center items-center h-full",
    // 邊框和背景 - 移除 border 類別
    "rounded-full",
    "bg-[var(--vn-border-button-background-color)]",
    "border-1",
    "border-[var(--vn-border-button-border-color)]",
    // 間距和文字
    "p-3",
    "gap-x-2",
    "gap-y-4",
    "whitespace-nowrap",
    // 游標和轉場
    "cursor-pointer transition-all duration-300 ease-in-out",
    // hover 狀態 - 移除 border hover
    "hover:bg-[var(--vn-border-button-hover-background-color)]",
    // active 狀態 - 移除 border active
    "active:bg-[var(--vn-border-button-active-background-color)]",
    // disabled 狀態 - 移除 border disabled
    "disabled:bg-[var(--vn-border-button-disabled-background-color)]",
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
        border: props.border,
        flexDirection: !!props.icon?.position && props.icon?.position === "right" ? "row-reverse" : "row",
        gap: props.gap,
        width: props.block ? "100%" : "auto",
        backgroundColor: props.backgroundColor,
      }}
      disabled={props.disabled || props.loading}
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
                "text-[var(--vn-border-button-text-color)]",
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
                "text-[var(--vn-border-button-text-color)]",
                "aspect-square transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-border-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-border-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-border-button-disabled-text-color)]",
                props.icon?.className
              )}
              style={{
                width: props.icon.size,
                height: props.icon.size,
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
                "text-[var(--vn-border-button-text-color)]",
                "transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-border-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-border-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-border-button-disabled-text-color)]",
                props.label?.className
              )}
              style={{
                fontSize: props.label.size,
                fontWeight: props.label.weight,
                color: props.label.color,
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