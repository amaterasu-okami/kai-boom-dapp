import React from "react";
import Background from "@/components/background";
import { ReactComponent as LogoIcon } from "@/assets/logo.svg";
import { ReactComponent as LoadingIcon } from "@/assets/icons/loading.svg";

const Loading: React.FC = () => {
  return (
    <div className="fixed top-0 left-0 z-[1000] flex flex-col items-center justify-center w-screen h-screen">
      <Background />
      <div className="relative flex flex-col items-center justify-center z-10 gap-5">
        <div className="flex flex-row items-center justify-center gap-5">
          <LogoIcon className="w-80 overflow-hidden" />
        </div>
        <div className="text-5xl text-[var(--vn-text-color-primary)] font-medium text-center leading-6">
          <LoadingIcon className="w-12 animate-spin" />
        </div>
      </div>
    </div>
  );
};

export default Loading;
