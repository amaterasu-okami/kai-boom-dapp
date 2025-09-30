#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 环境变量验证脚本
// 用法: node scripts/validate-env.js [environment]
// 例如: node scripts/validate-env.js development

const args = process.argv.slice(2);
const environment = args[0] || 'development';

console.log(`🔍 验证 ${environment} 环境变量配置...`);

// 读取环境变量文件
const envFile = path.join(__dirname, '..', `env.${environment}`);

if (!fs.existsSync(envFile)) {
  console.error(`❌ 环境变量文件不存在: ${envFile}`);
  process.exit(1);
}

// 读取文件内容
const envContent = fs.readFileSync(envFile, 'utf8');
const envLines = envContent.split('\n').filter(line => 
  line.trim() && !line.trim().startsWith('#')
);

// 解析环境变量
const envVars = {};
envLines.forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

console.log(`📄 找到 ${Object.keys(envVars).length} 个环境变量`);

// 必需的环境变量列表
const requiredVars = [
  'UMI_APP_ENV',
  'UMI_APP_IN_DEV',
  'UMI_APP_PROJECT_NAME',
  'UMI_APP_PROJECT_DESCRIPTION',
  'UMI_APP_PROJECT_URL',
  'UMI_APP_VN_API_TRADING',
  'UMI_APP_VN_API_VIDEO',
  'UMI_APP_VN_API_PEPESWAP',
  'UMI_APP_VN_API_TOKCHAIN',
  'UMI_APP_VN_API_USER',
  'UMI_APP_VN_API_FILE',
  'UMI_APP_TOK_CHAIN_ID',
  'UMI_APP_TOK_CHAIN_NAME',
  'UMI_APP_TOK_RPC_URL',
  'UMI_APP_TOK_WSS_URL',
  'UMI_APP_TOK_EXPLORER_URL',
  'UMI_APP_TOK_SWAP_API',
  'UMI_APP_TOK_SCAN_API',
  'UMI_APP_TOK_TOKEN_CONTRACT',
  'UMI_APP_WALLET_CONNECT_PROJECT_ID',
  'UMI_APP_ETHEREUM_RPC_URL',
  'UMI_APP_ETHEREUM_WSS_URL',
  'UMI_APP_SEPOLIA_RPC_URL',
  'UMI_APP_SEPOLIA_WSS_URL',
  'UMI_APP_SECRET_KEY'
];

// 检查缺失的环境变量
const missing = requiredVars.filter(varName => !envVars[varName]);
const present = requiredVars.filter(varName => envVars[varName]);

console.log(`\n📊 检查结果:`);
console.log(`✅ 已配置: ${present.length}/${requiredVars.length}`);

if (missing.length > 0) {
  console.log(`❌ 缺失: ${missing.length}/${requiredVars.length}`);
  console.log('\n🚨 缺失的环境变量:');
  missing.forEach((varName, index) => {
    console.log(`  ${index + 1}. ${varName}`);
  });
} else {
  console.log(`✅ 所有必需的环境变量都已配置`);
}

// 格式验证
console.log('\n🔍 格式验证:');
const validationErrors = [];

// URL格式验证
const urlVars = [
  'UMI_APP_PROJECT_URL',
  'UMI_APP_VN_API_TRADING',
  'UMI_APP_VN_API_VIDEO',
  'UMI_APP_VN_API_PEPESWAP',
  'UMI_APP_VN_API_TOKCHAIN',
  'UMI_APP_VN_API_USER',
  'UMI_APP_VN_API_FILE',
  'UMI_APP_TOK_RPC_URL',
  'UMI_APP_TOK_EXPLORER_URL',
  'UMI_APP_TOK_SWAP_API',
  'UMI_APP_TOK_SCAN_API',
  'UMI_APP_ETHEREUM_RPC_URL',
  'UMI_APP_SEPOLIA_RPC_URL'
];

urlVars.forEach(varName => {
  const value = envVars[varName];
  if (value && !/^https?:\/\/.+/.test(value)) {
    validationErrors.push(`${varName}: 无效的URL格式`);
  }
});

// WebSocket URL验证
const wssVars = ['UMI_APP_TOK_WSS_URL', 'UMI_APP_ETHEREUM_WSS_URL', 'UMI_APP_SEPOLIA_WSS_URL'];
wssVars.forEach(varName => {
  const value = envVars[varName];
  if (value && !/^wss?:\/\/.+/.test(value)) {
    validationErrors.push(`${varName}: 无效的WebSocket URL格式`);
  }
});

// 链ID验证
if (envVars.UMI_APP_TOK_CHAIN_ID && !/^\d+$/.test(envVars.UMI_APP_TOK_CHAIN_ID)) {
  validationErrors.push('UMI_APP_TOK_CHAIN_ID: 必须是数字');
}

// 合约地址验证
if (envVars.UMI_APP_TOK_TOKEN_CONTRACT && !/^0x[a-fA-F0-9]{40}$/.test(envVars.UMI_APP_TOK_TOKEN_CONTRACT)) {
  validationErrors.push('UMI_APP_TOK_TOKEN_CONTRACT: 无效的以太坊地址格式');
}

// 环境一致性检查
if (environment === 'production') {
  if (envVars.UMI_APP_ENV !== 'production') {
    validationErrors.push('UMI_APP_ENV: 生产环境应该设置为 "production"');
  }
  if (envVars.UMI_APP_IN_DEV !== 'false') {
    validationErrors.push('UMI_APP_IN_DEV: 生产环境应该设置为 "false"');
  }
  if (envVars.UMI_APP_SECRET_KEY === 'Zl7o*BCQEOc0_!_3Q9rV=!uK4j+9AM#7') {
    validationErrors.push('UMI_APP_SECRET_KEY: 生产环境不应使用默认测试密钥');
  }
}

if (environment === 'development') {
  if (envVars.UMI_APP_ENV !== 'development') {
    validationErrors.push('UMI_APP_ENV: 开发环境应该设置为 "development"');
  }
  if (envVars.UMI_APP_IN_DEV !== 'true') {
    validationErrors.push('UMI_APP_IN_DEV: 开发环境应该设置为 "true"');
  }
}

if (validationErrors.length > 0) {
  console.log('❌ 发现格式错误:');
  validationErrors.forEach((error, index) => {
    console.log(`  ${index + 1}. ${error}`);
  });
} else {
  console.log('✅ 所有环境变量格式正确');
}

// 总结
console.log('\n📋 验证总结:');
const totalErrors = missing.length + validationErrors.length;
if (totalErrors === 0) {
  console.log('🎉 环境变量配置完全正确!');
  process.exit(0);
} else {
  console.log(`🚨 发现 ${totalErrors} 个问题需要修复`);
  console.log('请修复以上问题后重新验证');
  process.exit(1);
}