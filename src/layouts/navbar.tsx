import React, { useEffect, useState } from "react";
import MobileNavbar from "@/components/navbar/mobile";
import { history } from "@umijs/max";

export type TAB_LIST = "video" | "list" | "trade" | "me" | "create" | "";

export const NavBar = ({ children }: { children: React.ReactNode }) => {
  const [activeTab, setActiveTab] = useState<TAB_LIST>("video");

  const handleTabChange = (tabId: TAB_LIST) => {
    setActiveTab(tabId);
    history.push(`/${tabId}`);
  };

  // 根據當前路由自動設置 activeTab
  useEffect(() => {
    const currentPath = window.location.pathname.split("/")[1] as TAB_LIST;
    if (["video", "list", "trade", "me", "create"].includes(currentPath)) {
      setActiveTab(currentPath);
    } else {
      setActiveTab("");
    }
  }, []);

  return (
    <div className="h-full bg-black w-full flex flex-col">
      {/* 主要內容區域 - 可滾動 */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {/* 底部導航 - 固定位置 */}
      <div className="flex-shrink-0">
        <MobileNavbar
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
    </div>
  );
};