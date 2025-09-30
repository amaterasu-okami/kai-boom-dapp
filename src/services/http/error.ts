import { DEBUG } from "@/constants/env";
import { AxiosError } from "@umijs/max";
import { notification } from "antd";

export function handleHttpError({
  error,
  signal,
  cleanAccessToken,
}: {
  error: unknown;
  signal?: AbortSignal;
  cleanAccessToken?: () => void;
}) {
  const axiosError = error as AxiosError;
  DEBUG && console.log("handleHttpError", axiosError);

  if (axiosError.code === 'ECONNABORTED') {
    if (!signal?.aborted) {
      notification.error({
        key: "timeout",
        message: "Request timeout",
        description: "Request timeout, please try again later",
      });
    }
    return;
  }

  if (axiosError?.code === "ERR_NETWORK") {
    if (!signal?.aborted) {
      notification.error({
        key: "network",
        message: "Network error",
        description: "Network error, please try again later",
      });
    }
    return;
  }

  // 服务器错误
  if (axiosError?.response?.status === 500) {
    if (!signal?.aborted) {
      notification.error({
        key: "server",
        message: "Server error",
        description: "Server error, please try again later",
      });
    }
    return;
  }

  // 超时
  if (axiosError?.response?.status === 504) {
    if (!signal?.aborted) {
      notification.error({
        key: "timeout",
        message: "Gateway timeout",
        description: "Gateway timeout, please try again later",
      });
    }
    return;
  }

  if (axiosError?.response?.status === 401) {
    if (!signal?.aborted) {
      notification.error({
        key: "unauthorized",
        message: "Unauthorized",
        description: "Unauthorized, please login again",
      });
      cleanAccessToken?.();
    }
    return;
  }
}