import { matchRoutes } from "@umijs/max";
import { ENV, PROJECT_CONFIG } from "./constants/env";
import { performanceMonitor } from "./utils/performanceMonitor";
import React from "react";
import ErrorBoundary from "./components/errorBoundary";

export function onRouteChange({ clientRoutes, location }: any) {
  const route: any = matchRoutes(clientRoutes, location.pathname)?.pop()?.route;
  if (route) {
    document.title = route.title
      ? `${route.title} | ${PROJECT_CONFIG[ENV].name}`
      : PROJECT_CONFIG[ENV].name;
  }

  // 記錄路由變更性能
  performanceMonitor.addCustomMetric(`route_change_${location.pathname}`, performance.now());
}

// 全局錯誤邊界包裝器
export function rootContainer(container: any) {
  return React.createElement(ErrorBoundary, { children: container });
}