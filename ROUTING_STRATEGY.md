# ローカルGPU vs サーバー処理の使い分け戦略

## 判断基準マトリックス

| 条件 | ローカル処理 | サーバー処理 | 優先度 |
|------|------------|------------|--------|
| **デバイス性能** | | | |
| 高性能GPU搭載 | ✅ 推奨 | ⚠️ 不要 | 高 |
| 中性能GPU | ✅ 可能 | ✅ フォールバック | 中 |
| 低性能/GPUなし | ❌ 非推奨 | ✅ 必須 | 高 |
| **ネットワーク** | | | |
| オフライン | ✅ 必須 | ❌ 不可 | 最高 |
| 低速回線 | ✅ 推奨 | ⚠️ 遅延 | 高 |
| 高速回線 | ✅ 可能 | ✅ 可能 | 低 |
| **プライバシー** | | | |
| 高プライバシー要件 | ✅ 必須 | ❌ 避ける | 最高 |
| 通常 | ✅ 推奨 | ✅ 可能 | 中 |
| **処理精度** | | | |
| ローカル信頼度 > 0.8 | ✅ 使用 | ❌ 不要 | 高 |
| ローカル信頼度 0.5-0.8 | ⚠️ 使用可 | ✅ 補完 | 中 |
| ローカル信頼度 < 0.5 | ❌ 不十分 | ✅ 必須 | 高 |
| **コスト** | | | |
| 無料/低コスト重視 | ✅ 推奨 | ⚠️ 有料 | 高 |
| 精度重視 | ⚠️ 補助 | ✅ 推奨 | 中 |

## 推奨戦略: インテリジェントルーティング

### 戦略1: デバイス性能ベース（推奨）

```typescript
// デバイス性能を評価して自動選択
const deviceCapability = await assessDeviceCapability();

if (deviceCapability.gpuScore > 0.7) {
  // 高性能デバイス: ローカル優先
  return await processLocally(image);
} else if (deviceCapability.gpuScore > 0.3) {
  // 中性能デバイス: ハイブリッド
  return await processHybrid(image);
} else {
  // 低性能デバイス: サーバー優先
  return await processOnServer(image);
}
```

### 戦略2: 信頼度ベース（精度重視）

```typescript
// まずローカルで処理
const localResult = await processLocally(image);

if (localResult.confidence > 0.8) {
  // 高信頼度: ローカル結果を使用
  return localResult;
} else if (localResult.confidence > 0.5) {
  // 中信頼度: サーバーで補完
  const serverResult = await processOnServer(image);
  return mergeResults(localResult, serverResult);
} else {
  // 低信頼度: サーバー結果を優先
  return await processOnServer(image);
}
```

### 戦略3: ネットワーク状況ベース

```typescript
if (!navigator.onLine) {
  // オフライン: ローカルのみ
  return await processLocally(image);
}

const connection = (navigator as any).connection;
if (connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') {
  // 低速回線: ローカル優先
  return await processLocally(image);
}

// 高速回線: ハイブリッド
return await processHybrid(image);
```

### 戦略4: ユーザー設定ベース

```typescript
// ユーザーが明示的に選択
const userPreference = getUserPreference();

switch (userPreference) {
  case 'local-only':
    return await processLocally(image);
  case 'server-only':
    return await processOnServer(image);
  case 'privacy-first':
    // プライバシー優先: ローカル優先
    return await processLocally(image).catch(() => 
      processOnServer(image) // フォールバック
    );
  case 'accuracy-first':
    // 精度優先: サーバー優先
    return await processOnServer(image).catch(() => 
      processLocally(image) // フォールバック
    );
  default:
    // 自動: インテリジェントルーティング
    return await intelligentRouting(image);
}
```

## 統合戦略: マルチファクター判定

複数の要因を総合的に評価して最適な処理方法を選択します。

```typescript
interface RoutingDecision {
  method: 'local' | 'server' | 'hybrid';
  reason: string;
  confidence: number;
}

async function intelligentRouting(
  image: File,
  userPreferences?: UserPreferences
): Promise<RoutingDecision> {
  const factors = {
    deviceCapability: await assessDeviceCapability(),
    networkStatus: assessNetworkStatus(),
    privacyLevel: userPreferences?.privacyLevel || 'normal',
    costSensitivity: userPreferences?.costSensitivity || 'medium',
  };

  let score = {
    local: 0,
    server: 0,
    hybrid: 0,
  };

  // デバイス性能スコア
  if (factors.deviceCapability.gpuScore > 0.7) {
    score.local += 3;
    score.hybrid += 2;
  } else if (factors.deviceCapability.gpuScore > 0.3) {
    score.hybrid += 3;
    score.local += 1;
    score.server += 1;
  } else {
    score.server += 3;
    score.hybrid += 1;
  }

  // ネットワーク状況スコア
  if (!factors.networkStatus.online) {
    score.local += 5; // オフライン時はローカルのみ
  } else if (factors.networkStatus.speed === 'slow') {
    score.local += 2;
    score.hybrid += 1;
  } else {
    score.server += 1;
    score.hybrid += 2;
  }

  // プライバシーレベルスコア
  if (factors.privacyLevel === 'high') {
    score.local += 3;
    score.hybrid += 1;
  } else if (factors.privacyLevel === 'low') {
    score.server += 2;
  }

  // コスト感度スコア
  if (factors.costSensitivity === 'high') {
    score.local += 2;
    score.hybrid += 1;
  }

  // 最終決定
  const maxScore = Math.max(score.local, score.server, score.hybrid);
  
  if (maxScore === score.local) {
    return {
      method: 'local',
      reason: 'デバイス性能とネットワーク状況からローカル処理が最適',
      confidence: score.local / 10,
    };
  } else if (maxScore === score.hybrid) {
    return {
      method: 'hybrid',
      reason: 'バランスの取れた処理方法',
      confidence: score.hybrid / 10,
    };
  } else {
    return {
      method: 'server',
      reason: 'サーバー処理が最適',
      confidence: score.server / 10,
    };
  }
}
```

