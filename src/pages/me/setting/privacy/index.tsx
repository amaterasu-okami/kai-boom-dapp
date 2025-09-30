import React from 'react';
import { useIntl } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';

const PrivacyPolicyPage: React.FC = () => {
  const intl = useIntl();

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <NavBar>
      <div className="h-full bg-black text-white">
        {/* 頁面頭部 */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.privacy.title',
              defaultMessage: 'Privacy Policy'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleGoBack,
              size: 20
            }
          }}
          className="border-b border-gray-800/50"
        />

        {/* 隱私政策內容 */}
        <div className="flex-1 overflow-y-auto">
          {/* 主標題 */}
          <div className="px-6 pt-8 pb-6">
            <h1 className="text-4xl font-bold text-white leading-tight">
              {intl.formatMessage({
                id: 'page.privacy.title',
                defaultMessage: 'Privacy Policy'
              })}
            </h1>
          </div>

          {/* 分隔線 */}
          <div className="mx-6 border-t border-gray-700 mb-8"></div>

          {/* 內容文本 */}
          <div className="px-6 pb-8 space-y-6">
            {/* 更新日期和歡迎文本 */}
            <div className="text-gray-300 text-base leading-relaxed">
              <span className="font-medium">Last Updated: 7 January 2025</span>
              <span className="ml-0">Welcome to Vibes.meme, the Platform and services provided by Nest CoLimited ("Vibes.meme," "we," or "us"). This page outlines the terms by which you may utilize our online and/or mobile services, website ("Platform"), and software provided in conjunction with the service (collectively the "Services"). General Terms.</span>
            </div>

            {/* 服務條款段落 */}
            <div className="text-gray-300 text-base leading-relaxed">
              By accessing and placing an order with Vibes.meme, you confirm that you are in agreement with and bound by the terms of Service contained in the Terms & Conditions outlined below. These terms apply to the entire website and any email or other type of communication between you and Vibes.meme.
            </div>

            {/* 更多條款內容可以在這裡添加 */}
            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
              <p className="mb-4">
                By accessing and using this platform, you accept and agree to be bound by the terms and provision of this agreement.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">2. Privacy Policy</h2>
              <p className="mb-4">
                Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information when you use our services.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">3. User Conduct</h2>
              <p className="mb-4">
                Users are expected to conduct themselves in a respectful manner. Any abusive, harmful, or illegal content is strictly prohibited.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">4. Intellectual Property</h2>
              <p className="mb-4">
                All content on this platform, including but not limited to text, graphics, logos, and software, is protected by intellectual property laws.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">5. Limitation of Liability</h2>
              <p className="mb-4">
                Vibes.meme shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the platform.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">6. Modifications</h2>
              <p className="mb-4">
                We reserve the right to modify these terms at any time. Users will be notified of any significant changes to the terms and conditions.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">7. Contact Information</h2>
              <p className="mb-4">
                If you have any questions about these Terms & Conditions, please contact us at support@vibes.meme.
              </p>
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default PrivacyPolicyPage;