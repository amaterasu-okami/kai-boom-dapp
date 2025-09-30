import React from 'react';
import type { EnvValidationResult } from '@/utils/envValidator';

interface EnvErrorPageProps {
  result: EnvValidationResult;
}

export const EnvErrorPage: React.FC<EnvErrorPageProps> = ({ result }) => {
  const reloadPage = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-gray-800 rounded-lg shadow-2xl border border-gray-700">
        {/* Header */}
        <div className="bg-red-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center gap-4">
            <div className="text-4xl">🚨</div>
            <div>
              <h1 className="text-2xl font-bold">环境变量配置错误</h1>
              <p className="text-red-100 mt-1">应用无法启动，请修复以下配置问题</p>
            </div>
          </div>
        </div>

        {/* Error Content */}
        <div className="p-6">
          {/* Errors */}
          {result.errors.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-red-400 mb-4 flex items-center gap-2">
                <span>❌</span>
                错误 ({result.errors.length} 个)
              </h2>
              <div className="bg-red-900/20 border border-red-600/50 rounded-lg p-4">
                <ul className="space-y-3">
                  {result.errors.map((error, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-red-400 font-mono text-sm font-semibold min-w-[2rem]">
                        {index + 1}.
                      </span>
                      <div>
                        <div className="text-white font-medium">{error.variable}</div>
                        <div className="text-red-200 text-sm mt-1">{error.message}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Warnings */}
          {result.warnings.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-yellow-400 mb-4 flex items-center gap-2">
                <span>⚠️</span>
                警告 ({result.warnings.length} 个)
              </h2>
              <div className="bg-yellow-900/20 border border-yellow-600/50 rounded-lg p-4">
                <ul className="space-y-3">
                  {result.warnings.map((warning, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-yellow-400 font-mono text-sm font-semibold min-w-[2rem]">
                        {index + 1}.
                      </span>
                      <div>
                        <div className="text-white font-medium">{warning.variable}</div>
                        <div className="text-yellow-200 text-sm mt-1">{warning.message}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-900/20 border border-blue-600/50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
              <span>📋</span>
              修复步骤
            </h3>
            <ol className="text-blue-200 space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="text-blue-400 font-semibold">1.</span>
                检查项目根目录下的环境变量配置文件：
              </li>
              <li className="ml-6">
                <code className="bg-blue-950/50 px-2 py-1 rounded text-blue-300">env.development</code> (开发环境)
              </li>
              <li className="ml-6">
                <code className="bg-blue-950/50 px-2 py-1 rounded text-blue-300">env.production</code> (生产环境)
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 font-semibold">2.</span>
                确保所有必需的环境变量都已正确设置
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 font-semibold">3.</span>
                检查环境变量的格式是否正确（URL、合约地址等）
              </li>
              <li className="flex gap-2">
                <span className="text-blue-400 font-semibold">4.</span>
                保存文件后重新启动应用
              </li>
            </ol>
          </div>

          {/* Environment Info */}
          <div className="bg-gray-900/50 border border-gray-600/50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-300 mb-3 flex items-center gap-2">
              <span>🔧</span>
              当前环境信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">环境类型:</span>
                <span className="text-white ml-2">
                  {process.env.UMI_APP_ENV || '未设置'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">开发模式:</span>
                <span className="text-white ml-2">
                  {process.env.UMI_APP_IN_DEV || '未设置'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Node环境:</span>
                <span className="text-white ml-2">
                  {process.env.NODE_ENV || '未设置'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">项目名称:</span>
                <span className="text-white ml-2">
                  {process.env.UMI_APP_PROJECT_NAME || '未设置'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={reloadPage}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <span>🔄</span>
              重新加载
            </button>
            <button
              onClick={() => window.open('https://docs.anthropic.com/claude-code', '_blank')}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <span>📖</span>
              查看文档
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-900 text-gray-400 p-4 rounded-b-lg text-center text-sm border-t border-gray-700">
          <p>如果问题持续存在，请检查您的环境变量配置文件或联系开发团队</p>
        </div>
      </div>
    </div>
  );
};

export default EnvErrorPage;