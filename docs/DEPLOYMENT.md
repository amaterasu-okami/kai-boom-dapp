# Boom 前端项目 CI/CD 部署指南

## 项目基本信息

- **项目类型**: 前端 SPA 应用
- **技术栈**: UmiJS 4 + React 18 + TypeScript
- **包管理器**: Yarn (推荐) 或 npm
- **Node.js 版本要求**: >= 18.x

## 构建流程

### 1. 安装依赖

```bash
# 推荐使用 yarn
npm install -g yarn
yarn install

# 或使用 npm
npm install
```

### 2. 构建命令

```bash
# 开发环境构建
yarn build:development

# 生产环境构建 (推荐)
yarn build:production

# 基础构建
yarn build
```

### 3. 构建产物

- **构建目录**: `dist/`
- **入口文件**: `dist/index.html`
- **静态资源**: `dist/static/` (CSS、JS、图片等)

## 环境变量配置 ⚠️ 重要

### 🔐 配置策略

本项目采用**强制环境变量配置**策略：
- **无默认值**：所有环境变量必须明确设置
- **启动时校验**：应用启动时自动验证配置
- **配置错误时阻止启动**：确保配置正确性

### 📁 环境变量文件

项目包含两个环境配置文件：
- `env.development` - 开发环境配置
- `env.production` - 生产环境配置

### 🛠️ 部署时配置步骤

**运维必须执行的步骤**：

1. **选择正确的环境文件**
```bash
# 开发环境部署
cp env.development .env

# 生产环境部署 (推荐)
cp env.production .env
```

2. **验证环境配置**
```bash
# 验证开发环境配置
yarn validate-env:dev

# 验证生产环境配置
yarn validate-env:prod
```

3. **修改关键配置**（见下表）

### 📋 完整环境变量清单

