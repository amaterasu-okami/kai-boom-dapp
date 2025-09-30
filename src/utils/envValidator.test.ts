// 简单的环境变量校验测试
import { validateEnvironment } from './envValidator';

// 这个文件用于手动测试环境变量校验功能
// 在浏览器控制台中运行: window.testEnvValidation()

declare global {
  interface Window {
    testEnvValidation: () => void;
    simulateEnvError: () => void;
  }
}

// 测试正常的环境变量校验
window.testEnvValidation = () => {
  console.log('🧪 开始测试环境变量校验...');
  
  try {
    const result = validateEnvironment();
    console.log('📊 校验结果:', result);
    
    if (result.isValid) {
      console.log('✅ 环境变量校验通过!');
    } else {
      console.log('❌ 环境变量校验失败!');
      console.log('错误:', result.errors);
    }
    
    if (result.warnings.length > 0) {
      console.log('⚠️ 警告:', result.warnings);
    }
    
    return result;
  } catch (error) {
    console.error('🚨 校验系统异常:', error);
    return null;
  }
};

// 模拟环境变量错误
window.simulateEnvError = () => {
  console.log('🧪 模拟环境变量错误...');
  
  // 临时备份原始值
  const originalValues: Record<string, string | undefined> = {};
  const testVars = ['UMI_APP_ENV', 'UMI_APP_PROJECT_NAME', 'UMI_APP_TOK_CHAIN_ID'];
  
  testVars.forEach(varName => {
    originalValues[varName] = process.env[varName];
    // 删除环境变量来模拟错误
    delete (process.env as any)[varName];
  });
  
  // 运行校验
  const result = validateEnvironment();
  console.log('📊 模拟错误后的校验结果:', result);
  
  // 恢复原始值
  testVars.forEach(varName => {
    if (originalValues[varName] !== undefined) {
      (process.env as any)[varName] = originalValues[varName];
    }
  });
  
  console.log('🔄 已恢复环境变量');
  return result;
};

console.log('🧪 环境变量测试工具已加载');
console.log('运行 window.testEnvValidation() 测试当前环境');
console.log('运行 window.simulateEnvError() 模拟错误场景');