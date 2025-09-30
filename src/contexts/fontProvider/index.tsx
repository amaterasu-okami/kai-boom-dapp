import { Helmet } from "@umijs/max";

import "@fontsource-variable/noto-sans";
import notoSansWoff2 from "@fontsource-variable/noto-sans/files/noto-sans-latin-wght-normal.woff2";

import "@fontsource-variable/urbanist";
import UrbanistWoff2 from "@fontsource-variable/urbanist/files/urbanist-latin-wght-normal.woff2";

export const FontProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Helmet>
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={notoSansWoff2}
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={UrbanistWoff2}
          crossOrigin="anonymous"
        />
        {/* 添加內聯樣式，確保預加載的字體立即被應用 */}
        <style>
          {`
            @font-face {
              font-family: 'Noto Sans Variable';
              src: url(${notoSansWoff2}) format('woff2');
              font-weight: 100 900;
              font-style: normal;
              font-display: swap;
            }
            
            @font-face {
              font-family: 'Urbanist Variable';
              src: url(${UrbanistWoff2}) format('woff2');
              font-weight: 100 900;
              font-style: normal;
              font-display: swap;
            }
          `}
        </style>
      </Helmet>
      {children}
    </>
  );
};