| 变量名 | 描述 | 开发环境值 | 生产环境值 | 是否需要修改 |
|--------|------|------------|------------|-------------|
| **基础环境配置** |
| `UMI_APP_ENV` | 环境标识 | `development` | `production` | ✅ 必须正确 |
| `UMI_APP_IN_DEV` | 开发模式标识 | `true` | `false` | ✅ 必须正确 |
| **项目基本信息** |
| `UMI_APP_PROJECT_NAME` | 项目名称 | `Boom DevMode` | `Boom` | 🔧 可选修改 |
| `UMI_APP_PROJECT_DESCRIPTION` | 项目描述 | 相同 | 相同 | 🔧 可选修改 |
| `UMI_APP_PROJECT_URL` | 项目URL | `https://boom-dev.vn.com` | `https://boom.vn.com` | ⚠️ 必须修改 |
| **API端点配置** |
| `UMI_APP_VN_API_TRADING` | 交易API | `https://api.vn.com/bot-service` | 相同 | 🔧 可选修改 |
| `UMI_APP_VN_API_VIDEO` | 视频API | `https://api.vn.com/search_web` | 相同 | 🔧 可选修改 |
| `UMI_APP_VN_API_PEPESWAP` | PepeSwap API | `https://pepeswap.tokchain.org/api` | 相同 | 🔧 可选修改 |
| `UMI_APP_VN_API_TOKCHAIN` | TOKChain API | `https://scan.tokchain.org/api` | 相同 | 🔧 可选修改 |
| `UMI_APP_VN_API_USER` | 用户API | `https://api.vn.com/user` | 相同 | 🔧 可选修改 |
| `UMI_APP_VN_API_FILE` | 文件API | `https://api.vn.com` | 相同 | 🔧 可选修改 |
| **TOK链配置** |
| `UMI_APP_TOK_CHAIN_ID` | TOK链ID | `15042` | `9200` | ✅ 必须正确 |
| `UMI_APP_TOK_CHAIN_NAME` | TOK链名称 | `TOK Dev` | `TOK` | ✅ 必须正确 |
| `UMI_APP_TOK_RPC_URL` | TOK链RPC | `https://devrpc.tokchain.org` | `https://rpc.tokchain.org` | ✅ 必须正确 |
| `UMI_APP_TOK_WSS_URL` | TOK链WebSocket | `wss://devrpc.tokchain.org` | `wss://rpc.tokchain.org` | ✅ 必须正确 |
| `UMI_APP_TOK_EXPLORER_URL` | TOK链浏览器 | `https://devscan.tokchain.org/` | `https://scan.tokchain.org` | ✅ 必须正确 |
| `UMI_APP_TOK_SWAP_API` | TOK交换API | `https://devswap.tokchain.org/api` | `https://swap.tokchain.org/api` | ✅ 必须正确 |
| `UMI_APP_TOK_SCAN_API` | TOK扫描API | `https://devscan.tokchain.org/api` | `https://scan.tokchain.org/api` | ✅ 必须正确 |
| `UMI_APP_TOK_TOKEN_CONTRACT` | TOK代币合约 | `0xcc66ac9...` | 相同 | 🔧 可选修改 |
| **Web3配置** |
| `UMI_APP_WALLET_CONNECT_PROJECT_ID` | WalletConnect项目ID | `f80e48569773...` | 相同 | ⚠️ 生产环境建议修改 |
| **以太坊配置** |
| `UMI_APP_ETHEREUM_RPC_URL` | 以太坊RPC | `https://ethereum-rpc.publicnode.com` | 相同 | 🔧 可选修改 |
| `UMI_APP_ETHEREUM_WSS_URL` | 以太坊WebSocket | `wss://ethereum-rpc.publicnode.com` | 相同 | 🔧 可选修改 |
| `UMI_APP_SEPOLIA_RPC_URL` | Sepolia RPC | `https://ethereum-sepolia-rpc.publicnode.com` | 相同 | 🔧 可选修改 |
| `UMI_APP_SEPOLIA_WSS_URL` | Sepolia WebSocket | `wss://ethereum-sepolia-rpc.publicnode.com` | 相同 | 🔧 可选修改 |
| **安全配置** |
| `UMI_APP_SECRET_KEY` | 应用密钥 | `Zl7o*BCQEOc0_!_3Q9rV=!uK4j+9AM#7` | `your-production-secret-key-here` | 🚨 **生产环境必须修改** |

### 🚨 关键配置要求

**生产环境部署前必须修改的配置**：

1. **应用密钥** (`UMI_APP_SECRET_KEY`)
   ```bash
   # 生成安全的随机密钥
   openssl rand -base64 32
   # 或
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

2. **项目URL** (`UMI_APP_PROJECT_URL`)
   - 修改为实际的生产域名

3. **WalletConnect项目ID** (`UMI_APP_WALLET_CONNECT_PROJECT_ID`)
   - 建议申请独立的生产环境项目ID

### 🔍 环境配置验证工具

**可用命令**：
```bash
# 验证环境配置
yarn validate-env:dev      # 验证开发环境
yarn validate-env:prod     # 验证生产环境
yarn show-env              # 显示当前环境状态

# 构建前验证
yarn validate-env:prod && yarn build:production
```

### ⚠️ 常见配置错误

1. **环境变量未加载**
   - 症状：应用启动时显示环境变量错误页面
   - 解决：确保环境文件被正确复制和加载

2. **生产环境使用测试密钥**
   - 症状：验证工具报告安全警告
   - 解决：修改 `UMI_APP_SECRET_KEY` 为安全密钥

3. **链配置错误**
   - 症状：Web3 功能无法正常工作
   - 解决：确保TOK链相关配置与目标环境匹配

## 部署要求

### 1. Web 服务器配置

**关键要求**:
- 支持 SPA 路由（所有路由指向 index.html）
- 启用 Gzip/Brotli 压缩
- 配置静态资源缓存
- **必须使用 HTTPS**（Web3 功能要求）

### 2. Nginx 配置示例

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    root /path/to/dist;
    index index.html;
    
    # SPA 路由支持 (重要!)
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Service Worker 不缓存
    location = /service-worker.js {
        add_header Cache-Control "no-cache";
    }
    
    # PWA manifest
    location = /manifest.json {
        add_header Content-Type "application/manifest+json";
    }
}
```

