/**
 * デバイス性能評価ユーティリティ
 */
import * as tf from '@tensorflow/tfjs';

export interface DeviceBenchmark {
  gpuScore: number;
  processingTime: number;
  memoryUsage: number;
  recommendedMethod: 'local' | 'server' | 'hybrid';
}

/**
 * デバイス性能をベンチマーク
 */
export async function benchmarkDevice(): Promise<DeviceBenchmark> {
  const results: DeviceBenchmark = {
    gpuScore: 0,
    processingTime: 0,
    memoryUsage: 0,
    recommendedMethod: 'server',
  };

  try {
    // WebGPUを試行
    await tf.setBackend('webgpu');
    await tf.ready();
    results.gpuScore = 0.8;
  } catch {
    // WebGLにフォールバック
    await tf.setBackend('webgl');
    await tf.ready();
    results.gpuScore = 0.4;
  }

  // 簡単な計算で性能を測定
  const startTime = performance.now();
  const a = tf.randomNormal([1000, 1000]);
  const b = tf.randomNormal([1000, 1000]);
  const c = tf.matMul(a, b);
  await c.data();
  results.processingTime = performance.now() - startTime;

  // メモリ使用量
  const memoryInfo = (performance as any).memory;
  if (memoryInfo) {
    results.memoryUsage = memoryInfo.usedJSHeapSize / 1024 / 1024; // MB
  }

  // 推奨方法を決定
  if (results.gpuScore > 0.7 && results.processingTime < 100) {
    results.recommendedMethod = 'local';
  } else if (results.gpuScore > 0.3 && results.processingTime < 500) {
    results.recommendedMethod = 'hybrid';
  } else {
    results.recommendedMethod = 'server';
  }

  // クリーンアップ
  a.dispose();
  b.dispose();
  c.dispose();

  return results;
}

