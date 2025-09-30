import { FontProvider } from "@/contexts/fontProvider";
import { VersionProvider } from "@/contexts/versionProvider";
import { PWAInstallProvider } from "@/contexts/pwaInstallProvider";
import { OnboardingProvider } from "@/contexts/onboardingProvider";
import { Outlet, useIntl } from "@umijs/max";
import { useState, useEffect } from "react";
import { ConfigProvider, Result, theme } from "antd";
import { ReactComponent as LogoIcon } from "@/assets/logo.svg";
import { Web3Provider } from "@/contexts/web3Provider";
import { AccessProvider } from "@/contexts/accessProvider";
import PrimaryButton from "@/components/buttons/primary";
import { OrientationWarning } from "@/components";
import { THEME_CONFIG } from "@/constants/theme";
import { LoadingProvider } from "@/contexts/loadingProvider";
import Background from "@/components/background";
import { validateEnvironment, type EnvValidationResult } from "@/utils/envValidator";
import EnvErrorPage from "@/components/envError";
import { DEBUG } from "@/constants/env";

// 在开发环境加载测试工具
if (DEBUG && typeof window !== 'undefined') {
  import('@/utils/envValidator.test');
}

const Layout: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [envValidation, setEnvValidation] = useState<EnvValidationResult | null>(null);

  const intl = useIntl();

  // 在组件挂载时验证环境变量
  useEffect(() => {
    try {
      const result = validateEnvironment();
      setEnvValidation(result);

      // 如果有警告，在控制台显示
      if (result.warnings.length > 0) {
        console.warn('🟡 环境变量警告:', result.warnings);
      }

      // 如果验证通过，显示成功信息
      if (result.isValid) {
        console.log('✅ 环境变量验证通过');
      }
    } catch (error) {
      console.error('🚨 环境变量验证失败:', error);
      // 设置一个失败的验证结果
      setEnvValidation({
        isValid: false,
        errors: [{
          variable: 'SYSTEM',
          message: '环境变量验证系统失败',
          severity: 'error'
        }],
        warnings: []
      });
    }
  }, []);

  // 如果环境变量验证失败，显示错误页面
  if (envValidation && !envValidation.isValid) {
    return <EnvErrorPage result={envValidation} />;
  }

  // 如果还在验证中，显示加载状态
  if (!envValidation) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-12 h-12 border-3 border-white border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
          <p>正在验证环境配置...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <PWAInstallProvider>
        <VersionProvider>
          <FontProvider>
            <Web3Provider>
              <ConfigProvider
                theme={{
                  algorithm: theme.darkAlgorithm,
                  token: {
                    wireframe: true,
                    colorPrimary: THEME_CONFIG.primaryColor,
                    borderRadius: THEME_CONFIG.borderRadius,
                    boxShadow: THEME_CONFIG.boxShadow,
                  },
                }}
              >
                <LoadingProvider
                  isLoaded={!loading}
                >
                  <AccessProvider>
                    <OnboardingProvider>
                      {!apiStatus ? (
                        <div className="h-svh w-full">
                          <div className="relative w-full h-full">
                            <Background />
                            <div className="flex items-center justify-center h-full relative z-10">
                              <Result
                                className="text-center"
                                status="warning"
                                title={intl.formatMessage({
                                  id: "layout.maintenance.title",
                                  defaultMessage: "Maintenance, please try again later.",
                                })}
                                extra={
                                  <PrimaryButton
                                    block
                                    key="reload"
                                    label={{
                                      text: intl.formatMessage({
                                        id: "layout.maintenance.reload",
                                        defaultMessage: "Reload",
                                      }),
                                    }}
                                    className="mt-4"
                                    onClick={() => window.location.reload()}
                                  />
                                }
                              />
                              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
                                <LogoIcon className="w-36" />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="h-svh w-full">
                          <OrientationWarning />
                          <Outlet />
                        </div>
                      )}
                    </OnboardingProvider>
                  </AccessProvider>
                </LoadingProvider>
              </ConfigProvider>
            </Web3Provider>
          </FontProvider>
        </VersionProvider>
      </PWAInstallProvider>
    </>
  );
};

export default Layout;