## CI/CD Pipeline 建议

### 1. 构建阶段

```yaml
# 示例 GitHub Actions / GitLab CI
build:
  stage: build
  image: node:20-alpine
  script:
    - yarn install --frozen-lockfile
    - yarn build:production
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour
```

### 2. 部署阶段

```yaml
deploy:
  stage: deploy
  script:
    - rsync -av --delete dist/ /var/www/html/
    - nginx -s reload
  only:
    - main
```

## 性能优化配置

### 1. 构建优化

项目已配置：
- ✅ JavaScript/CSS 压缩 (esbuild)
- ✅ Gzip/Brotli 压缩
- ✅ 代码分割
- ✅ Tree shaking
- ✅ 资源文件 hash 命名

### 2. 缓存策略

```nginx
# HTML 文件 - 不缓存
location ~* \.html$ {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}

# JS/CSS 文件 - 长期缓存
location ~* \.(js|css)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# 图片等静态资源 - 长期缓存
location ~* \.(png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 健康检查

### 1. 检查端点

可以配置简单的健康检查：

```nginx
location = /health {
    access_log off;
    return 200 "healthy\n";
    add_header Content-Type text/plain;
}
```

### 2. 检查脚本

```bash
#!/bin/bash
# health-check.sh
response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/health)
if [ $response != "200" ]; then
    exit 1
fi
```

## 常见问题

### 1. 路由 404 问题

**原因**: SPA 应用需要所有路由都指向 index.html  
**解决**: 确保 Nginx 配置了 `try_files $uri $uri/ /index.html;`

### 2. 静态资源 404

**原因**: 资源路径配置错误  
**解决**: 检查 `publicPath` 配置和部署路径

### 3. Web3 功能异常

**原因**: 没有使用 HTTPS  
**解决**: 必须配置 SSL 证书，使用 HTTPS 访问

## 监控建议

### 1. 关键指标

- 页面加载时间
- 静态资源加载状态
- JavaScript 错误率
- API 请求成功率

### 2. 日志收集

建议收集：
- Nginx 访问日志
- Nginx 错误日志
- 前端 JavaScript 错误 (可通过 Sentry 等工具)

## 回滚策略

### 1. 蓝绿部署

```bash
# 部署到新目录
rsync -av dist/ /var/www/html-new/

# 切换软链接
ln -sfn /var/www/html-new /var/www/html

# 重载服务
nginx -s reload
```

### 2. 版本管理

建议保留最近 3-5 个版本的构建产物，便于快速回滚。

## 前端交付给运维的材料清单

### 📦 1. 代码和构建产物

- **Git 仓库地址**: [填写实际地址]
- **分支策略**: 
  - `main` - 生产环境代码
  - `develop` - 开发环境代码
- **构建产物**: `dist/` 目录 (通过 `yarn build:production` 生成)

### 📋 2. 环境配置文件

- `env.development` - 开发环境配置模板
- `env.production` - 生产环境配置模板
- 本 `CI-CD-README.md` - 完整部署指南

### 🔧 3. 构建脚本和工具

```bash
# 构建命令
yarn install                 # 安装依赖
yarn validate-env:prod      # 验证生产环境配置
yarn build:production       # 生产环境构建

