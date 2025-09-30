export interface EnvValidationError {
  variable: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface EnvValidationResult {
  isValid: boolean;
  errors: EnvValidationError[];
  warnings: EnvValidationError[];
}

interface RequiredEnvVar {
  name: string;
  required: boolean;
  defaultValue?: string;
  validator?: (value: string) => boolean;
  description: string;
}

// 定义所有必需的环境变量
const REQUIRED_ENV_VARS: RequiredEnvVar[] = [
  // 基础环境配置
  {
    name: 'UMI_APP_ENV',
    required: true,
    validator: (value) => ['development', 'production'].includes(value),
    description: '应用环境类型'
  },
  {
    name: 'UMI_APP_IN_DEV',
    required: true,
    validator: (value) => ['true', 'false'].includes(value),
    description: '开发模式标识'
  },

  // 项目基本信息
  {
    name: 'UMI_APP_PROJECT_NAME',
    required: true,
    description: '项目名称'
  },
  {
    name: 'UMI_APP_PROJECT_DESCRIPTION',
    required: true,
    description: '项目描述'
  },
  {
    name: 'UMI_APP_PROJECT_URL',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: '项目URL'
  },

  // API端点配置
  {
    name: 'UMI_APP_VN_API',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'API端点'
  },
  

  // TOK链配置
  {
    name: 'UMI_APP_TOK_CHAIN_ID',
    required: true,
    validator: (value) => /^\d+$/.test(value) && parseInt(value) > 0,
    description: 'TOK链ID'
  },
  {
    name: 'UMI_APP_TOK_CHAIN_NAME',
    required: true,
    description: 'TOK链名称'
  },
  {
    name: 'UMI_APP_TOK_RPC_URL',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'TOK链RPC URL'
  },
  {
    name: 'UMI_APP_TOK_WSS_URL',
    required: true,
    validator: (value) => /^wss?:\/\/.+/.test(value),
    description: 'TOK链WebSocket URL'
  },
  {
    name: 'UMI_APP_TOK_EXPLORER_URL',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'TOK链浏览器URL'
  },
  {
    name: 'UMI_APP_TOK_SWAP_API',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'TOK交换API'
  },
  {
    name: 'UMI_APP_TOK_SCAN_API',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'TOK扫描API'
  },
  {
    name: 'UMI_APP_TOK_TOKEN_CONTRACT',
    required: true,
    validator: (value) => /^0x[a-fA-F0-9]{40}$/.test(value),
    description: 'TOK代币合约地址'
  },

  // Web3配置
  {
    name: 'UMI_APP_WALLET_CONNECT_PROJECT_ID',
    required: true,
    validator: (value) => value.length > 10,
    description: 'WalletConnect项目ID'
  },

  // 以太坊配置
  {
    name: 'UMI_APP_ETHEREUM_RPC_URL',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: '以太坊RPC URL'
  },
  {
    name: 'UMI_APP_ETHEREUM_WSS_URL',
    required: true,
    validator: (value) => /^wss?:\/\/.+/.test(value),
    description: '以太坊WebSocket URL'
  },
  {
    name: 'UMI_APP_SEPOLIA_RPC_URL',
    required: true,
    validator: (value) => /^https?:\/\/.+/.test(value),
    description: 'Sepolia RPC URL'
  },
  {
    name: 'UMI_APP_SEPOLIA_WSS_URL',
    required: true,
    validator: (value) => /^wss?:\/\/.+/.test(value),
    description: 'Sepolia WebSocket URL'
  },

  // 安全配置
  {
    name: 'UMI_APP_SECRET_KEY',
    required: true,
    validator: (value) => value.length >= 16 && value !== 'your-production-secret-key-here',
    description: '应用密钥'
  },
];

/**
 * 验证单个环境变量
 */
function validateEnvVar(envVar: RequiredEnvVar): EnvValidationError | null {
  const value = process.env[envVar.name];
  
  // 检查是否存在
  if (!value) {
    if (envVar.required) {
      return {
        variable: envVar.name,
        message: `必需的环境变量 ${envVar.name} 未设置 (${envVar.description})`,
        severity: 'error'
      };
    } else {
      return {
        variable: envVar.name,
        message: `可选的环境变量 ${envVar.name} 未设置，将使用默认值 (${envVar.description})`,
        severity: 'warning'
      };
    }
  }

  // 检查格式是否正确
  if (envVar.validator && !envVar.validator(value)) {
    return {
      variable: envVar.name,
      message: `环境变量 ${envVar.name} 的值 "${value}" 格式不正确 (${envVar.description})`,
      severity: 'error'
    };
  }

  return null;
}

/**
 * 验证所有环境变量
 */
export function validateEnvironment(): EnvValidationResult {
  const errors: EnvValidationError[] = [];
  const warnings: EnvValidationError[] = [];

  // 验证每个环境变量
  for (const envVar of REQUIRED_ENV_VARS) {
    const error = validateEnvVar(envVar);
    if (error) {
      if (error.severity === 'error') {
        errors.push(error);
      } else {
        warnings.push(error);
      }
    }
  }

  // 额外的环境一致性检查
  const envType = process.env.UMI_APP_ENV;
  const inDev = process.env.UMI_APP_IN_DEV;

  if (envType === 'production' && inDev === 'true') {
    errors.push({
      variable: 'UMI_APP_IN_DEV',
      message: '生产环境中 UMI_APP_IN_DEV 不应该设置为 true',
      severity: 'error'
    });
  }

  if (envType === 'development' && inDev === 'false') {
    warnings.push({
      variable: 'UMI_APP_IN_DEV',
      message: '开发环境中 UMI_APP_IN_DEV 通常应该设置为 true',
      severity: 'warning'
    });
  }

  // 检查生产环境的安全性
  if (envType === 'production') {
    const secretKey = process.env.UMI_APP_SECRET_KEY;
    if (secretKey === 'Zl7o*BCQEOc0_!_3Q9rV=!uK4j+9AM#7') {
      errors.push({
        variable: 'UMI_APP_SECRET_KEY',
        message: '生产环境不应该使用默认的测试密钥',
        severity: 'error'
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * 格式化验证结果为可读的错误消息
 */
export function formatValidationErrors(result: EnvValidationResult): string {
  const messages: string[] = [];

  if (result.errors.length > 0) {
    messages.push('🚨 环境变量配置错误:');
    result.errors.forEach((error, index) => {
      messages.push(`  ${index + 1}. ${error.message}`);
    });
  }

  if (result.warnings.length > 0) {
    if (messages.length > 0) messages.push('');
    messages.push('⚠️ 环境变量配置警告:');
    result.warnings.forEach((warning, index) => {
      messages.push(`  ${index + 1}. ${warning.message}`);
    });
  }

  if (result.errors.length > 0) {
    messages.push('');
    messages.push('请检查您的环境变量配置文件 (env.development 或 env.production)');
    messages.push('确保所有必需的环境变量都已正确设置');
  }

  return messages.join('\n');
}

/**
 * 在应用启动时运行环境变量验证
 */
export function validateEnvironmentOnStartup(): void {
  const result = validateEnvironment();

  if (result.warnings.length > 0) {
    console.warn('🟡 环境变量警告:\n', formatValidationErrors({ ...result, errors: [] }));
  }

  if (!result.isValid) {
    const errorMessage = formatValidationErrors(result);
    console.error('❌ 环境变量验证失败:\n', errorMessage);
    
    // 在浏览器环境中显示错误
    if (typeof window !== 'undefined') {
      // 创建一个全屏错误显示
      const errorDiv = document.createElement('div');
      errorDiv.innerHTML = `
        <div style="
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: #1a1a1a;
          color: #fff;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Courier New', monospace;
          padding: 20px;
          box-sizing: border-box;
        ">
          <div style="max-width: 800px; text-align: left;">
            <h1 style="color: #ff6b6b; margin-bottom: 20px;">
              🚨 环境变量配置错误
            </h1>
            <pre style="
              background: #2a2a2a;
              padding: 20px;
              border-radius: 8px;
              overflow-x: auto;
              white-space: pre-wrap;
              line-height: 1.5;
            ">${errorMessage.replace(/\n/g, '<br>')}</pre>
            <div style="margin-top: 20px; color: #ffd93d;">
              <p>应用无法启动，请修复以上错误后重新加载页面。</p>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(errorDiv);
    }

    // 抛出错误阻止应用继续启动
    throw new Error(`环境变量验证失败: ${result.errors.length} 个错误需要修复`);
  }

  console.log('✅ 环境变量验证通过');
}