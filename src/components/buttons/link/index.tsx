import React from "react";
import { Spin } from "antd";
import { ReactComponent as LoadingIcon } from "@/assets/icons/loading.svg";
import classNames from "classnames";

export interface LinkButtonType {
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
  };
  block?: boolean;
  padding?: string;
  margin?: string;
  gap?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function LinkButton(props: LinkButtonType) {
  const baseClasses = classNames(
    // 基本布局
    "group flex flex-row justify-center items-center h-full",
    // 邊框
    "border-1",
    "border-dotted",
    "border-b-[var(--vn-link-button-border-bottom-color)]",
    // 間距和文字
    "p-3",
    "gap-x-2",
    "gap-y-4",
    "whitespace-nowrap",
    // 游標和轉場
    "cursor-pointer transition-all duration-300 ease-in-out",
    // hover 狀態
    "hover:border-b-[var(--vn-link-button-hover-border-bottom-color)]",
    // active 狀態
    "active:border-b-[var(--vn-link-button-active-border-bottom-color)]",
    // disabled 狀態
    "disabled:border-b-[var(--vn-link-button-disabled-border-bottom-color)]",
    "disabled:cursor-not-allowed",
    props.className
  );

  return (
    <div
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
                "text-[var(--vn-link-button-text-color)]",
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
                "text-[var(--vn-link-button-text-color)]",
                "aspect-square transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-link-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-link-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-link-button-disabled-text-color)]",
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
                "text-[var(--vn-link-button-text-color)]",
                "transition-all duration-300 ease-in-out",
                // hover 狀態
                "group-hover:text-[var(--vn-link-button-hover-text-color)]",
                // active 狀態
                "group-active:text-[var(--vn-link-button-active-text-color)]",
                // disabled 狀態
                "group-disabled:text-[var(--vn-link-button-disabled-text-color)]"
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
    </div>
  )
};