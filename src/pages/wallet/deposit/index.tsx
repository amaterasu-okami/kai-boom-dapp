import React, { useState, useMemo } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import {
  IoChevronDownOutline,
  IoChevronForwardOutline,
  IoCopyOutline,
} from 'react-icons/io5';
import { message, Input, Drawer } from 'antd';
import QRCode from 'react-qr-code';
import classNames from 'classnames';
import { MdArrowBackIos } from 'react-icons/md';
import {
  UsdtCircleColorful,
  UsdcCircleColorful,
  EthereumCircleColorful,
  TronCircleColorful,
  PolygonCircleColorful,
  BSCCircleColorful,
  ArbitrumCircleColorful,
  AvalancheCircleColorful,
} from '@ant-design/web3-icons';
import { useAccount } from 'wagmi';
import { useDeposit } from '@/hooks/useDeposit';

// Icon mapping for networks and tokens
const getNetworkIcon = (name: string) => {
  const lowercaseName = name.toLowerCase();
  if (lowercaseName.includes('tron') || lowercaseName.includes('trc')) return TronCircleColorful;
  if (lowercaseName.includes('polygon')) return PolygonCircleColorful;
  if (lowercaseName.includes('ethereum') || lowercaseName.includes('erc')) return EthereumCircleColorful;
  if (lowercaseName.includes('bsc') || lowercaseName.includes('bep')) return BSCCircleColorful;
  if (lowercaseName.includes('arbitrum')) return ArbitrumCircleColorful;
  if (lowercaseName.includes('avalanche')) return AvalancheCircleColorful;
  return EthereumCircleColorful; // default
};

const getTokenIcon = (symbol: string) => {
  const lowercaseSymbol = symbol.toLowerCase();
  if (lowercaseSymbol === 'usdt') return UsdtCircleColorful;
  if (lowercaseSymbol === 'usdc') return UsdcCircleColorful;
  if (lowercaseSymbol === 'eth') return EthereumCircleColorful;
  return EthereumCircleColorful; // default
};

