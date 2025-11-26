# 🧠 技術架構說明：純前端 AI 影像分析 (Client-side Inference)

本專案採用 **Edge AI (邊緣運算)** 架構，核心亮點在於完全摒棄後端 AI 伺服器，直接利用使用者的瀏覽器算力進行即時交通影像分析。

## 🛠️ 核心技術棧

### 1. TensorFlow.js (運算核心)
**TensorFlow.js** 是 Google 開發的 Web 機器學習框架，是本系統的「大腦」。
*   **硬體加速**：支援動態切換運算後端：
    *   **CPU (WASM)**：使用 WebAssembly，相容性最高，適合無獨顯設備。
    *   **GPU (WebGL)**：利用 WebGL Shader 進行並行矩陣運算，速度快 5-10 倍，適合即時性要求高的場景。
*   **優勢**：
    *   **零延遲 (Real-time)**：無需上傳影像至雲端，分析結果即時產生。
    *   **隱私安全 (Privacy)**：原始監控影像流完全保留在客戶端。

### 2. COCO-SSD (電腦視覺模型)
我們採用 **Single Shot MultiBox Detector (SSD)** 架構的模型，並使用 **COCO (Common Objects in Context)** 數據集進行預訓練。
*   **輕量化版本**：使用 `lite_mobilenet_v2` 作為骨幹網路 (Backbone)。
*   **辨識能力**：可辨識 80 種物件，本專案重點過濾並追蹤：`car`, `bus`, `truck`, `person`, `motorcycle`。

### 3. 智慧物件追蹤 (Smart Object Tracking)
為了讓偵測框 (Bounding Box) 在畫面中平滑移動，我們實作了簡易的追蹤演算法：
1.  **歐式距離比對 (Euclidean Distance)**：計算當前幀與上一幀所有物件的中心點距離。
2.  **ID 繼承**：若距離小於閾值 (15% 畫面寬度)，視為同一物件，繼承其 `trackerId`。
3.  **CSS 動畫補間**：利用 React Key 與 CSS `transition`，根據偵測頻率 (FPS) 動態調整動畫時長，實現補間動畫 (Interpolation)。

### 4. 即時效能監控 (Performance Monitoring)
*   **Stream FPS**: 使用 `requestAnimationFrame` 監測 `<video>` 元素的 `currentTime` 變化，計算真實的影像渲染幀率。
*   **Dropped Frames**: 透過 `video.getVideoPlaybackQuality()` API 獲取網路或解碼導致的掉幀數。

---

## 🔄 資料流向 (Data Pipeline)

1.  **Input (輸入)**
    *   Source: 台北市交通控制中心 (`.m3u8`)
    *   Proxy: Vite Dev Server (解決 CORS 問題)
2.  **Process (處理)**
    *   Browser: `hls.js` 解碼串流 -> `<video>`
    *   AI Engine: TensorFlow.js 讀取影像幀 -> COCO-SSD 推論
    *   Tracker: ID 匹配與坐標平滑化
3.  **Output (輸出)**
    *   Visual: React 繪製 Bounding Boxes (綠框)
    *   Data: 計算車流量密度、分類統計
    *   Dashboard: 生成即時圖表報告 (Recharts)

## ⚠️ 技術限制與挑戰
*   **CORS 限制**：瀏覽器安全機制 (Tainted Canvas) 禁止腳本讀取未經授權的跨域影像像素。本專案透過 Proxy Server 修改標頭來解決此問題。
*   **效能瓶頸**：依賴使用者硬體效能。若無獨立顯卡，CPU 負載可能較高，建議開啟 GPU 加速模式。
