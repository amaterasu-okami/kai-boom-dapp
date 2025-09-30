#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 当前环境变量状态\n');

// 显示运行时环境变量
console.log('📊 运行时环境变量:');
console.log(`   UMI_APP_ENV: ${process.env.UMI_APP_ENV || '未设置'}`);
console.log(`   UMI_APP_IN_DEV: ${process.env.UMI_APP_IN_DEV || '未设置'}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV || '未设置'}\n`);

// 根据当前环境变量确定应该加载的文件
const currentEnv = process.env.UMI_APP_ENV || 'development';
console.log(`🎯 当前环境: ${currentEnv}`);
console.log(`📁 应该加载的配置文件: env.${currentEnv}\n`);

// 检查配置文件是否存在
const envFile = path.join(__dirname, '..', `env.${currentEnv}`);
if (fs.existsSync(envFile)) {
  console.log(`✅ 配置文件存在: ${envFile}`);
  
  // 读取并显示部分关键配置
  const envContent = fs.readFileSync(envFile, 'utf8');
  const envLines = envContent.split('\n').filter(line => 
    line.trim() && !line.trim().startsWith('#')
  );
  
  console.log(`📋 配置文件包含 ${envLines.length} 个环境变量\n`);
  
  // 显示关键配置
  const keyConfigs = [
    'UMI_APP_ENV',
    'UMI_APP_IN_DEV', 
    'UMI_APP_PROJECT_NAME',
    'UMI_APP_TOK_CHAIN_ID',
    'UMI_APP_TOK_CHAIN_NAME'
  ];
  
  console.log('🔑 关键配置:');
  const envVars = {};
  envLines.forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      envVars[key.trim()] = valueParts.join('=').trim();
    }
  });
  
  keyConfigs.forEach(key => {
    const value = envVars[key] || '未设置';
    console.log(`   ${key}: ${value}`);
  });
  
} else {
  console.log(`❌ 配置文件不存在: ${envFile}`);
}

console.log('\n🛠️  可用命令:');
console.log('   yarn start:development  # 切换到开发环境');
console.log('   yarn start:production   # 切换到生产环境');
console.log('   yarn validate-env:dev   # 验证开发环境配置');
console.log('   yarn validate-env:prod  # 验证生产环境配置');
console.log('   yarn show-env           # 显示当前环境状态');