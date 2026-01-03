# 👁️ 智慧交通監控系統 V2.0 (Matrix Traffic Surveillance)

> **"The Matrix is everywhere. It is all around us."**  
> 一個結合 **駭客任務 (The Matrix)** 視覺風格與 **TensorFlow.js** 真實前端 AI 邊緣運算的交通監控儀表板。

[English](README.en.md) | [中文](README.md)

![專案橫幅](screenshots/hero.png)

<div align="center">

[![Status](https://img.shields.io/badge/Status-Operational-00ff41?style=for-the-badge)](https://github.com/craig7351/ipcam-ai-speed)
[![AI Engine](https://img.shields.io/badge/AI_Engine-TensorFlow.js-orange?style=for-the-badge)](https://www.tensorflow.org/js)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

</div>

## 📖 目錄

- [🌉 專案簡介](#-專案簡介)
- [📹 功能展示](#-功能展示)
- [✨ 核心特色](#-核心特色)
- [📸 系統截圖](#-系統截圖)
- [🛠️ 技術架構](#-技術架構)
- [🚀 快速開始](#-快速開始)
- [⚠️ 故障排除](#-故障排除)
- [📜 授權](#-授權)

---

## 🌉 專案簡介

本專案將 **台北市交通即時影像 (CCTV)** 轉化為一個高科技監控中心。系統搭載了前端 AI 引擎，能即時掃描並辨識畫面中的車輛與行人，並在您的瀏覽器中直接生成專業的交通分析報告。

目前支援路口：
*   **046 民權大橋**
*   **BOT047 忠孝基隆路口**

不同於傳統的播放器，本系統完全在**客戶端 (Client-side)** 運行 AI 推論，確保影像數據無需上傳至雲端，保障隱私同時展現 Edge AI 的強大效能。

---

## 📹 功能展示

<div align="center">

[![Matrix Traffic Surveillance V2.0 Demo](screenshots/hero.png)](https://www.youtube.com/watch?v=4EDn0fIY5AY)

**點擊上方圖片觀看完整功能展示影片**

</div>

---

## ✨ 核心特色

*   **🕶️ 駭客任務視覺風格**：
    *   全黑背景搭配螢光綠 (Matrix Green) 終端機字體。
    *   動態數位雨 (Digital Rain) 背景特效。
    *   CRT 螢幕掃描線與故障 (Glitch) 效果。
*   **🧠 真實 AI 電腦視覺 (Edge AI)**：
    *   整合 **TensorFlow.js** 與 **COCO-SSD** 模型。
    *   **100% 隱私安全**：影像串流完全在本地處理，無數據上傳至雲端。
    *   即時物件偵測：自動辨識 `汽車`、`公車`、`卡車`、`行人` 與 `機車`。
    *   **智慧追蹤**：實作平滑物件追蹤演算法與 CSS 補間動畫，消除偵測框抖動。
*   **⚡ 極致效能控制**：
    *   **雙引擎切換**：支援 **CPU (穩定模式)** 與 **GPU (WebGL 加速模式)** 切換。
    *   **真實效能監控**：即時顯示 FPS 與掉幀 (Dropped Frames) 數據。
*   **🌍 完整多國語言**：
    *   內建 **英文 (English)**、**繁體中文** 與 **日文 (日本語)** 介面切換。
*   **📊 智慧交通分析**：
    *   **自動掃描**：3 分鐘自動倒數掃描流程。
    *   **報告生成**：自動產出車流密度、車種分佈與擁塞指數圖表。

---

## 📸 系統截圖

### 1. 監控儀表板 (待機模式)
*即時影像串流、Matrix 雨特效與控制面板。*

![待機畫面](screenshots/hero.png)

### 2. AI 掃描與偵測
*即時辨識車輛與行人，並標記追蹤框。*

![掃描模式](screenshots/scanning.png)

### 3. 分析報告
*掃描完成後自動生成詳細交通數據報告。*

![分析報告](screenshots/report.png)

---

## 🛠️ 技術架構

| 類別 | 技術 | 說明 |
|----------|------------|-------------|
| **前端框架** | React 19 + Vite | 使用最新的 React 核心與打包工具 |
| **樣式設計** | Tailwind CSS v4 | 下一代原子化 CSS 引擎 |
| **AI 核心** | TensorFlow.js | Google 開發的 Web 機器學習框架 |
| **模型** | COCO-SSD | MobileNet V2 輕量化物件偵測模型 |
| **串流技術** | hls.js | 處理 HLS (.m3u8) 串流影像 |
| **圖表** | Recharts | 數據視覺化 |

### 🧠 系統架構圖 (System Architecture)

```mermaid
graph LR
    A[CCTV Stream .m3u8] -->|Vite Proxy| B(Browser / hls.js)
    B --> C{AI Engine}
    C -->|WASM/WebGL| D[COCO-SSD Model]
    D --> E[Object Tracking]
    E --> F[Dashboard / Charts]
```

---

## 🚀 快速開始

### 前置需求
*   Node.js (v18+)
*   npm

### 安裝步驟 (Windows 一鍵啟動)

1.  **複製專案**
    ```bash
    git clone https://github.com/craig7351/ipcam-ai-speed.git
    cd ipcam-ai-speed
    ```

2.  **啟動系統**
    直接雙擊執行目錄下的 `start.bat`，系統將自動安裝套件並啟動服務。

3.  **進入儀表板**
    開啟瀏覽器並前往 `http://localhost:5173`。

---

## ⚠️ 故障排除

### CORS 錯誤 / 黑畫面
*   本專案使用 **Vite Proxy** 來繞過政府影像來源的 CORS 限制。
*   **必要條件**：您必須透過 `http://localhost:5173` 訪問網站。使用 `127.0.0.1`或直接開啟 HTML 檔案將無法播放影片。

### GPU 異常
*   若切換至 **GPU** 模式時畫面變黑或凍結，表示您的顯示卡驅動程式與 WebGL 不相容。請重新整理頁面以恢復預設的 **CPU** 模式。

### 初始載入緩慢
*   首次載入 COCO-SSD 模型約需下載 2-5MB 數據，請耐心等待神經網路初始化完成。

---

## 📜 授權

MIT License

> *"I know kung fu." - Neo*