const DepositPage: React.FC = () => {
  const intl = useIntl();
  const { address } = useAccount();
  const walletAddress = address || '';

  // 使用自定义 hook
  const {
    selectedNetwork,
    selectedToken,
    depositAmount,
    error,
    actualBalance,
    balanceData,
    networkConfigs,
    isLoadingNetworks,
    isLoadingBalance,
    isProcessing,
    isSwitchingChain,
    handleNetworkChange,
    handleTokenChange,
    handleAmountChange,
    handleDeposit,
    handleSwitchToSelectedNetwork,
    clearError,
    isCorrectNetwork,
    isSupportedNetwork,
  } = useDeposit({
    onSuccess: () => {
      message.success(intl.formatMessage({
        id: 'page.deposit.success',
        defaultMessage: 'Deposit successful'
      }));
    },
    onError: (errorMsg) => {
      message.error(errorMsg);
    },
  });

  // 状态管理
  const [showTokenDropdown, setShowTokenDropdown] = useState<boolean>(false);
  const [showNetworkModal, setShowNetworkModal] = useState<boolean>(false);
  const [showQRModal, setShowQRModal] = useState<boolean>(false);

  // 表单验证状态
  const [validationErrors, setValidationErrors] = useState<{
    amount?: string;
    balance?: string;
    network?: string;
    wallet?: string;
  }>({});

  // 获取当前网络的代币列表
  const availableTokens = useMemo(() => {
    return selectedNetwork?.tokens || [];
  }, [selectedNetwork]);

  // 表单验证逻辑
  const validateForm = useMemo(() => {
    const errors: typeof validationErrors = {};

    // 验证钱包连接
    if (!walletAddress) {
      errors.wallet = intl.formatMessage({
        id: 'page.deposit.error.walletNotConnected',
        defaultMessage: 'Please connect your wallet first'
      });
    }

    // 验证网络选择
    if (!selectedNetwork) {
      errors.network = intl.formatMessage({
        id: 'page.deposit.error.networkNotSelected',
        defaultMessage: 'Please select a network'
      });
    }

    // 验证金额输入
    if (depositAmount) {
      // 检查金额格式
      if (!/^\d*\.?\d*$/.test(depositAmount) || Number(depositAmount) <= 0) {
        errors.amount = intl.formatMessage({
          id: 'page.deposit.error.invalidAmount',
          defaultMessage: 'Please enter a valid amount'
        });
      }
      // 检查最小金额
      else if (Number(depositAmount) < 0.000001) {
        errors.amount = intl.formatMessage({
          id: 'page.deposit.error.minimumAmount',
          defaultMessage: 'Minimum amount is 0.000001'
        });
      }
      // 检查余额是否足够
      else if (actualBalance && Number(depositAmount) > Number(actualBalance)) {
        errors.balance = intl.formatMessage({
          id: 'page.deposit.error.insufficientBalance',
          defaultMessage: 'Insufficient balance'
        });
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [walletAddress, selectedNetwork, depositAmount, actualBalance, intl]);

  // 检查是否可以提交
  const canSubmit = useMemo(() => {
    return validateForm &&
      walletAddress &&
      selectedNetwork &&
      selectedToken &&
      depositAmount &&
      Number(depositAmount) > 0 &&
      !error &&
      isCorrectNetwork &&
      !isProcessing;
  }, [validateForm, walletAddress, selectedNetwork, selectedToken, depositAmount, error, isCorrectNetwork, isProcessing]);

  // 模拟的钱包地址
  // 处理返回按钮
  const handleBack = () => {
    history.back();
  };

  // 处理复制地址
  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      message.success(intl.formatMessage({
        id: 'page.deposit.copySuccess',
        defaultMessage: 'Address copied to clipboard'
      }));
    } catch (error) {
      message.error(intl.formatMessage({
        id: 'page.deposit.copyFailed',
        defaultMessage: 'Failed to copy address'
      }));
    }
  };

  // 处理金额输入变化
  const handleAmountInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许数字和小数点
    if (/^\d*\.?\d*$/.test(value)) {
      handleAmountChange(value);
    }
  };

  // 处理代币选择区域点击
  const handleTokenSelectorClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const tokenSelector = target.closest('.token-selector-area');
    if (tokenSelector) {
      setShowTokenDropdown(!showTokenDropdown);
    }
  };

  // 显示二维码
  const handleShowQR = () => {
    setShowQRModal(true);
  };

  // 生成充值二维码数据
  const getQRCodeValue = () => {
    // 优先返回钱包地址，确保始终有内容显示
    if (!walletAddress) {
      return 'No wallet address available';
    }

    // 如果没有选择代币或金额，直接返回地址
    if (!selectedToken || !depositAmount) {
      return walletAddress;
    }

    // 根据不同网络生成不同格式的二维码数据
    if (selectedNetwork?.name.toLowerCase().includes('ethereum') ||
      selectedNetwork?.name.toLowerCase().includes('erc')) {
      // Ethereum格式
      return `ethereum:${selectedToken.contractAddress}@${selectedNetwork.chainId}/transfer?address=${walletAddress}&uint256=${depositAmount}`;
    } else if (selectedNetwork?.name.toLowerCase().includes('bitcoin')) {
      // Bitcoin格式
      return `bitcoin:${walletAddress}?amount=${depositAmount}`;
    } else {
      // 通用格式，显示地址
      return walletAddress;
    }
  };

  if (isLoadingNetworks) {
    return (
      <NavBar>
        <div className="flex flex-col h-full bg-black text-white">
          <PageHeader
            title={{
              title: intl.formatMessage({
                id: 'page.deposit.title',
                defaultMessage: 'Deposit'
              }),
              leftIcon: {
                asset: MdArrowBackIos,
                onClick: handleBack,
              }
            }}
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-white">Loading...</div>
          </div>
        </div>
      </NavBar>
    );
  }

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.deposit.title',
              defaultMessage: 'Deposit'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            }
          }}
        />

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          {/* 步骤1：选择币种 */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-white">
              {intl.formatMessage({
                id: 'page.deposit.selectCoin',
                defaultMessage: '1. Select coin to deposit'
              })}
            </h2>

            <div className="relative">
              <div
                className={classNames(
                  "rounded-2xl p-4 cursor-pointer transition-colors",
                  {
                    "bg-gray-800": !validationErrors.amount && !validationErrors.balance,
                    "bg-red-900/20 border border-red-500/50": validationErrors.amount || validationErrors.balance
                  }
                )}
                onClick={handleTokenSelectorClick}
              >
                <div className="flex items-center justify-between">
                  {/* 左侧：金额输入框 */}
                  <div className="flex-1 mr-4">
                    <Input
                      value={depositAmount}
                      onChange={handleAmountInputChange}
                      placeholder="0.00"
                      className={classNames(
                        "bg-transparent border-none text-3xl font-bold p-0 h-auto",
                        {
                          "text-white": !validationErrors.amount && !validationErrors.balance,
                          "text-red-400": validationErrors.amount || validationErrors.balance
                        }
                      )}
                      style={{
                        fontSize: '32px',
                        fontWeight: 'bold',
                        boxShadow: 'none'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  {/* 右侧：代币选择器 */}
                  <div className="token-selector-area flex items-center gap-2 cursor-pointer">
                    {selectedToken && (
                      <>
                        {React.createElement(getTokenIcon(selectedToken.symbol), { className: "text-3xl" })}
                        <span className="text-white font-medium">{selectedToken.symbol}</span>
                        <IoChevronForwardOutline className="w-5 h-5 text-gray-400" />
                      </>
                    )}
                  </div>
                </div>

                {/* 错误提示 */}
                {(validationErrors.amount || validationErrors.balance) && (
                  <div className="mt-3 text-red-400 text-sm">
                    {validationErrors.amount || validationErrors.balance}
                  </div>
                )}

                {/* 快捷金额选择 */}
                {selectedToken && actualBalance && Number(actualBalance) > 0 && (
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {[0.25, 0.5, 0.75, 1].map((percentage) => {
                      const amount = (Number(actualBalance) * percentage).toFixed(6);
                      const displayAmount = percentage === 1 ? 'MAX' : `${(percentage * 100)}%`;

                      return (
                        <button
                          key={percentage}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAmountChange(amount);
                          }}
                          className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs rounded-lg transition-colors"
                        >
                          {displayAmount}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 代币下拉菜单 */}
              {showTokenDropdown && availableTokens.length > 0 && (
                <div className="absolute top-full right-0 mt-2 bg-gray-800 rounded-2xl p-3 z-10 min-w-[200px] shadow-lg border border-gray-700">
                  {availableTokens.map((token) => (
                    <div
                      key={token.symbol}
                      className={classNames(
                        "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors",
                        {
                          "bg-purple-500/20": selectedToken?.symbol === token.symbol,
                          "hover:bg-gray-700": selectedToken?.symbol !== token.symbol
                        }
                      )}
                      onClick={() => {
                        handleTokenChange(token);
                        setShowTokenDropdown(false);
                      }}
                    >
                      {React.createElement(getTokenIcon(token.symbol), { className: "text-3xl" })}
                      <span className="text-white font-medium">{token.symbol}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* 钱包余额显示 */}
          {selectedNetwork && selectedToken && (
            <div className="space-y-2">
              <div className="flex items-center justify-end">
                              {/* 加载状态 */}
              {isLoadingBalance && depositAmount && (
                <div className="flex-1 flex items-center justify-start text-gray-400 text-sm">
                  {intl.formatMessage({
                    id: 'page.deposit.calculating',
                    defaultMessage: 'Calculating...'
                  })}
                </div>
              )}
                {/* 显示充值预估金额 */}
                {balanceData && depositAmount && (
                  <div className="flex-1 flex items-center justify-start">
                    <div className="text-gray-400 text-sm">
                      {intl.formatMessage({
                        id: 'page.deposit.estimatedValue',
                        defaultMessage: 'Estimated Value'
                      })}
                    </div>
                    <div className="text-purple-400 text-sm font-semibold">
                      ≈ {Number(balanceData.purchaseAmount || 0).toFixed(2)} TOK
                    </div>

                  </div>
                )}

                {/* 显示可用余额 */}
                <div className="flex items-center gap-3">
                  <div className="text-white text-sm font-semibold">
                    {actualBalance} {selectedToken.symbol}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {intl.formatMessage({
                      id: 'page.deposit.availableBalance',
                      defaultMessage: 'Available Balance'
                    })}
                  </div>
                </div>


              </div>


            </div>
          )}

          {/* 步骤2：选择网络 */}
          <div className="space-y-2">
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setShowNetworkModal(true)}
            >
              <h2 className="text-lg font-semibold text-white">
                {intl.formatMessage({
                  id: 'page.deposit.selectNetwork',
                  defaultMessage: '2. Select network'
                })}
              </h2>
              <IoChevronDownOutline className="w-5 h-5 text-purple-500" />
            </div>

            {/* 显示选择的网络 */}
            {selectedNetwork && (
              <div className="space-y-3">
                <div className="bg-gray-800 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {React.createElement(getNetworkIcon(selectedNetwork.name), { className: "text-3xl" })}
                      <span className="text-white font-medium text-lg">{selectedNetwork.name}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>



          {/* 步骤3：确认地址 - 只在选择网络后显示 */}
          {selectedNetwork && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">
                  {intl.formatMessage({
                    id: 'page.deposit.confirmAddress',
                    defaultMessage: '3. Confirm the address'
                  })}
                </h2>
                <button
                  onClick={handleCopyAddress}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <IoCopyOutline className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="bg-gray-800 rounded-2xl p-4">
                <div className="text-gray-300 text-sm break-all font-mono">
                  {walletAddress}
                </div>
              </div>

              {/* 表单验证错误提示 */}
              {(validationErrors.wallet || validationErrors.network) && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-red-400">
                    <span className="text-sm">⚠️</span>
                    <span className="text-sm">
                      {validationErrors.wallet || validationErrors.network}
                    </span>
                  </div>
                </div>
              )}

              {/* 充值按钮区域 */}
              <div className="flex mt-6 gap-4">
                {/* 钱包充值按钮 */}
                <button
                  onClick={handleDeposit}
                  disabled={!canSubmit}
                  className={classNames(
                    "w-full py-4 rounded-2xl font-semibold text-lg transition-colors",
                    {
                      "bg-purple-500 hover:bg-purple-600 text-white": canSubmit,
                      "bg-gray-600 text-gray-400 cursor-not-allowed": !canSubmit
                    }
                  )}
                >
                  {isProcessing ? (
                    intl.formatMessage({
                      id: 'page.deposit.processing',
                      defaultMessage: 'Processing...'
                    })
                  ) : !walletAddress ? (
                    intl.formatMessage({
                      id: 'page.deposit.connectWallet',
                      defaultMessage: 'Connect Wallet'
                    })
                  ) : !isCorrectNetwork ? (
                    intl.formatMessage({
                      id: 'page.deposit.switchNetworkFirst',
                      defaultMessage: 'Switch network'
                    })
                  ) : !selectedToken ? (
                    intl.formatMessage({
                      id: 'page.deposit.selectToken',
                      defaultMessage: 'Select Token'
                    })
                  ) : !depositAmount ? (
                    intl.formatMessage({
                      id: 'page.deposit.enterAmount',
                      defaultMessage: 'Enter Amount'
                    })
                  ) : validationErrors.amount || validationErrors.balance ? (
                    intl.formatMessage({
                      id: 'page.deposit.fixErrors',
                      defaultMessage: 'Fix Errors'
                    })
                  ) : (
                    intl.formatMessage({
                      id: 'page.deposit.walletDeposit',
                      defaultMessage: 'Deposit'
                    })
                  )}
                </button>

                {/* 显示二维码按钮 */}
                <button
                  onClick={handleShowQR}
                  className="w-full py-4 rounded-2xl font-semibold text-lg bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                >
                  {intl.formatMessage({
                    id: 'page.deposit.showQR',
                    defaultMessage: 'Show QR Code'
                  })}
                </button>
              </div>

            </div>
          )}
        </div>

        {/* 网络选择全屏模态框 */}
        {showNetworkModal && (
          <div className="fixed inset-0 z-50 bg-black">
            <div className="px-4 py-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">
                  {intl.formatMessage({
                    id: 'page.deposit.selectNetwork',
                    defaultMessage: '2. Select network'
                  })}
                </h2>
                <button
                  onClick={() => setShowNetworkModal(false)}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <IoChevronDownOutline className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="bg-gray-800 rounded-2xl p-4">
                <div className="text-center mb-6">
                  <h3 className="text-white text-lg font-semibold mb-2">
                    {intl.formatMessage({
                      id: 'page.deposit.chooseNetwork',
                      defaultMessage: 'Choose network'
                    })}
                  </h3>
                </div>

                <div className="space-y-1">
                  {networkConfigs.map((network) => (
                    <div
                      key={network.chainId}
                      className={classNames(
                        "flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors",
                        {
                          "bg-purple-500/20 border border-purple-500/50": selectedNetwork?.chainId === network.chainId,
                          "hover:bg-gray-700": selectedNetwork?.chainId !== network.chainId
                        }
                      )}
                      onClick={() => {
                        handleNetworkChange(network);
                        setShowNetworkModal(false);
                      }}
                    >
                      {React.createElement(getNetworkIcon(network.name), { className: "text-3xl" })}
                      <span className="text-white font-medium text-lg">{network.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 点击外部关闭下拉菜单 */}
        {showTokenDropdown && (
          <div
            className="fixed inset-0 z-0"
            onClick={() => setShowTokenDropdown(false)}
          />
        )}

        {/* QR Code Modal - 精确复刻截图设计 */}
        <Drawer
          open={showQRModal}
          onClose={() => setShowQRModal(false)}
          footer={null}
          width="100%"
          height="100%"
          placement="bottom"
          styles={{
            body: { padding: 0, height: '100vh' },
          }}
        >
          <div className="flex flex-col h-full bg-black text-white">
            {/* 顶部区域 - 黑色背景 */}
            <div className="px-6 py-8 text-center">
              <h1 className="text-white text-xl font-normal mb-8">
                {intl.formatMessage({
                  id: 'page.recharge.qrTitle',
                  defaultMessage: '充值pump钱包'
                })}
              </h1>

              {/* Crypto选择器 */}
              <div className="bg-gray-800 rounded-2xl p-4 flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  {selectedToken && React.createElement(getTokenIcon(selectedToken.symbol), { className: "text-2xl" })}
                  <span className="text-white font-medium">Crypto</span>
                </div>
                <IoChevronForwardOutline className="w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* 主要QR区域 - 紫色渐变背景 */}
            <div className="flex-1 relative" style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #9333EA 100%)',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px'
            }}>
              <div className="px-6 py-8 text-center h-full flex flex-col">
                {/* QR标题 */}
                <div className="mb-8">
                  <h2 className="text-white text-2xl font-semibold mb-2">Scan This QR</h2>
                  <p className="text-white/90 text-base">Point This QR To The Scan Place</p>
                </div>

                {/* QR码 */}
                <div className="flex-1 flex items-center justify-center mb-8">
                  <div className="bg-white rounded-3xl p-6 shadow-xl">
                    <div style={{ width: '240px', height: '240px' }}>
                      <QRCode
                        value={getQRCodeValue() || walletAddress || 'Sample QR Code'}
                        size={240}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        bgColor="#FFFFFF"
                        fgColor="#000000"
                        level="M"
                      />
                    </div>
                  </div>
                </div>

                {/* 仅发送USDT */}
                <div className="mb-8">
                  <p className="text-white text-lg font-medium">
                    {intl.formatMessage({
                      id: 'page.recharge.onlyToken',
                      defaultMessage: '仅发送{token}，其他币种无法接收'
                    }, {
                      token: selectedToken?.symbol
                    })}
                  </p>
                </div>

                {/* 虚线分隔 */}
                <div className="border-t-2 border-dashed border-white/30 mb-6"></div>

                {/* 地址复制区域 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white text-lg font-medium">
                      {intl.formatMessage({
                        id: 'page.recharge.copyAddress',
                        defaultMessage: '复制地址'
                      })}
                    </span>
                    <button
                      onClick={handleCopyAddress}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <IoCopyOutline className="w-6 h-6 text-white" />
                    </button>
                  </div>

                  {/* 地址显示 */}
                  <div className="text-white text-sm font-mono break-all leading-relaxed px-2">
                    {walletAddress}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Drawer>

        {/* 显示错误信息 */}
        {error && (
          <div className="fixed bottom-4 left-4 right-4 bg-red-500 text-white p-4 rounded-xl shadow-lg z-50">
            <div className="flex items-center gap-3">
              <span className="text-xl">❌</span>
              <div className="flex-1">
                <div className="font-semibold text-sm">
                  {intl.formatMessage({
                    id: 'page.deposit.error.title',
                    defaultMessage: 'Transaction Error'
                  })}
                </div>
                <div className="text-sm mt-1">{error}</div>
              </div>
              <button
                onClick={clearError}
                className="text-white/80 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* 成功提示 */}
        {/* 这里可以添加成功状态的显示 */}
      </div>
    </NavBar>
  );
};

export default DepositPage;