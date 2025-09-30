import React from 'react';
import { useIntl } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import { MdArrowBackIos } from 'react-icons/md';

const TermsOfServicePage: React.FC = () => {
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
              id: 'page.tos.title',
              defaultMessage: 'Terms of Service'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleGoBack,
              size: 20
            }
          }}
          className="border-b border-gray-800/50"
        />

        {/* 條款內容 */}
        <div className="flex-1 overflow-y-auto">
          {/* 主標題 */}
          <div className="px-6 pt-8 pb-6">
            <h1 className="text-4xl font-bold text-white leading-tight">
              {intl.formatMessage({
                id: 'page.tos.title',
                defaultMessage: 'Terms of Service'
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

            {/* 隱私政策具體內容 */}
            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">1. Information We Collect</h2>
              <p className="mb-4">
                We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
              <p className="mb-4">
                We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">3. Information Sharing</h2>
              <p className="mb-4">
                We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">4. Data Security</h2>
              <p className="mb-4">
                We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">5. Cookies and Tracking</h2>
              <p className="mb-4">
                We use cookies and similar tracking technologies to enhance your experience on our platform and analyze usage patterns.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">6. Your Rights</h2>
              <p className="mb-4">
                You have the right to access, update, or delete your personal information. You may also opt out of certain communications from us.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">7. Children's Privacy</h2>
              <p className="mb-4">
                Our services are not intended for children under 13. We do not knowingly collect personal information from children under 13.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">8. Changes to This Policy</h2>
              <p className="mb-4">
                We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page.
              </p>
            </div>

            <div className="text-gray-300 text-base leading-relaxed">
              <h2 className="text-xl font-semibold text-white mb-4">9. Contact Us</h2>
              <p className="mb-4">
                If you have any questions about this Privacy Policy, please contact us at privacy@vibes.meme.
              </p>
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default TermsOfServicePage;