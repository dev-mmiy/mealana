"use client";

import { useState, useEffect } from "react";

export type ProcessingMethod = 'auto' | 'local' | 'server' | 'hybrid';

interface ProcessingMethodSelectorProps {
  value: ProcessingMethod;
  onChange: (method: ProcessingMethod) => void;
  enabled: boolean;
}

export default function ProcessingMethodSelector({
  value,
  onChange,
  enabled,
}: ProcessingMethodSelectorProps) {
  if (!enabled) {
    return null;
  }

  return (
    <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
      <div className="flex items-center gap-4 flex-wrap">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          処理方法（開発モード）:
        </label>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onChange('auto')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              value === 'auto'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            🔄 自動
          </button>
          <button
            type="button"
            onClick={() => onChange('local')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              value === 'local'
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            🔒 ローカル
          </button>
          <button
            type="button"
            onClick={() => onChange('server')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              value === 'server'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-700 dark:hover:bg-gray-600'
            }`}
          >
            ☁️ サーバー
          </button>
          <button
            type="button"
            onClick={() => onChange('hybrid')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              value === 'hybrid'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            🔄 ハイブリッド
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
        現在の選択: <span className="font-medium">{value}</span>
      </p>
    </div>
  );
}

