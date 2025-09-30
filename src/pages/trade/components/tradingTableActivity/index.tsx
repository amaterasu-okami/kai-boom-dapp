import { TradingTypes } from "@/types/trading";
import { formatNumber, formatPrice, formatTimeAgo } from "@/utils/dataFormatter";
import { useIntl } from '@umijs/max';

const TradingActivityTable: React.FC<{ records: TradingTypes.TransferRecord[] }> = ({ records }) => {
  const intl = useIntl();

  return (
    <div className="bg-black text-white">
      {/* Table headers */}
      <div className="grid grid-cols-5 gap-2 px-4 py-2 text-xs text-gray-400">
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.time', defaultMessage: 'Time' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.type', defaultMessage: 'Type' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.totalTok', defaultMessage: 'Total Tok' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.amount', defaultMessage: 'Amount' })}</span>
        {/* <span>{intl.formatMessage({ id: 'page.trade.table.headers.price', defaultMessage: 'Price' })}</span> */}
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.boomer', defaultMessage: 'Boomer' })}</span>
      </div>

      {/* Activity records */}
      <div className="max-h-64 overflow-y-auto">
        {records.length > 0 ? (
          records.map((record, index) => (
            <div
              key={`${record.hash}-${index}`}
              className="grid grid-cols-5 gap-2 px-4 py-3 text-sm border-b border-gray-800/50 hover:bg-gray-900/50"
            >
              <span className="text-gray-400">{formatTimeAgo(record.ts)}</span>
              <span className={`font-medium ${record.type === 'Buy' ? 'text-green-400' : 'text-red-400'
                }`}>
                {record.type}
              </span>
              <span className="text-white">{formatNumber(record.marketCap)}</span>
              <span className="text-white">{record.marketCap && record.amount ? formatNumber(record.amount) : '-'}</span>
              {/* <span className="text-white">{formatPrice(record.ts)}</span> */}
              <span className="text-blue-400 truncate">{record.did}</span>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="text-gray-400 text-sm mb-2">{intl.formatMessage({ id: 'page.trade.table.empty.noActivity', defaultMessage: 'No trading activity yet' })}</div>
              <div className="text-gray-500 text-xs">{intl.formatMessage({ id: 'page.trade.table.empty.activityWillAppear', defaultMessage: 'Activity will appear here when trades are made' })}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingActivityTable;