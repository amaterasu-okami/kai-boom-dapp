import { defineConfig } from "@umijs/max";
import CompressionWebpackPlugin from "compression-webpack-plugin";

const prodGzipList = ["js", "css"];
const IN_DEV = process.env.UMI_APP_IN_DEV;

export default defineConfig({
  antd: {},
  model: {},
  request: {
    dataField: "",
  },
  reactQuery: {},
  locale: {
    default: "en-US",
    antd: true,
    baseNavigator: true,
  },
  routes: [
    {
      path: "/video",
      routes: [
        {
          path: "/video",
          component: "video",
        },
        {
          path: "/video/:id",
          component: "video/id",
        },
      ],
    },
    {
      path: "/user",
      routes: [
        {
          path: "/user/:id",
          component: "user/[id]",
        },
      ],
    },
    {
      path: "/list",
      component: "list",
    },
    {
      path: "/trade",
      routes: [
        {
          path: "/trade",
          component: "trade",
        },
        {
          path: "/trade/market",
          component: "trade/market",
        },
      ]
    },
    {
      path: "/create",
      routes: [
        {
          path: "/create",
          component: "create",
        },
        {
          path: "/create/info",
          component: "create/info",
        }
      ],
    },
    {
      path: "/me",
      routes: [
        {
          path: "/me",
          component: "me",
        },
        {
          path: "/me/followers",
          component: "me/followers",
        },
        {
          path: "/me/following",
          component: "me/following",
        },
        {
          path: "/me/likes",
          component: "me/likes",
        },
        {
          path: "/me/setting",
          routes: [
            {
              path: "/me/setting",
              component: "me/setting",
            },
            {
              path: "/me/setting/privacy",
              component: "me/setting/privacy",
            },
            {
              path: "/me/setting/tos",
              component: "me/setting/tos",
            },
          ],
        },
      ],
    },
    {
      path: "/wallet",
      routes: [
        {
          path: "/wallet",
          component: "wallet",
        },
        {
          path: "/wallet/income",
          component: "wallet/income",
        },
        {
          path: "/wallet/deposit",
          component: "wallet/deposit",
        },
        {
          path: "/wallet/recharge",
          component: "wallet/recharge",
        },
        {
          path: "/wallet/transaction",
          component: "wallet/transaction",
        },
        {
          path: "/wallet/add",
          component: "wallet/add",
        },
        {
          path: "/wallet/external",
          component: "wallet/external",
        },
        {
          path: "/wallet/war",
          routes: [
            {
              path: "/wallet/war",
              component: "wallet/war",
            },
            {
              path: "/wallet/war/pool",
              component: "wallet/war/pool",
            },
          ],
        },
      ],
    },
    {
      path: "/",
      redirect: "/video",
    },
    {
      path: "*",
      redirect: "/",
    },
  ],

  manifest: {
    basePath: "/",
  },
  fastRefresh: true,
  npmClient: "yarn",
  jsMinifier: "esbuild",
  jsMinifierOptions: {
    target: ["chrome80", "es2020"],
  },
  esbuildMinifyIIFE: true,

  // 代碼分割優化
  codeSplitting: {
    jsStrategy: 'granularChunks',
  },

  // 構建優化
  chainWebpack(memo, { env, webpack }) {
    // 生產環境優化
    if (env === 'production') {
      // Gzip 壓縮
      if (prodGzipList.length) {
        memo.plugin('compression-webpack-plugin').use(CompressionWebpackPlugin, [
          {
            algorithm: 'gzip',
            test: new RegExp(`\\.(${prodGzipList.join('|')})$`),
            threshold: 10240,
            minRatio: 0.8,
          },
        ]);
      }

      // 分析包大小（開發時可用）
      if (process.env.ANALYZE) {
        memo.plugin('webpack-bundle-analyzer').use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin);
      }

      // 優化分塊
      memo.optimization.splitChunks({
        chunks: 'all',
        cacheGroups: {
          // 第三方庫
          vendor: {
            name: 'vendors',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: 'all',
          },
          // 通用組件
          common: {
            name: 'common',
            minChunks: 2,
            priority: 5,
            chunks: 'all',
            reuseExistingChunk: true,
          },
          // React 相關
          react: {
            name: 'react',
            test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
            priority: 20,
            chunks: 'all',
          },
          // Antd
          antd: {
            name: 'antd',
            test: /[\\/]node_modules[\\/]antd[\\/]/,
            priority: 15,
            chunks: 'all',
          },
        },
      });
    }

    return memo;
  },
  headScripts: [
    !IN_DEV
      ? `;(function () {
        if (!('serviceWorker' in navigator)) {
          return
        }
        window.addEventListener('load', function () {
          var e = '/service-worker.js?v=${Date.now()}'
          navigator.serviceWorker
            .register(e)
            .then(function (n) {
              n.onupdatefound = function () {
                var e = n.installing
                e.onstatechange = function () {
                  switch (e.state) {
                    case 'installed':
                      navigator.serviceWorker.controller
                        ? console.log('New or updated content is available.')
                        : console.log('Content is now available offline!')
                      break
                    case 'redundant':
                      console.error(
                        'The installing service worker became redundant.'
                      )
                  }
                }
              }
            })
            .catch(function (e) {
              console.error('Error during service worker registration:', e)
            })
        })
      })()`
      : "",
  ],

  links: [
    {
      rel: "icon",
      href: "/icon.svg",
      type: "image/x-icon",
    },
    {
      rel: "apple-touch-icon",
      href: "/icon.png",
      type: "image/png",
    },
    {
      rel: "manifest",
      href: "/manifest.json",
    },
  ],

  metas: [
    {
      name: "theme-color",
      content: "#000000",
    },
    {
      name: "keywords",
      content: "meta,web3,blockchain,ethereum,social,ai,tiktok,vn",
    },
    {
      name: "description",
      content:
        "Boom is a web3 social media platform that rewards users for creating and sharing content.",
    },
    {
      name: "title",
      content: "Boom - Web3 Social Media",
    },
    {
      name: "og:title",
      content: "Boom - Web3 Social Media",
    },
    {
      name: "og:description",
      content:
        "Boom is a web3 social media platform that rewards users for creating and sharing content.",
    },
    {
      name: "og:image",
      content: "/logo.png",
    },
    {
      name: "twitter:card",
      content: "summary_large_image",
    },
    {
      name: "twitter:image",
      content: "/logo.png",
    },
    {
      name: "format-detection",
      content: "telephone=no",
    },
  ],

  styles: [
    {
      content: `
      body {
        background: url("/graph.png"), linear-gradient(
          180deg,
          rgba(0, 0, 0, 1) 0%,
          rgba(0, 0, 0, 1) 100%
        );
        background-size: contain;
        background-repeat: no-repeat;
        background-attachment: fixed;
        background-position: center;
      }
      `,
    },
  ],

  extraPostCSSPlugins: [
    require("@tailwindcss/postcss")
  ],
});
