# 👁️ Matrix Traffic Surveillance V2.0

> **"The Matrix is everywhere. It is all around us."**  
> A Cyberpunk-style Traffic Monitoring Dashboard powered by **TensorFlow.js**.

[English](README.en.md) | [中文](README.md)

![Project Banner](screenshots/hero.png)

<div align="center">

[![Status](https://img.shields.io/badge/Status-Operational-00ff41?style=for-the-badge)](https://github.com/craig7351/ipcam-ai-speed)
[![AI Engine](https://img.shields.io/badge/AI_Engine-TensorFlow.js-orange?style=for-the-badge)](https://www.tensorflow.org/js)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

## 📖 Table of Contents

- [🌉 Introduction](#-introduction)
- [📹 Demo Video](#-demo-video)
- [✨ Features](#-features)
- [📸 Screenshots](#-screenshots)
- [🛠️ Tech Stack](#-tech-stack)
- [🚀 Quick Start](#-quick-start)
- [🎮 User Manual](#-user-manual)
- [⚠️ Troubleshooting](#-troubleshooting)
- [📜 License](#-license)

---

## 🌉 Introduction

This project transforms the public CCTV feed of **Minquan Bridge, Taipei City** into a high-tech surveillance center. Unlike traditional video players, this system integrates a client-side AI engine that scans, identifies, and analyzes vehicles and pedestrians in real-time, generating professional traffic analysis reports directly in your browser.

---

## 📹 Demo Video

<div align="center">

[![Matrix Traffic Surveillance V2.0 Demo](https://img.youtube.com/vi/awURxOSHVQU/maxresdefault.jpg)](https://www.youtube.com/watch?v=awURxOSHVQU)

**Click the image above to watch the full feature demonstration**

</div>

---

## ✨ Features

*   **🕶️ The Matrix Visual Style**:
    *   Immersive cyberpunk interface with Matrix Green terminal fonts.
    *   Dynamic Digital Rain background effects.
    *   CRT scan lines and glitch effects.
*   **🧠 True Edge AI (Client-side Inference)**:
    *   Powered by **TensorFlow.js** and **COCO-SSD** model.
    *   **100% Privacy**: Video feeds are processed locally; no data is sent to the cloud.
    *   Real-time Object Detection: Identifies `Car`, `Bus`, `Truck`, `Person`, and `Motorcycle`.
    *   **Smart Tracking**: Smooth object tracking algorithm with CSS interpolation for non-jittery bounding boxes.
*   **⚡ Extreme Performance Control**:
    *   **Dual Backend**: Switch between **CPU (WASM)** for stability and **GPU (WebGL)** for speed.
    *   **Live Tuning**: Adjust FPS and Confidence Threshold on the fly.
    *   **Stats Monitor**: Real-time display of FPS and Dropped Frames.
*   **🌍 Internationalization (i18n)**:
    *   Full support for **English**, **Traditional Chinese (繁體中文)**, and **Japanese (日本語)**.
*   **📊 Smart Analytics**:
    *   **Auto-Scan**: Automated 3-minute scanning session.
    *   **Report Generation**: Traffic flow density, vehicle distribution, and congestion index charts.

---

## 📸 Screenshots

### 1. System Standby & Settings
*Matrix-style dashboard waiting for command. Real-time language switching and performance tuning available.*

![Standby Screen](screenshots/standby.png)

### 2. AI Scanning Mode
*Real-time object detection with smooth green bounding boxes overlay.*

![Scanning Mode](screenshots/scanning.png)

### 3. Traffic Analysis Report
*Comprehensive report with charts and AI-generated recommendations.*

![Analysis Report](screenshots/report.png)

### 4. Multi-language Support (ZH/JP)
*Fully localized interface for international users.*

![i18n Demo](screenshots/i18n.png)

---

## 🛠️ Tech Stack

| Category | Technology | Description |
|----------|------------|-------------|
| **Frontend** | React 19 + Vite | Fast, modern UI development |
| **Styling** | Tailwind CSS v4 | Custom configured for Matrix theme |
| **AI Core** | TensorFlow.js | Browser-based machine learning |
| **Model** | COCO-SSD | Object detection (lite_mobilenet_v2) |
| **Video** | hls.js | HLS stream playback |
| **Charts** | Recharts | Data visualization |
| **Icons** | Lucide React | Vector icons |

---

## 🧠 System Architecture

This project utilizes a **Client-side Inference** architecture, ensuring maximum privacy and zero latency.

```mermaid
graph LR
    A[CCTV Stream .m3u8] -->|Vite Proxy| B(Browser / hls.js)
    B --> C{AI Engine}
    C -->|WASM/WebGL| D[COCO-SSD Model]
    D --> E[Object Tracking]
    E --> F[Dashboard / Charts]
```

---

## 🚀 Quick Start

### Prerequisites
*   Node.js (v18+)
*   npm

### Installation (One-click for Windows)

1.  **Clone the repository**
    ```bash
    git clone https://github.com/craig7351/ipcam-ai-speed.git
    cd ipcam-ai-speed
    ```

2.  **Start the System**
    Simply double-click `start.bat` in the root directory. It will automatically install dependencies and start the server.

3.  **Access the Dashboard**
    Navigate to `http://localhost:5173` in your browser.

---

## 🎮 User Manual

1.  **System Init**: The neural network loads automatically. A loading bar will indicate progress.
2.  **Configuration**: Click the **Gear Icon** (bottom-left) to adjust performance settings (GPU/CPU) before scanning.
3.  **Start Scan**: Click **[INITIATE AI SCAN]** to begin the 3-minute analysis session.
4.  **View Report**: Once the scan is complete (or skipped via Dev Override), a detailed report will be presented.

---

## ⚠️ Troubleshooting

### CORS Errors / Black Screen
*   This project uses a **Vite Proxy** to bypass CORS restrictions from the government video feed.
*   **Requirement**: You MUST access the site via `http://localhost:5173`. Using `127.0.0.1` or deploying to a static host (like GitHub Pages) without a backend proxy will cause the video to fail.

### GPU Glitches
*   If the screen turns black or freezes when switching to **GPU** mode, it indicates an incompatibility with your graphics driver and WebGL. Please refresh the page to revert to **CPU** mode.

---

## 📜 License

MIT License

> *"I know kung fu." - Neo*

