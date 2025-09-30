import { useState } from 'react';
import { useMarketData } from '../../hooks/useChartData';
import TradingActivityTable from '../tradingTableActivity';
import TradingTableHolders from '../tradingTableHolders';
import TradingTableHistories from '../tradingTableHistory';
import TradingTableOrders from '../tradingTableOrders';
import { useIntl } from '@umijs/max';

export type ActivityTab = 'Activity' | 'Holders' | 'History' | 'Orders';

interface TradingTableProps {
  contractAddress: string;
  videoId: string;
};

const TradingTable: React.FC<TradingTableProps> = ({ contractAddress, videoId }) => {
  const [activeTab, setActiveTab] = useState<ActivityTab>('Activity');
  const { data: marketData } = useMarketData(contractAddress);
  const intl = useIntl();
  const activityList = marketData?.transfers || [];
  const holdersList: any[] = [];
  const historyList: any[] = [];
  const ordersList: any[] = [];

  // Calculate counts from real data
  const activityCount = marketData?.totalTransfers;
  const holdersCount = marketData?.holders;
  const historyCount = activityList.filter(r => r.type === 'Buy' || r.type === 'Sell').length;
  const ordersCount = 0;

  return (
    <div className="bg-black text-white">
      {/* Tab headers */}
      <div className="px-4">
        {(['Activity'] as ActivityTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${activeTab === tab
              ? 'text-white'
              : 'text-gray-400'
              }`}
          >
            {tab === 'Activity' && intl.formatMessage({ id: 'page.trade.table.tabs.activity', defaultMessage: 'Activity' })}
            {tab === 'Holders' && intl.formatMessage({ id: 'page.trade.table.tabs.holders', defaultMessage: 'Holders' })}
            {tab === 'History' && intl.formatMessage({ id: 'page.trade.table.tabs.history', defaultMessage: 'History' })}
            {tab === 'Orders' && intl.formatMessage({ id: 'page.trade.table.tabs.orders', defaultMessage: 'Orders' })}
            {tab === 'Activity' && (
              <span className="ml-1 text-xs">({activityCount})</span>
            )}
            {tab === 'Holders' && (
              <span className="ml-1 text-xs">({holdersCount})</span>
            )}
            {tab === 'History' && (
              <span className="ml-1 text-xs">({historyCount})</span>
            )}
            {tab === 'Orders' && (
              <span className="ml-1 text-xs">({ordersCount})</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'Activity' && (
        <TradingActivityTable records={activityList} />
      )}
      {activeTab === 'Holders' && (
        <TradingTableHolders records={holdersList} />
      )}
      {activeTab === 'History' && (
        <TradingTableHistories records={historyList} />
      )}
      {activeTab === 'Orders' && (
        <TradingTableOrders records={ordersList} />
      )}
    </div>
  )
};

export default TradingTable;