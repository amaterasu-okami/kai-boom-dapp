import React, { useState } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import PrimaryButton from '@/components/buttons/primary';
import {
  IoChevronDownOutline,
  IoCopyOutline,
} from 'react-icons/io5';
import { message, Modal, Input } from 'antd';
import classNames from 'classnames';
import { MdArrowBackIos } from 'react-icons/md';

// 支付方式数据
const paymentMethods = [
  {
    id: 'crypto',
    name: 'Crypto',
    icon: '💳',
    description: '加密货币支付',
    qrCode: true,
    address: '5TXBHYDNYPHXETDI54T1JX4VAGUWMDBW1CVGUNFUXFK'
  },
  {
    id: 'bankcard',
    name: 'Bank Card',
    icon: '💳',
    description: '银行卡支付',
    qrCode: false
  },
  {
    id: 'googlepay',
    name: 'Google Pay',
    icon: 'G',
    description: 'Google Pay 支付',
    qrCode: false
  },
];

// 预设金额
const presetAmounts = [25, 50, 75, 100, 200];

const RechargePage: React.FC = () => {
  const intl = useIntl();

  // 状态管理
  const [selectedPayment, setSelectedPayment] = useState(paymentMethods[0]);
  const [showPaymentDropdown, setShowPaymentDropdown] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('0');
  const [showQRModal, setShowQRModal] = useState(false);

  // 处理返回按钮
  const handleBack = () => {
    history.back();
  };

  // 处理金额输入变化
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许数字和小数点
    if (/^\d*\.?\d*$/.test(value)) {
      setRechargeAmount(value || '0');
    }
  };

  // 处理预设金额点击
  const handlePresetAmount = (amount: number) => {
    setRechargeAmount(amount.toString());
  };

  // 处理支付方式选择
  const handlePaymentSelect = (payment: typeof paymentMethods[0]) => {
    setSelectedPayment(payment);
    setShowPaymentDropdown(false);
  };

  // 处理确认按钮点击
  const handleConfirm = () => {
    // 验证金额
    const amount = parseFloat(rechargeAmount);
    if (amount < 20) {
      message.error(intl.formatMessage({
        id: 'page.recharge.minimumAmountError',
        defaultMessage: '最低充值金额为20USD'
      }));
      return;
    }

    // 如果是加密货币支付，显示二维码
    if (selectedPayment.qrCode) {
      setShowQRModal(true);
    } else {
      // 其他支付方式的处理逻辑
      message.success(intl.formatMessage({
        id: 'page.recharge.processingPayment',
        defaultMessage: '正在处理支付...'
      }));
    }
  };

  // 处理复制地址
  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(selectedPayment.address || '');
      message.success(intl.formatMessage({
        id: 'page.recharge.copySuccess',
        defaultMessage: 'Address copied to clipboard'
      }));
    } catch (error) {
      message.error(intl.formatMessage({
        id: 'page.recharge.copyFailed',
        defaultMessage: 'Failed to copy address'
      }));
    }
  };

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.recharge.title',
              defaultMessage: '充值钱包'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            }
          }}
        />

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {/* 支付方式选择 */}
          <div className="space-y-4">
            <div className="relative">
              <div
                className="bg-gray-800 rounded-2xl p-4 cursor-pointer"
                onClick={() => setShowPaymentDropdown(!showPaymentDropdown)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {selectedPayment.icon === 'G' ? (
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                        <span className="text-black font-bold text-sm">{selectedPayment.icon}</span>
                      </div>
                    ) : (
                      <span className="text-2xl">{selectedPayment.icon}</span>
                    )}
                    <span className="text-white font-medium text-lg">{selectedPayment.name}</span>
                  </div>
                  <IoChevronDownOutline className={classNames(
                    "w-5 h-5 text-gray-400 transition-transform",
                    { "rotate-180": showPaymentDropdown }
                  )} />
                </div>
              </div>

              {/* 支付方式下拉菜单 */}
              {showPaymentDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 rounded-2xl p-3 z-10 shadow-lg border border-gray-700">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={classNames(
                        "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors",
                        {
                          "bg-purple-500/20": selectedPayment.id === method.id,
                          "hover:bg-gray-700": selectedPayment.id !== method.id
                        }
                      )}
                      onClick={() => handlePaymentSelect(method)}
                    >
                      {method.icon === 'G' ? (
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                          <span className="text-black font-bold text-sm">{method.icon}</span>
                        </div>
                      ) : (
                        <span className="text-xl">{method.icon}</span>
                      )}
                      <span className="text-white font-medium">{method.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 金额输入区域 */}
          <div className="space-y-6">
            <div className="text-center">
              {/* 可输入的金额显示 */}
              <div className="relative mb-4">
                <div className="flex items-center justify-center">
                  <span className="text-6xl font-light text-white mr-2">$</span>
                  <Input
                    value={rechargeAmount}
                    onChange={handleAmountChange}
                    className="bg-transparent border-none text-6xl font-light text-white p-0 text-center w-auto min-w-32"
                    style={{
                      fontSize: '60px',
                      fontWeight: 300,
                      color: 'white',
                      boxShadow: 'none',
                      lineHeight: '1.2',
                      height: 'auto'
                    }}
                    placeholder="0"
                    inputMode="decimal"
                    variant='borderless'
                    autoFocus
                  />
                </div>
              </div>

              <div className="text-gray-400 text-lg">
                {rechargeAmount !== '0' && parseFloat(rechargeAmount) > 0
                  ? `${(parseFloat(rechargeAmount) / 100).toFixed(3)} SOL`
                  : '0 SOL'
                }
              </div>
              <div className="w-full h-px bg-gray-600 my-4"></div>
              <div className="text-gray-400 text-sm">
                {intl.formatMessage({
                  id: 'page.recharge.minimumDeposit',
                  defaultMessage: '最低存款为20USD'
                })}
              </div>
            </div>

            {/* 预设金额按钮 - 自适应大小，无滚动条 */}
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-2">
                {presetAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => handlePresetAmount(amount)}
                    className={classNames(
                      "py-3 px-2 rounded-full font-medium transition-colors text-center min-h-12 flex items-center justify-center",
                      {
                        "bg-yellow-600 text-white": rechargeAmount === amount.toString(),
                        "bg-gray-800 text-gray-300 hover:bg-gray-700": rechargeAmount !== amount.toString()
                      }
                    )}
                  >
                    <span className="text-sm">${amount}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 确认按钮 */}
        <div className="px-4 pb-6">
          <PrimaryButton
            block
            label={{
              text: intl.formatMessage({
                id: 'page.recharge.confirm',
                defaultMessage: '确认充值'
              })
            }}
            onClick={handleConfirm}
            disabled={!rechargeAmount || parseFloat(rechargeAmount) === 0}
            className="h-14"
          />
        </div>

        {/* 加密货币支付二维码模态框 */}
        <Modal
          open={showQRModal}
          onCancel={() => setShowQRModal(false)}
          footer={null}
          className="qr-modal"
          centered
          width={350}
          styles={{
            mask: { backgroundColor: 'rgba(0, 0, 0, 0.8)' }
          }}
        >
          <div className="bg-gradient-to-b from-purple-600 to-purple-800 rounded-3xl p-6 text-white relative overflow-hidden">
            {/* 标题 */}
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-2">
                {intl.formatMessage({
                  id: 'page.recharge.qrTitle',
                  defaultMessage: '充值pump钱包'
                })}
              </h2>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="text-2xl">💳</span>
                <span className="text-lg">{selectedPayment.name}</span>
              </div>
            </div>

            {/* 二维码区域 */}
            <div className="bg-white rounded-3xl p-6 mb-6">
              <div className="text-center mb-4">
                <h3 className="text-purple-600 text-lg font-semibold mb-2">
                  Scan This QR
                </h3>
                <p className="text-purple-500 text-sm">
                  Point This QR To The Scan Place
                </p>
              </div>

              {/* 二维码占位 - 实际应该使用真实的二维码库 */}
              <div className="w-48 h-48 mx-auto bg-white rounded-2xl flex items-center justify-center border-4 border-gray-100">
                <div className="w-40 h-40 bg-gradient-to-br from-blue-600 to-black rounded-lg flex items-center justify-center">
                  <div className="grid grid-cols-8 gap-1 w-32 h-32">
                    {Array.from({ length: 64 }, (_, i) => (
                      <div
                        key={i}
                        className={classNames("w-1 h-1", {
                          "bg-black": Math.random() > 0.5,
                          "bg-white": Math.random() <= 0.5
                        })}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center mt-4">
                <p className="text-purple-600 font-medium">
                  {intl.formatMessage({
                    id: 'page.recharge.onlyUSDT',
                    defaultMessage: '仅发送USDT'
                  })}
                </p>
              </div>
            </div>

            {/* 充值金额显示 */}
            <div className="text-center mb-4">
              <div className="text-white text-lg">
                {intl.formatMessage({
                  id: 'page.recharge.amount',
                  defaultMessage: '充值金额'
                })}
              </div>
              <div className="text-yellow-300 text-2xl font-bold">
                ${rechargeAmount}
              </div>
            </div>

            {/* 地址复制 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-white font-medium">
                  {intl.formatMessage({
                    id: 'page.recharge.copyAddress',
                    defaultMessage: '复制地址'
                  })}
                </h4>
                <button
                  onClick={handleCopyAddress}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <IoCopyOutline className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="bg-purple-700/50 rounded-xl p-3">
                <div className="text-white text-sm font-mono break-all">
                  {selectedPayment.address}
                </div>
              </div>
            </div>

            {/* 装饰性虚线 */}
            <div className="absolute bottom-25 left-0 right-0 border-b-2 border-dashed border-white/30" />
          </div>
        </Modal>

        {/* 点击外部关闭下拉菜单 */}
        {showPaymentDropdown && (
          <div
            className="fixed inset-0 z-0"
            onClick={() => setShowPaymentDropdown(false)}
          />
        )}
      </div>
    </NavBar>
  );
};

export default RechargePage;