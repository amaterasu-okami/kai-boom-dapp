import React, { useState } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { Input, Switch, message } from 'antd';
import { MdArrowBackIos } from 'react-icons/md';
import { IoAddOutline } from 'react-icons/io5';

// 外部钱包数据接口
interface ExternalWallet {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  createdAt: Date;
}

const ExternalWalletPage: React.FC = () => {
  const intl = useIntl();
  const [wallets, setWallets] = useState<ExternalWallet[]>([]);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [walletName, setWalletName] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(true);

  // 处理返回按钮
  const handleBack = () => {
    if (showAddForm) {
      setShowAddForm(false);
      resetForm();
    } else {
      history.back();
    }
  };

  // 处理添加按钮
  const handleAdd = () => {
    setShowAddForm(true);
  };

  // 重置表单
  const resetForm = () => {
    setWalletAddress('');
    setWalletName('');
    setIsActive(true);
  };

  // 处理连接钱包
  const handleConnect = () => {
    if (!walletAddress.trim()) {
      message.error(intl.formatMessage({
        id: 'page.external.error.addressRequired',
        defaultMessage: '请输入钱包地址'
      }));
      return;
    }

    if (!walletName.trim()) {
      message.error(intl.formatMessage({
        id: 'page.external.error.nameRequired',
        defaultMessage: '请输入钱包名称'
      }));
      return;
    }

    // 创建新钱包
    const newWallet: ExternalWallet = {
      id: Date.now().toString(),
      name: walletName.trim(),
      address: walletAddress.trim(),
      isActive,
      createdAt: new Date(),
    };

    setWallets(prev => [newWallet, ...prev]);
    setShowAddForm(false);
    resetForm();

    message.success(intl.formatMessage({
      id: 'page.external.success.walletAdded',
      defaultMessage: '钱包添加成功'
    }));
  };

  // 空状态组件
  const EmptyState = () => (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      {/* 空状态图标 */}
      <div className="mb-8 relative">
        {/* 装饰性星星和加号 */}
        <div className="absolute -top-8 -left-12 text-gray-600 text-sm transform rotate-45">+</div>
        <div className="absolute -top-10 left-16 text-gray-600 text-xs">✦</div>
        <div className="absolute -bottom-4 -right-8 text-gray-600 text-xs">✦</div>
        <div className="absolute top-12 -left-16 text-gray-600 text-sm transform rotate-45">+</div>
        <div className="absolute -top-2 right-20 text-gray-600 text-xs">✦</div>

        {/* 3D 盒子图标 */}
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            className="text-gray-600"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* 盒子底面 */}
            <path
              d="M20 70 L60 90 L100 70 L60 50 Z"
              fill="currentColor"
              opacity="0.3"
            />
            {/* 盒子左侧面 */}
            <path
              d="M20 70 L60 90 L60 110 L20 90 Z"
              fill="currentColor"
              opacity="0.5"
            />
            {/* 盒子右侧面 */}
            <path
              d="M60 90 L100 70 L100 90 L60 110 Z"
              fill="currentColor"
              opacity="0.7"
            />
            {/* 盒子顶面 */}
            <path
              d="M20 50 L60 70 L100 50 L60 30 Z"
              fill="currentColor"
              opacity="0.8"
            />
            {/* 盒子左上侧面 */}
            <path
              d="M20 50 L60 70 L60 90 L20 70 Z"
              fill="currentColor"
              opacity="0.6"
            />
            {/* 盒子右上侧面 */}
            <path
              d="M60 70 L100 50 L100 70 L60 90 Z"
              fill="currentColor"
              opacity="0.9"
            />
            {/* 盒子顶部开口线条 */}
            <path
              d="M20 50 L100 50"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.4"
            />
            <path
              d="M60 30 L60 70"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.4"
            />
          </svg>
        </div>
      </div>

      {/* 空状态文字 */}
      <div className="text-center">
        <h3 className="text-gray-400 text-lg font-medium">
          {intl.formatMessage({
            id: 'page.external.empty.title',
            defaultMessage: '未找到结果'
          })}
        </h3>
      </div>
    </div>
  );

  // 添加钱包表单
  const AddWalletForm = () => (
    <div className="flex-1 flex flex-col">
      {/* 图标和标题区域 */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8">
        {/* 装饰性图标 */}
        <div className="relative mb-12">
          <div className="absolute -top-8 -left-12 text-gray-600 text-sm transform rotate-45">+</div>
          <div className="absolute -top-10 left-16 text-gray-600 text-xs">✦</div>
          <div className="absolute -bottom-4 -right-8 text-gray-600 text-xs">✦</div>
          <div className="absolute top-12 -left-16 text-gray-600 text-sm transform rotate-45">+</div>
          <div className="absolute -top-2 right-20 text-gray-600 text-xs">✦</div>

          {/* 3D 盒子图标 */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg
              width="96"
              height="96"
              viewBox="0 0 120 120"
              className="text-gray-600"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20 70 L60 90 L100 70 L60 50 Z" fill="currentColor" opacity="0.3" />
              <path d="M20 70 L60 90 L60 110 L20 90 Z" fill="currentColor" opacity="0.5" />
              <path d="M60 90 L100 70 L100 90 L60 110 Z" fill="currentColor" opacity="0.7" />
              <path d="M20 50 L60 70 L100 50 L60 30 Z" fill="currentColor" opacity="0.8" />
              <path d="M20 50 L60 70 L60 90 L20 70 Z" fill="currentColor" opacity="0.6" />
              <path d="M60 70 L100 50 L100 70 L60 90 Z" fill="currentColor" opacity="0.9" />
              <path d="M20 50 L100 50" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              <path d="M60 30 L60 70" stroke="currentColor" strokeWidth="1" opacity="0.4" />
            </svg>
          </div>
        </div>

        <h2 className="text-white text-3xl font-bold mb-12 text-center">
          {intl.formatMessage({
            id: 'page.external.addTitle',
            defaultMessage: '添加新钱包'
          })}
        </h2>

        {/* 表单区域 */}
        <div className="w-full max-w-md space-y-6">
          {/* 钱包地址输入框 */}
          <div>
            <Input
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder={intl.formatMessage({
                id: 'page.external.addressPlaceholder',
                defaultMessage: '输入钱包地址'
              })}
              className="wallet-input"
              style={{
                backgroundColor: '#374151',
                borderColor: '#4B5563',
                color: 'white',
                borderRadius: '16px',
                padding: '16px 20px',
                height: '56px',
                fontSize: '16px'
              }}
            />
            <div className="text-gray-500 text-sm mt-2 px-1">
              feal：...fa9bs
            </div>
          </div>

          {/* 钱包名称输入框 */}
          <div>
            <Input
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
              placeholder={intl.formatMessage({
                id: 'page.external.namePlaceholder',
                defaultMessage: '输入钱包名称'
              })}
              className="wallet-input"
              style={{
                backgroundColor: '#374151',
                borderColor: '#4B5563',
                color: 'white',
                borderRadius: '16px',
                padding: '16px 20px',
                height: '56px',
                fontSize: '16px'
              }}
            />
          </div>

          {/* 设为活跃开关 */}
          <div className="flex items-center justify-between py-4">
            <span className="text-white text-lg font-medium">
              {intl.formatMessage({
                id: 'page.external.setActive',
                defaultMessage: '设为活跃'
              })}
            </span>
            <Switch
              checked={isActive}
              onChange={setIsActive}
              className="custom-switch"
              size="default"
            />
          </div>
        </div>
      </div>

      {/* 底部连接按钮 */}
      <div className="px-6 pb-6">
        <button
          onClick={handleConnect}
          className="connect-button w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-200 text-lg"
        >
          {intl.formatMessage({
            id: 'page.external.connect',
            defaultMessage: '连接'
          })}
        </button>
      </div>
    </div>
  );

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.external.title',
              defaultMessage: '外部钱包'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            },
            rightIcon: !showAddForm ? {
              asset: IoAddOutline,
              onClick: handleAdd,
            } : undefined
          }}
        />

        {/* 内容区域 */}
        {showAddForm ? (
          <AddWalletForm />
        ) : wallets.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex-1 overflow-y-auto wallet-list px-4 py-4">
            <div className="space-y-3">
              {wallets.map((wallet) => (
                <div
                  key={wallet.id}
                  className="wallet-card bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50 hover:bg-gray-700/50 hover:border-purple-500/30 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-white font-medium text-lg mb-1">
                        {wallet.name}
                      </div>
                      <div className="text-gray-400 text-sm font-mono">
                        {wallet.address.slice(0, 6)}...{wallet.address.slice(-6)}
                      </div>
                    </div>
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full ${wallet.isActive ? 'bg-green-500' : 'bg-gray-500'}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </NavBar>
  );
};

export default ExternalWalletPage;