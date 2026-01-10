"use client";

interface ProcessingMethodBadgeProps {
  method: 'local' | 'server' | 'hybrid';
  reason?: string;
  processingTime?: number;
}

export default function ProcessingMethodBadge({
  method,
  reason,
  processingTime,
}: ProcessingMethodBadgeProps) {
  const getBadgeConfig = () => {
    switch (method) {
      case 'local':
        return {
          label: '🔒 ローカル処理',
          color: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200',
          description: 'デバイスのGPUで処理（プライバシー保護）',
        };
      case 'server':
        return {
          label: '☁️ サーバー処理',
          color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200',
          description: 'サーバーで処理（高精度）',
        };
      case 'hybrid':
        return {
          label: '🔄 ハイブリッド処理',
          color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-200',
          description: 'ローカルとサーバーを併用',
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
      {processingTime && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {processingTime.toFixed(0)}ms
        </span>
      )}
      {reason && (
        <span className="text-xs text-gray-600 dark:text-gray-400" title={reason}>
          {reason}
        </span>
      )}
    </div>
  );
}

