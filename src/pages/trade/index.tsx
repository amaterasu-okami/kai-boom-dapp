import React from "react";
import { NavBar } from "@/layouts/navbar";
import { history, useIntl } from "@umijs/max";
import { useVideosWithMarketDataOptimized } from "./hooks/useVideosWithMarketData";
import { LoadImage, PageHeader } from "@/components";
import { formatMarketCap, formatPercentage, formatPrice } from "@/utils";
import { FaBoltLightning } from "react-icons/fa6";


const MarketsPage: React.FC = () => {
  const intl = useIntl();
  // 使用优化版本的 hook 获取视频和市场数据
  const {
    combinedData,
    isLoading,
  } = useVideosWithMarketDataOptimized();

  // 处理点击列表项的函数
  const handleTradeItemClick = (address: string, videoId: string) => {
    history.push(`/trade/market?address=${address}&videoId=${videoId}`);
  };

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white pt-safe">
        {/* 页面标题 */}
        <PageHeader title={{
          title: intl.formatMessage({
            id: 'page.trade.title',
            defaultMessage: 'Trading'
          })
        }}
        />

        {/* 交易列表 */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            {isLoading ? (
              // 加载状态
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
              </div>
            ) : (
              combinedData.map((item, index) => (
                <div
                  key={item.id || index}
                  onClick={() => handleTradeItemClick(item.address, item.id?.toString() || '')}
                  className="pb-3 pt-0.5 rounded-xl border border-gray-800/50 hover:border-purple-500/30 transition-all duration-200 cursor-pointer hover:bg-[#1f1f1f]"
                >
                  <div className="flex items-center justify-between">
                    {/* 左侧：代币信息 */}
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-16 rounded-[6px] p-0.5" style={{
                        background: 'linear-gradient(180deg, #8B00FF 0%, #FE2B54 45.67%, #00F2EA 100%)'
                      }}>
                        <div className="w-full h-full overflow-hidden">
                          <LoadImage
                            image={item.cover}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-white font-semibold text-lg leading-tight">{item.marketData?.symbol || 'Unknown Token'}</h3>
                        <p className="text-[#FFFFFF73] text-sm font-medium">{intl.formatMessage({
                          id: 'page.me.marketCap',
                          defaultMessage: 'MC'
                        })} : {formatMarketCap(item.marketData?.marketCap || 0)}</p>
                      </div>
                    </div>

                    {/* 右侧：价格信息 */}
                    <div className="fex-1 text-right">
                      {item.isLoadingMarketData ? (
                        <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                      ) : item.marketDataError ? (
                        <p className="text-red-400 text-sm">{intl.formatMessage({
                          id: 'page.trade.error',
                          defaultMessage: 'Error'
                        })}</p>
                      ) : (
                        <div className="flex flex-col justify-center">
                          <p className="text-white font-semibold text-lg leading-tight">
                            ${formatPrice(item.marketData?.price || 0)}
                          </p>
                          <div className={`flex items-center justify-end ${Number(item.marketData?.priceChange1d || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                            }`}>
                            <div className="text-sm">
                              {Number(item.marketData?.priceChange1d || 0) >= 0 ? '▲' : '▼'}
                            </div>
                            <div className="text-sm font-bold">
                              {formatPercentage(item.marketData?.priceChange1d || 0)}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 右侧：闪电图标 */}
                    <div className="flex items-center py-4 px-4 border border-2 border-[#935AF1] rounded-2xl ">
                      <FaBoltLightning className="w-6 h-6 text-[#935AF1] " />
                    </div>
                  </div>
                </div>
              )))}
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default MarketsPage;
