import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs'; // Import full TF
import { Settings } from 'lucide-react';
import { TRANSLATIONS } from '../translations';
import type { Language } from '../translations';

interface VideoPlayerProps {
  url: string;
  isScanning: boolean;
  onDetection?: (stats: { type: string; confidence: number }[]) => void;
  onModelLoaded?: () => void;
  lang: Language;
}

// Real Detection Box
interface DetectionBox {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  confidence: number;
}

// Simple Tracker ID counter
let nextTrackerId = 0;

export default function VideoPlayer({ url, isScanning, onDetection, onModelLoaded, lang }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [boxes, setBoxes] = useState<DetectionBox[]>([]);
  const boxesRef = useRef<DetectionBox[]>([]); // Ref to access latest boxes in loop
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showBypass, setShowBypass] = useState(false);
  const [progress, setProgress] = useState(0);
  const [streamStats, setStreamStats] = useState({ fps: 0, dropped: 0 });
  
  const t = TRANSLATIONS[lang];
  
  // Performance Controls
  const [detectInterval, setDetectInterval] = useState(200); // ms
  const [minConfidence, setMinConfidence] = useState(40); // %
  const [showControls, setShowControls] = useState(false);
  const [backend, setBackend] = useState<'cpu' | 'webgl'>('cpu');

  // Load AI Model
  useEffect(() => {
    let isMounted = true;
    
    // Clear existing model if any when backend changes
    setModel(null);
    
    const progressInterval = setInterval(() => {
        setProgress(old => {
            if (old >= 90) return old;
            const step = Math.max(1, (90 - old) / 10);
            return Math.min(90, old + step);
        });
    }, 200);

    const bypassTimeout = setTimeout(() => {
        if (isMounted && !model && isModelLoading) {
            setShowBypass(true);
        }
    }, 3000);

    const timeout = setTimeout(() => {
        if (isMounted && !model && isModelLoading) {
            console.error("[DEBUG] Model load timed out (15s)");
            setLoadError("MODEL LOAD TIMEOUT. CHECK NETWORK.");
            setIsModelLoading(false);
        }
    }, 15000);

    async function loadModel() {
      console.log("[DEBUG] Starting TensorFlow initialization...");
      setIsModelLoading(true);
      setLoadError(null);
      setProgress(0);
      
      try {
        console.log(`[DEBUG] Setting backend to ${backend}...`);
        await tf.setBackend(backend); 
        await tf.ready();
        console.log(`[DEBUG] Backend set to: ${tf.getBackend()}`);
        
        if(isMounted) setProgress(50); 

        console.log("[DEBUG] Loading COCO-SSD model...");
        const loadedModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
        
        if (isMounted) {
            setProgress(100);
            console.log("[DEBUG] AI Model Loaded Successfully");
            setModel(loadedModel);
            setTimeout(() => onModelLoaded?.(), 500);
        }
      } catch (err: any) {
        console.error("[DEBUG] Failed to load AI model:", err);
        if (isMounted) {
            setLoadError(`AI INIT FAILED: ${err.message || 'UNKNOWN ERROR'}`);
        }
      } finally {
        if (isMounted) setIsModelLoading(false);
        clearInterval(progressInterval);
        clearTimeout(timeout);
        clearTimeout(bypassTimeout);
      }
    }
    loadModel();

    return () => { 
        isMounted = false; 
        clearInterval(progressInterval);
        clearTimeout(timeout); 
        clearTimeout(bypassTimeout); 
    };
  }, [backend]); // Re-run when backend changes

  // HLS Playback and FPS Monitoring
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;

    // FPS Monitoring using requestAnimationFrame to check currentTime
    let lastTime = performance.now();
    let frames = 0;
    let lastVideoTime = 0;
    let checkLoopId: number;

    const checkFps = () => {
        const now = performance.now();
        const delta = now - lastTime;
        
        // Count frame if video time advanced
        if (video.currentTime !== lastVideoTime) {
            frames++;
            lastVideoTime = video.currentTime;
        }

        if (delta >= 1000) {
            const quality = video.getVideoPlaybackQuality?.();
            const dropped = quality?.droppedVideoFrames ?? 0;
            
            // If frames is 0 but video is playing, it might be stuck or buffering
            // If frames > 60, cap it (sometimes logic glitches)
            const fps = Math.min(60, Math.round((frames * 1000) / delta));
            
            setStreamStats({ fps: video.paused ? 0 : fps, dropped });
            
            frames = 0;
            lastTime = now;
        }
        checkLoopId = requestAnimationFrame(checkFps);
    };

    checkLoopId = requestAnimationFrame(checkFps);

    if (url.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().catch(e => console.warn("Autoplay blocked:", e));
        });
        hls.on(Hls.Events.ERROR, (event, data) => {
             if (data.fatal) console.error("HLS Fatal:", data);
        });
        return () => {
            hls.destroy();
            cancelAnimationFrame(checkLoopId);
        };
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        video.play().catch(e => console.warn("Autoplay blocked:", e));
      }
    }
    
    return () => cancelAnimationFrame(checkLoopId);
  }, [url]);

    // Real AI Detection Loop
    const isLoopRunning = useRef(false);
    const isScanningRef = useRef(isScanning);
    
    // Keep ref in sync
    useEffect(() => {
        isScanningRef.current = isScanning;
    }, [isScanning]);

    useEffect(() => {
        if (!isScanning || !model || !videoRef.current) {
            setBoxes([]);
            return;
        }

        const video = videoRef.current;
        isLoopRunning.current = true;
        let lastTime = 0;

        const detectFrame = async (timestamp: number) => {
            if (!isLoopRunning.current || !isScanningRef.current) return; // Stop if unmounted or not scanning

            if (timestamp - lastTime > detectInterval) {
                if (video.readyState === 4) {
                    try {
                        const predictions = await model.detect(video);
                        
                        if (!isLoopRunning.current || !isScanningRef.current) return; // Check again after await

                        const validPredictions = predictions.filter(p => 
                            ['car', 'bus', 'truck', 'motorcycle', 'person', 'bicycle'].includes(p.class) &&
                            p.score > (minConfidence / 100) &&
                            // Filter out unreasonably large boxes
                            p.bbox[2] < video.videoWidth * 0.6 && 
                            p.bbox[3] < video.videoHeight * 0.6
                        );

                        // Simple Tracker Logic
                        const trackedBoxes = validPredictions.map((p, idx) => {
                            const boxX = (p.bbox[0] / video.videoWidth) * 100;
                            const boxY = (p.bbox[1] / video.videoHeight) * 100;
                            
                            // Find closest match in previous frame
                            let bestMatchId = -1;
                            let minDist = 15; // Threshold % distance

                            boxesRef.current.forEach(oldBox => {
                                if (oldBox.label !== p.class.toUpperCase()) return; 
                                
                                const dist = Math.sqrt(
                                    Math.pow(oldBox.x - boxX, 2) + 
                                    Math.pow(oldBox.y - boxY, 2)
                                );
                                
                                if (dist < minDist) {
                                    minDist = dist;
                                    bestMatchId = oldBox.id;
                                }
                            });

                            return {
                                id: bestMatchId !== -1 ? bestMatchId : nextTrackerId++,
                                x: boxX,
                                y: boxY,
                                w: (p.bbox[2] / video.videoWidth) * 100,
                                h: (p.bbox[3] / video.videoHeight) * 100,
                                label: p.class.toUpperCase(),
                                confidence: Math.round(p.score * 100)
                            };
                        });
                        
                        setBoxes(trackedBoxes);
                        boxesRef.current = trackedBoxes;
                        
                        if (validPredictions.length > 0) {
                            onDetection?.(validPredictions.map(p => ({ type: p.class, confidence: p.score })));
                        }
                    } catch (err: any) {
                        // Suppress errors
                    }
                }
                lastTime = timestamp;
            }
            
            if (isLoopRunning.current) {
                requestAnimationFrame(detectFrame);
            }
        };

        requestAnimationFrame(detectFrame);

        return () => {
            isLoopRunning.current = false;
            setBoxes([]); // Clear boxes on unmount/change
        };
    }, [isScanning, model, detectInterval, minConfidence]);

  return (
    <div className="relative w-full h-full bg-black border border-matrix-dim overflow-hidden group">
        {/* Loading Overlay */}
        {isModelLoading && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 text-matrix gap-4 p-8">
                <div className="animate-spin w-8 h-8 border-2 border-matrix border-t-transparent rounded-full"></div>
                <div className="animate-pulse tracking-widest">{t.loadingNeuralNetwork}</div>
                
                {/* Progress Bar */}
                <div className="w-64 h-2 border border-matrix relative bg-black/50">
                    <div 
                        className="h-full bg-matrix transition-all duration-300 ease-out shadow-[0_0_10px_#00ff41]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="text-xs font-mono">{Math.round(progress)}% | Backend: {tf.getBackend()}</div>

                {showBypass && (
                    <button 
                        onClick={() => {
                            console.log("[DEBUG] User bypassed AI check early");
                            setIsModelLoading(false);
                            onModelLoaded?.(); 
                        }}
                        className="mt-4 border border-matrix px-4 py-2 hover:bg-matrix hover:text-black text-xs animate-in fade-in zoom-in duration-300"
                    >
                        {t.skipAiInit}
                    </button>
                )}
            </div>
        )}

        {loadError && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-red-500 gap-4 p-8 text-center">
                <div className="text-xl font-bold border border-red-500 p-2">{t.systemError}</div>
                <div className="font-mono text-sm">{loadError}</div>
                <button  
                    onClick={() => {
                        setLoadError(null);
                        onModelLoaded?.(); 
                    }}
                    className="mt-4 border border-red-500 px-4 py-2 hover:bg-red-900/50 text-xs"
                >
                    {t.bypassAi}
                </button>
            </div>
        )}

        {/* Video Layer */}
        {url.endsWith('.m3u8') ? (
            <video 
                ref={videoRef} 
                className={`w-full h-full object-cover transition-opacity duration-500 ${isScanning ? 'opacity-80 sepia-[.5] hue-rotate-[50deg]' : 'opacity-100'}`}
                autoPlay
                playsInline
                muted 
                crossOrigin="anonymous" 
            />
        ) : (
            <img src={url} className="w-full h-full object-cover" alt="feed" />
        )}

        {/* Scan Effects Layer */}
        {isScanning && (
            <>
                <div className="scan-line"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>
                
                {boxes.map((box, i) => (
                    <div 
                        key={box.id} 
                        className="absolute border border-matrix text-matrix text-[10px] z-20 transition-all ease-linear"
                        style={{
                            left: `${box.x}%`,
                            top: `${box.y}%`,
                            width: `${box.w}%`,
                            height: `${box.h}%`,
                            boxShadow: '0 0 5px #00ff41',
                            backgroundColor: 'rgba(0, 255, 65, 0.1)',
                            transitionDuration: `${detectInterval}ms`
                        }}
                    >
                        <div className="absolute -top-4 left-0 bg-black px-1 border border-matrix whitespace-nowrap">
                            {box.label} {box.confidence}%
                        </div>
                    </div>
                ))}
            </>
        )}
        
        {/* Controls Overlay */}
        <div className="absolute bottom-4 left-4 z-50">
            <button 
                onClick={() => setShowControls(!showControls)}
                className="bg-black/80 border border-matrix text-matrix p-2 hover:bg-matrix hover:text-black transition-colors"
            >
                <Settings size={16} />
            </button>
            
            {showControls && (
                <div className="absolute bottom-full mb-2 left-0 bg-black/90 border border-matrix p-4 w-64 space-y-4 shadow-[0_0_15px_rgba(0,255,65,0.2)]">
                    <div className="text-xs font-bold text-matrix uppercase border-b border-matrix pb-2 mb-2">
                        {t.perfTuning}
                    </div>
                    
                    <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-matrix-dim">
                            <span>{t.detectInterval}</span>
                            <span>{detectInterval}ms</span>
                        </div>
                        <input  
                            type="range" 
                            min="50" 
                            max="2000" 
                            step="50"
                            value={detectInterval}
                            onChange={(e) => setDetectInterval(Number(e.target.value))}
                            className="w-full accent-matrix h-1 bg-gray-800 appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-gray-500">
                            <span>{t.fastCpu}</span>
                            <span>{t.slow}</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-matrix-dim">
                            <span>{t.confThreshold}</span>
                            <span>{minConfidence}%</span>
                        </div>
                        <input 
                            type="range" 
                            min="10" 
                            max="90" 
                            step="5"
                            value={minConfidence}
                            onChange={(e) => setMinConfidence(Number(e.target.value))}
                            className="w-full accent-matrix h-1 bg-gray-800 appearance-none cursor-pointer"
                        />
                    </div>

                    <div className="space-y-1 pt-2 border-t border-matrix-dim">
                        <div className="text-[10px] text-matrix-dim mb-1">{t.inferenceBackend}</div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setBackend('cpu')}
                                className={`flex-1 py-1 text-[10px] border ${backend === 'cpu' ? 'bg-matrix text-black border-matrix' : 'text-matrix-dim border-matrix-dim hover:border-matrix'}`}
                            >
                                {t.backendCpu}
                            </button>
                            <button 
                                onClick={() => setBackend('webgl')}
                                className={`flex-1 py-1 text-[10px] border ${backend === 'webgl' ? 'bg-matrix text-black border-matrix' : 'text-matrix-dim border-matrix-dim hover:border-matrix'}`}
                            >
                                {t.backendGpu}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Stream Stats Overlay */}
        <div className="absolute top-4 right-4 z-40 bg-black/80 border border-matrix p-2 text-[10px] font-mono text-matrix-dim">
            <div className="border-b border-matrix mb-1 pb-1 font-bold text-matrix">{t.streamStats}</div>
            <div className="flex justify-between gap-4">
                <span>{t.fps}:</span>
                <span className="text-white">{streamStats.fps}</span>
            </div>
            <div className="flex justify-between gap-4">
                <span>{t.dropped}:</span>
                <span className={streamStats.dropped > 0 ? "text-yellow-500" : "text-white"}>{streamStats.dropped}</span>
            </div>
            <div className="text-[9px] text-gray-500 mt-1">
                {videoRef.current?.videoWidth}x{videoRef.current?.videoHeight}
            </div>
        </div>

        {/* HUD Elements */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-matrix pointer-events-none"></div>
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-matrix pointer-events-none"></div>
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-matrix pointer-events-none"></div>
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-matrix pointer-events-none"></div>
    </div>
  );
}
