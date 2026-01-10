/**
 * 画像分析ユーティリティ
 * 画像の特徴から食材を推定
 */
let tf: any = null;
if (typeof window !== 'undefined') {
  // クライアントサイドでのみインポート
  tf = require('@tensorflow/tfjs');
}

export interface ImageFeatures {
  dominantColors: Array<{ r: number; g: number; b: number; ratio: number }>;
  brightness: number;
  contrast: number;
  texture: 'smooth' | 'rough' | 'mixed';
  regions: Array<{ x: number; y: number; width: number; height: number; color: string }>;
}

export interface FoodPrediction {
  name: string;
  confidence: number;
  reason: string;
}

/**
 * 画像から特徴を抽出
 */
export async function extractImageFeatures(
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<ImageFeatures> {
  if (!tf) {
    throw new Error('TensorFlow.js is not available');
  }

  // 画像をテンソルに変換
  const image = tf.browser.fromPixels(imageElement);
  const resized = tf.image.resizeBilinear(image, [224, 224]);
  const pixels = await resized.data();
  
  // 色分析
  const colorMap = new Map<string, number>();
  const rValues: number[] = [];
  const gValues: number[] = [];
  const bValues: number[] = [];

  for (let i = 0; i < pixels.length; i += 3) {
    const r = Math.round(pixels[i]);
    const g = Math.round(pixels[i + 1]);
    const b = Math.round(pixels[i + 2]);
    
    // 色を量子化（16色に減色）
    const qr = Math.floor(r / 16) * 16;
    const qg = Math.floor(g / 16) * 16;
    const qb = Math.floor(b / 16) * 16;
    const colorKey = `${qr},${qg},${qb}`;
    
    colorMap.set(colorKey, (colorMap.get(colorKey) || 0) + 1);
    rValues.push(r);
    gValues.push(g);
    bValues.push(b);
  }

  // 主要色を取得
  const sortedColors = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([color, count]) => {
      const [r, g, b] = color.split(',').map(Number);
      return {
        r,
        g,
        b,
        ratio: count / (pixels.length / 3),
      };
    });

  // 明度計算
  const brightness = rValues.reduce((sum, r, i) => sum + (r + gValues[i] + bValues[i]) / 3, 0) / rValues.length / 255;

  // コントラスト計算（標準偏差）
  const mean = brightness;
  const variance = rValues.reduce((sum, r, i) => {
    const val = (r + gValues[i] + bValues[i]) / 3 / 255;
    return sum + Math.pow(val - mean, 2);
  }, 0) / rValues.length;
  const contrast = Math.sqrt(variance);

  // テクスチャ分析（簡易版：色の分散から推定）
  const texture = contrast > 0.15 ? 'rough' : contrast < 0.05 ? 'smooth' : 'mixed';

  // 領域分析（簡易版：主要色の分布）
  const regions = sortedColors.slice(0, 3).map((color, i) => ({
    x: i * 50,
    y: 0,
    width: 50,
    height: 50,
    color: `rgb(${color.r},${color.g},${color.b})`,
  }));

  // メモリクリーンアップ
  image.dispose();
  resized.dispose();

  return {
    dominantColors: sortedColors,
    brightness,
    contrast,
    texture,
    regions,
  };
}

/**
 * 画像特徴から食材を推定
 */
export function predictFoodFromFeatures(features: ImageFeatures): FoodPrediction[] {
  const predictions: FoodPrediction[] = [];

  // 色ベースの推定
  const dominantColor = features.dominantColors[0];
  const hue = rgbToHue(dominantColor.r, dominantColor.g, dominantColor.b);

  // 白/米色系（ご飯、パン、うどんなど）
  if (features.brightness > 0.7 && dominantColor.r > 200 && dominantColor.g > 200 && dominantColor.b > 180) {
    predictions.push({
      name: 'ご飯',
      confidence: 0.7,
      reason: '明るい白/米色が主要色',
    });
    predictions.push({
      name: 'パン',
      confidence: 0.5,
      reason: '明るい色調',
    });
  }

  // 茶色系（肉類、焼き物）
  if (hue > 10 && hue < 40 && features.brightness < 0.6) {
    predictions.push({
      name: '焼き魚',
      confidence: 0.6,
      reason: '茶色系の色調',
    });
    predictions.push({
      name: '肉',
      confidence: 0.5,
      reason: '茶色系の色調',
    });
  }

  // 緑系（野菜）
  if (hue > 60 && hue < 150 && dominantColor.g > dominantColor.r) {
    predictions.push({
      name: '野菜',
      confidence: 0.6,
      reason: '緑色が主要色',
    });
    predictions.push({
      name: 'サラダ',
      confidence: 0.5,
      reason: '緑色が主要色',
    });
  }

  // 赤/オレンジ系（トマト、肉など）
  if ((hue < 20 || hue > 340) && dominantColor.r > 150) {
    predictions.push({
      name: 'トマト',
      confidence: 0.6,
      reason: '赤色が主要色',
    });
    predictions.push({
      name: '肉',
      confidence: 0.5,
      reason: '赤色が主要色',
    });
  }

  // 黄色系（卵、チーズなど）
  if (hue > 40 && hue < 70 && features.brightness > 0.5) {
    predictions.push({
      name: '卵',
      confidence: 0.6,
      reason: '黄色系の色調',
    });
  }

  // 液体っぽい（スープ、味噌汁など）
  if (features.texture === 'smooth' && features.brightness < 0.5 && features.contrast < 0.1) {
    predictions.push({
      name: '味噌汁',
      confidence: 0.6,
      reason: '滑らかなテクスチャと暗い色調',
    });
    predictions.push({
      name: 'スープ',
      confidence: 0.5,
      reason: '滑らかなテクスチャ',
    });
  }

  // 複数の色が混在（定食など）
  if (features.dominantColors.length >= 3 && features.contrast > 0.2) {
    predictions.push({
      name: '定食',
      confidence: 0.5,
      reason: '複数の色が混在',
    });
  }

  // 信頼度でソート
  return predictions
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5); // 上位5つを返す
}

/**
 * RGBから色相（Hue）を計算
 */
function rgbToHue(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue = 0;
  if (max === r) {
    hue = ((g - b) / delta) % 6;
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }

  hue *= 60;
  if (hue < 0) hue += 360;

  return hue;
}