## 実装例: 統合ルーター

```typescript
class ProcessingRouter {
  private deviceCapability: DeviceCapability | null = null;
  private networkMonitor: NetworkMonitor;
  private localClassifier: LocalFoodClassifier;
  private serverClassifier: ServerFoodClassifier;

  async route(image: File, options?: RoutingOptions): Promise<ProcessingResult> {
    // 1. デバイス性能を評価
    if (!this.deviceCapability) {
      this.deviceCapability = await this.assessDeviceCapability();
    }

    // 2. ネットワーク状況を確認
    const networkStatus = this.networkMonitor.getStatus();

    // 3. ユーザー設定を取得
    const userPrefs = options?.userPreferences || this.getDefaultPreferences();

    // 4. ルーティング決定
    const decision = await this.makeDecision(
      this.deviceCapability,
      networkStatus,
      userPrefs
    );

    // 5. 処理実行
    switch (decision.method) {
      case 'local':
        return this.executeLocal(image, decision);
      
      case 'server':
        return this.executeServer(image, decision);
      
      case 'hybrid':
        return this.executeHybrid(image, decision);
    }
  }

  private async executeHybrid(
    image: File,
    decision: RoutingDecision
  ): Promise<ProcessingResult> {
    // 並列処理: ローカルとサーバーを同時に実行
    const [localResult, serverResult] = await Promise.allSettled([
      this.localClassifier.classify(image),
      this.serverClassifier.classify(image),
    ]);

    // 結果を統合
    if (localResult.status === 'fulfilled' && serverResult.status === 'fulfilled') {
      return this.mergeResults(
        localResult.value,
        serverResult.value,
        decision
      );
    } else if (localResult.status === 'fulfilled') {
      return this.formatLocalResult(localResult.value);
    } else if (serverResult.status === 'fulfilled') {
      return this.formatServerResult(serverResult.value);
    } else {
      throw new Error('Both local and server processing failed');
    }
  }
}
```

## 具体的な判断フローチャート

```
開始
  ↓
オフライン？
  ├─ Yes → ローカル処理（必須）
  └─ No ↓
  
高性能GPU？
  ├─ Yes → ローカル処理を試行
  │         ↓
  │      信頼度 > 0.8？
  │         ├─ Yes → ローカル結果を使用
  │         └─ No → サーバーで補完（ハイブリッド）
  │
  └─ No ↓
  
中性能GPU？
  ├─ Yes → ハイブリッド処理
  │         （ローカル + サーバー並列）
  │
  └─ No → サーバー処理
```

## パフォーマンス最適化

### 1. 並列処理（ハイブリッド時）

```typescript
// ローカルとサーバーを同時に実行
const [local, server] = await Promise.all([
  processLocally(image),
  processOnServer(image),
]);

// 先に完了した方を使用、または統合
```

### 2. キャッシング

```typescript
// 類似画像の結果をキャッシュ
const cacheKey = await generateImageHash(image);
const cached = await cache.get(cacheKey);
if (cached) {
  return cached;
}
```

### 3. プログレッシブ処理

```typescript
// まずローカルで高速処理
const quickResult = await processLocally(image, { fast: true });

// バックグラウンドで高精度処理
processOnServer(image).then(serverResult => {
  if (serverResult.confidence > quickResult.confidence) {
    updateUI(serverResult);
  }
});
```

## ユーザー体験の最適化

### 処理方法の可視化

```typescript
// UIで処理方法を表示
function ProcessingIndicator({ method, reason }) {
  return (
    <div className="processing-info">
      <Badge variant={method === 'local' ? 'success' : 'info'}>
        {method === 'local' ? '🔒 ローカル処理' : 
         method === 'server' ? '☁️ サーバー処理' : 
         '🔄 ハイブリッド処理'}
      </Badge>
      <Tooltip>{reason}</Tooltip>
    </div>
  );
}
```

### 設定画面

```typescript
// ユーザーが処理方法を選択可能
function ProcessingSettings() {
  return (
    <Select label="処理方法">
      <Option value="auto">自動（推奨）</Option>
      <Option value="local">ローカルのみ（プライバシー重視）</Option>
      <Option value="server">サーバーのみ（精度重視）</Option>
      <Option value="hybrid">ハイブリッド（バランス）</Option>
    </Select>
  );
}
```

## 推奨実装

### デフォルト戦略

1. **オフライン時**: ローカルのみ
2. **高性能デバイス**: ローカル優先、信頼度低い場合はサーバー補完
3. **中性能デバイス**: ハイブリッド（並列処理）
4. **低性能デバイス**: サーバー優先
5. **ユーザー設定**: 明示的な選択を尊重

### 実装の優先順位

1. **Phase 1**: 基本的なルーティング（デバイス性能 + ネットワーク）
2. **Phase 2**: 信頼度ベースの補完
3. **Phase 3**: ユーザー設定対応
4. **Phase 4**: 高度な最適化（キャッシング、並列処理）