# 验证工具
yarn show-env               # 查看当前环境状态
yarn validate-env:dev       # 验证开发环境
yarn validate-env:prod      # 验证生产环境
```

### 🌐 4. 服务器配置要求

**必需的服务器配置**:
- **Node.js**: >= 18.x (仅构建时需要)
- **Web服务器**: Nginx (推荐) 或 Apache
- **HTTPS**: 必须配置 SSL 证书 (Web3功能要求)
- **域名**: 需要配置正确的域名解析

**推荐的服务器规格**:
- **CPU**: 2核心以上
- **内存**: 4GB 以上 
- **存储**: 10GB 以上
- **带宽**: 10Mbps 以上

### 🔑 5. 第三方服务依赖

**外部服务列表**:
- **TOK 区块链网络**: 
  - 生产环境: `https://rpc.tokchain.org`
  - 开发环境: `https://devrpc.tokchain.org`
- **以太坊网络**: `https://ethereum-rpc.publicnode.com`
- **第三方 API**: `https://api.vn.com/*` (多个端点)
- **WalletConnect**: 需要项目ID配置

### 📊 6. 监控和日志要求

**需要监控的指标**:
- HTTP 状态码 (特别是 4xx, 5xx)
- 页面加载时间 (建议 < 3秒)
- 静态资源加载成功率
- 应用可用性 (uptime > 99.9%)

**日志收集要求**:
- Nginx 访问日志 (access.log)
- Nginx 错误日志 (error.log)
- 应用启动日志
- 构建过程日志

### 🚨 7. 安全要求

**必须实施的安全措施**:
- SSL/TLS 证书配置 (Let's Encrypt 或商业证书)
- HTTP 强制跳转 HTTPS
- 安全头配置 (CSP, HSTS 等)
- 防火墙配置 (仅开放 80, 443 端口)
- 定期安全更新

**安全头配置示例**:
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

### 🔄 8. CI/CD 流水线建议

**标准部署流程**:
1. **源码拉取**: 从 Git 仓库拉取指定分支
2. **环境准备**: 复制正确的环境配置文件
3. **依赖安装**: `yarn install --frozen-lockfile`
4. **配置验证**: `yarn validate-env:prod`
5. **代码构建**: `yarn build:production`
6. **部署上线**: 复制 `dist/` 到Web服务器
7. **服务重启**: `nginx -s reload`
8. **健康检查**: 验证服务正常运行

**回滚流程**:
```bash
# 快速回滚到上一版本
ln -sfn /var/www/html-backup /var/www/html
nginx -s reload
```

### 📞 9. 支持和联系方式

**前端团队联系方式**:
- **项目负责人**: [Jessie] - [jessie@vn.com]
- **技术负责人**: [AJ] - [aj@vn.com]  
- **紧急联系**: [电话/微信]
- **项目群**: [VN产研群]

**技术支持**:
- **Git仓库**: [http://gl.vn-tools.net/frontend/vn-app]
- **文档地址**: -
- **问题追踪**: [Jira/禅道链接]

### 🎯 10. 验收标准

**部署成功的验收标准**:
- ✅ HTTPS 访问正常
- ✅ 所有页面路由正常 (无404)
- ✅ Web3 钱包连接功能正常
- ✅ API 请求正常响应
- ✅ 页面加载时间 < 3秒
- ✅ 移动端适配正常
- ✅ PWA 功能正常 (可安装、离线缓存)

**性能要求**:
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3s

## 需要运维配合的事项

1. **🌐 域名和证书**: 配置域名解析和 SSL 证书
2. **🚀 CDN 配置**: 如需 CDN 加速，配置相应规则  
3. **📊 监控告警**: 设置服务可用性监控和告警
4. **💾 备份策略**: 定期备份配置文件和构建产物
5. **🔒 安全配置**: 防火墙、安全组等网络安全配置
6. **🔧 环境变量**: 根据实际环境修改配置文件
7. **📈 性能优化**: 配置 CDN、压缩、缓存等优化措施

## 联系方式

- **前端负责人**: [AJ]
- **邮箱**: [aj@vn.com]
- **项目仓库**: [http://gl.vn-tools.net/frontend/vn-app]

---

**重要提醒**: 本项目是 Web3 应用，必须使用 HTTPS，否则钱包连接功能无法正常工作。 