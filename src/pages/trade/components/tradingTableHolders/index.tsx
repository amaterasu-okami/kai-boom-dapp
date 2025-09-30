import { useIntl } from '@umijs/max';

const TradingTableHolders: React.FC<{
  records: any[];
}> = ({ records }) => {
  const intl = useIntl();

  return (
    <div className="bg-black text-white">
      {/* Table headers */}
      <div className="grid grid-cols-6 gap-2 px-4 py-2 text-xs text-gray-400">
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.boomer', defaultMessage: 'Boomer' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.owner', defaultMessage: 'Owner' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.source', defaultMessage: 'Source' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.amount', defaultMessage: 'Amount' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.value', defaultMessage: 'Value' })}</span>
        <span>{intl.formatMessage({ id: 'page.trade.table.headers.active', defaultMessage: 'Active' })}</span>
      </div>

      {/* Holder records */}
      <div className="max-h-64 overflow-y-auto">
        {records.length > 0 ? (
          records.map((record, index) => (
            <div
              key={`${record.address}-${index}`}
              className="grid grid-cols-6 gap-2 px-4 py-3 text-sm border-b border-gray-800/50 hover:bg-gray-900/50"
            >
              <span className="text-white truncate">{record.did}</span>
              <span className="text-white">{record.percentage}</span>
              <span className="text-white">{record.source}</span>
              <span className="text-white">{record.amount}</span>
              <span className="text-white">{record.value}</span>
              <span className="text-white">{record.active}</span>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="text-gray-400 text-sm mb-2">{intl.formatMessage({ id: 'page.trade.table.empty.noHolders', defaultMessage: 'No holders yet' })}</div>
              <div className="text-gray-500 text-xs">{intl.formatMessage({ id: 'page.trade.table.empty.holdersWillAppear', defaultMessage: 'Holders will appear here when people buy tokens' })}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingTableHolders;
