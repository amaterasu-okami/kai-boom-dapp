import { useEffect, useRef, useState } from 'react';
import { TradingTypes } from '@/types/trading';
import { DEBUG } from '@/constants/env';
import { createChart, ISeriesApi, CandlestickSeries, LineSeries, Time } from 'lightweight-charts';

interface TradingChartProps {
  data: TradingTypes.ChartData[];
  timeframe: TradingTypes.ChartTimeframe;
  chartType: TradingTypes.ChartType;
};

const TradingChart: React.FC<TradingChartProps> = ({
  data,
  timeframe,
  chartType
}: TradingChartProps) => {
  const [isChartReady, setIsChartReady] = useState<boolean>(false);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick" | "Line"> | null>(null);

  // Convert API data to chart format
  const convertToChartData = (apiData: TradingTypes.ChartData[]) => {
    return apiData.map(item => {
      // Ensure timestamp is in seconds (TradingView requirement)
      const time = item.timestamp > 1000000000000
        ? Math.floor(item.timestamp / 1000)
        : item.timestamp;

      return {
        time: time as Time, // TradingView accepts timestamp as time
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
      };
    });
  };

  // Convert to line chart data
  const convertToLineData = (apiData: TradingTypes.ChartData[]) => {
    return apiData.map(item => {
      // Ensure timestamp is in seconds (TradingView requirement)
      const time = item.timestamp > 1000000000000
        ? Math.floor(item.timestamp / 1000)
        : item.timestamp;

      return {
        time: time as Time,
        value: Number(item.close)
      };
    });
  };


  // Create chart only once
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const initChart = async () => {
      try {
        // Remove existing chart
        if (chartRef.current) {
          chartRef.current.remove();
        };

        const chart = createChart(chartContainerRef.current!, {
          width: chartContainerRef.current!.clientWidth,
          height: 300,
          layout: {
            background: { color: 'transparent' },
            textColor: '#ffffff',
          },
          grid: {
            vertLines: { visible: false },
            horzLines: { visible: false },
          },
          crosshair: {
            mode: 1, // Normal crosshair mode
          },
          rightPriceScale: {
            borderVisible: false,
            scaleMargins: {
              top: 0.1,
              bottom: 0.1,
            },
          },
          timeScale: {
            borderColor: 'rgba(255, 255, 255, 0.2)',
            timeVisible: true,
            secondsVisible: false,
          },
        });

        // Store chart reference
        chartRef.current = chart;
        setIsChartReady(true);

        // Handle resize
        const handleResize = () => {
          if (chartContainerRef.current && chartRef.current) {
            chartRef.current.applyOptions({
              width: chartContainerRef.current.clientWidth,
            });
          };
        };

        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
        };
      } catch (error) {
        DEBUG && console.error('Error creating chart:', error);
        setIsChartReady(false);
      };
    };

    initChart();

    return () => {
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
        seriesRef.current = null
        setIsChartReady(false)
      }
    };
  }, []); // Only create chart once

  // Update series when chart type or data changes
  useEffect(() => {
    if (!chartRef.current || !isChartReady) {
      DEBUG && console.log('Chart not ready for series update:', { chartReady: !!chartRef.current, isChartReady });
      return;
    };

    DEBUG && console.log('Updating chart series:', { chartType, dataLength: data?.length || 0 });

    // Remove existing series
    if (seriesRef.current) {
      DEBUG && console.log('Removing existing series');
      chartRef.current.removeSeries(seriesRef.current);
      seriesRef.current = null;
    };

    try {
      let series: ISeriesApi<"Candlestick" | "Line">;

      if (chartType === 'candlestick') {
        series = chartRef.current.addSeries(CandlestickSeries, {
          upColor: '#00F593', // Green for bullish candles
          downColor: '#FF4747', // Red for bearish candles
          borderUpColor: '#00F593',
          borderDownColor: '#FF4747',
          wickUpColor: '#00F593',
          wickDownColor: '#FF4747',
        });

        const chartData = convertToChartData(data);
        DEBUG && console.log('Setting candlestick data:', chartData.length, 'points');
        if (chartData.length > 0) {
          series.setData(chartData);
        };
      } else {
        series = chartRef.current.addSeries(LineSeries, {
          color: '#00F593',
          lineWidth: 2,
          crosshairMarkerVisible: true,
          crosshairMarkerRadius: 6,
          crosshairMarkerBorderColor: '#00F593',
          crosshairMarkerBackgroundColor: '#00F593',
        });

        // Set line data
        const lineData = convertToLineData(data);
        if (lineData.length > 0) {
          series.setData(lineData);
        };
      };

      // Store series reference
      seriesRef.current = series;
    } catch (error) {
      DEBUG && console.error('Error updating chart series:', error);
    };

  }, [chartType, data, isChartReady, timeframe]);

  return (
    <div className="bg-black text-white">
      {/* Chart container */}
      <div className="relative">
        <div
          ref={chartContainerRef}
          className="w-full h-[300px] bg-black"
        >
          {/* Fallback visualization when lightweight-charts is not available */}
          {!isChartReady && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4 mx-auto" />
                <p className="text-gray-400 text-sm">Loading chart...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradingChart;