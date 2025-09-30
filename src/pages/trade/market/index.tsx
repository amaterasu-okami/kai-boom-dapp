import React, { Suspense } from "react";
import { NavBar } from "@/layouts/navbar";
import { useSearchParams } from "@umijs/max";
import { useVideoById } from "../../video/hooks/useVideoById";
import { useTradingUIStore } from "../stores/tradingUiStore";
import { useChartDataWithMarketCap, useMarketData } from "../hooks/useChartData";
import { formatMarketCapDisplay, formatNumber, normalizePriceChange } from "@/utils/dataFormatter";
import { TradingHeader } from "../components/tradingHeader";
import TradingChart from "../components/tradingChart";
import TimeframeSelector from "../components/timeframeSelector";
import TradingForm from "../components/tradingForm";
import TradingTable from "../components/tradingTable";
import { DEBUG } from "@/constants/env";
import { VideoTypes } from "@/types/video";

const TradePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const contractAddress = searchParams.get('address') || '0x3f1fB87CA07A6e00DF698E0A9C0881aA3BD926F2';
  const videoId = searchParams.get('videoId') || "57";
  const { data: videoData } = useVideoById(videoId);

  // Check if we have a valid contract address
  const hasValidAddress = contractAddress && contractAddress !== '0x3f1fB87CA07A6e00DF698E0A9C0881aA3BD926F2';

  const { chartTimeframe, setChartTimeframe, chartType, setChartType, isShowMarketCap, setIsShowMarketCap } = useTradingUIStore();

  const { data: marketData, isLoading: isMarketDataLoading, error: marketDataError } = useMarketData(contractAddress);
  const { data: chartData } = useChartDataWithMarketCap(contractAddress, chartTimeframe, videoId, (videoData?.tradeChannel ?? 1).toString());

  const getTokenName = () => {
    if (isMarketDataLoading) return 'Loading...';
    if (marketDataError) return 'Error';
    if (marketData?.symbol && marketData.symbol !== 'UNKNOWN') return marketData.symbol;
    return contractAddress ? 'Unknown Token' : '';
  };

  const getTokenSymbol = () => {
    if (isMarketDataLoading) return 'Loading...';
    if (marketDataError) return 'ERROR';
    if (marketData?.symbol && marketData.symbol !== 'UNKNOWN') return marketData.symbol;
    return contractAddress ? 'UNKNOWN' : '';
  };

  const tokenName = getTokenName();
  const tokenSymbol = getTokenSymbol();
  const marketCap = marketData?.marketCap || '0';
  const currentPrice = marketData?.price || '0';
  const priceChange = normalizePriceChange(marketData?.priceChange1d);
  const formattedMarketCap = formatMarketCapDisplay(marketCap);
  const marketCapNumber = parseFloat(marketCap);

  // Determine which API is being used
  const isUsingPepeSwapAPI = marketCapNumber > 10000;
  const apiSource = isUsingPepeSwapAPI ? 'From DEX' : 'From Bonding Curve';

  // Data availability status
  const hasMarketData = !!marketData && hasValidAddress;
  const hasChartData = !!chartData && chartData.length > 0;

  return (
    <NavBar>
      <Suspense fallback={
        <div className="flex flex-col h-full bg-black text-white items-center justify-center">
          <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      }>
        <div className="flex flex-col h-full bg-black text-white pt-safe">

          {/* API Source Banner */}
          {DEBUG && hasValidAddress && marketData && (
            <div className={`border-b border-gray-800 px-4 py-2 ${isUsingPepeSwapAPI
              ? 'bg-gradient-to-r from-green-600/20 to-blue-600/20 border-green-500/30'
              : 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/30'
              }`}>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={isUsingPepeSwapAPI ? 'text-green-400' : 'text-blue-400'}>
                    {isUsingPepeSwapAPI ? '🚀' : '📊'}
                  </span>
                  <span className="text-gray-300">Chart Data Source:</span>
                  <span className={isUsingPepeSwapAPI ? 'text-green-400' : 'text-blue-400'}>
                    {apiSource}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>Market Cap: {formattedMarketCap}</span>
                  <span>•</span>
                  <span>{isUsingPepeSwapAPI ? 'High Cap Token' : 'Low Cap Token'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Trading Header */}
          <TradingHeader
            tokenName={tokenName}
            tokenSymbol={tokenSymbol}
            marketCap={formattedMarketCap}
            showMarketCap={isShowMarketCap}
            currentPrice={currentPrice}
            contractAddress={contractAddress}
            videoId={videoId}
            priceChange={priceChange}
          />

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Trading Chart */}
            <TradingChart
              data={chartData || []}
              timeframe={chartTimeframe}
              chartType={chartType}
            />

            {/* Unified Timeframe & Chart Type Selector */}
            <TimeframeSelector
              selectedTimeframe={chartTimeframe}
              onTimeframeChange={setChartTimeframe}
              chartType={chartType}
              onChartTypeChange={setChartType}
              showMarketCap={isShowMarketCap}
              onShowMarketCapChange={setIsShowMarketCap}
            />

            {/* Trading Actions */}
            <TradingForm
              videoInfo={videoData as VideoTypes.Video || {
                id: 0,
                contractAddress: contractAddress || '',
                tokenSymbol: tokenSymbol || '',
                tokenName: tokenName || '',
                tradeChannel: 1,
              }}
              marketData={marketData}
            />

            {/* Trading Activity */}
            <TradingTable
              contractAddress={contractAddress}
              videoId={videoId}
            />
          </div>
        </div>
      </Suspense>
    </NavBar>
  );
};

export default TradePage;