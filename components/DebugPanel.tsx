"use client";

import { useState } from "react";
import { DebugInfo } from "@/app/page";

interface DebugPanelProps {
  debugInfo: DebugInfo | null | undefined;
}

export default function DebugPanel({ debugInfo }: DebugPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"request" | "response" | "error">("request");

  if (!debugInfo) {
    return null;
  }

  return (
    <div className="mt-6 border-t border-gray-300 dark:border-gray-600 pt-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
      >
        <span className="font-semibold text-gray-800 dark:text-white">
          🔍 デバッグ情報
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {isExpanded ? "▼" : "▶"}
        </span>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* ステータス表示 */}
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              debugInfo.parse_success
                ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200"
                : "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200"
            }`}>
              {debugInfo.parse_success ? "✓ パース成功" : "✗ パース失敗"}
            </div>
            {debugInfo.error_message && (
              <div className="text-sm text-red-600 dark:text-red-400">
                エラーあり
              </div>
            )}
          </div>

          {/* タブ */}
          <div className="flex gap-2 border-b border-gray-300 dark:border-gray-600">
            <button
              onClick={() => setActiveTab("request")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "request"
                  ? "border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              リクエスト（プロンプト）
            </button>
            <button
              onClick={() => setActiveTab("response")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "response"
                  ? "border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              レスポンス
            </button>
            {debugInfo.error_message && (
              <button
                onClick={() => setActiveTab("error")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "error"
                    ? "border-b-2 border-red-500 text-red-600 dark:text-red-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                エラー
              </button>
            )}
          </div>

          {/* コンテンツ */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 max-h-96 overflow-auto">
            {activeTab === "request" && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Gemini APIへのプロンプト
                </h4>
                <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words font-mono">
                  {debugInfo.request_prompt || "プロンプト情報がありません"}
                </pre>
              </div>
            )}

            {activeTab === "response" && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Gemini APIからのレスポンス
                </h4>
                {debugInfo.response_preview && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      プレビュー（最初の500文字）:
                    </span>
                    <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words font-mono mt-1">
                      {debugInfo.response_preview}
                    </pre>
                  </div>
                )}
                {debugInfo.response_content && (
                  <details className="mt-4">
                    <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300">
                      完全なレスポンスを表示
                    </summary>
                    <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words font-mono mt-2">
                      {debugInfo.response_content}
                    </pre>
                  </details>
                )}
                {!debugInfo.response_content && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    レスポンス情報がありません
                  </p>
                )}
              </div>
            )}

            {activeTab === "error" && debugInfo.error_message && (
              <div>
                <h4 className="text-sm font-semibold text-red-700 dark:text-red-300 mb-2">
                  エラーメッセージ
                </h4>
                <pre className="text-xs text-red-800 dark:text-red-200 whitespace-pre-wrap break-words font-mono">
                  {debugInfo.error_message}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

