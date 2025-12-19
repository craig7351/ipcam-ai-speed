import { useState, useEffect, useRef } from 'react';
import MatrixRain from './components/MatrixRain';
import VideoPlayer from './components/VideoPlayer';
import TrafficReport from './components/TrafficReport';
import { Shield, Radio, Terminal, Zap, Globe } from 'lucide-react';
import { TRANSLATIONS } from './translations';
import type { Language } from './translations';

// Stream Sources
const STREAMS = [
  { id: 'BOT047', name: 'BOT047 (忠孝基隆路口)', url: '/NVR/d5b4fded-cf50-4440-9eb3-004e387b7071/live.m3u8' },
  { id: '046', name: '046 (民權大橋)', url: '/NVR/f47c52e9-c9fc-40f2-ab7c-a60bb9f23cc0/live.m3u8' },
];

type SystemState = 'IDLE' | 'SCANNING' | 'REPORT';

// Define interface locally
interface ScanStats {
  totalVehicles: number;
  vehicleTypes: { [key: string]: number };
  flowHistory: { time: number; count: number }[];
  averageConfidence: number;
  speeds: number[]; // All detected speeds for averaging
}

function App() {
  const [systemState, setSystemState] = useState<SystemState>('IDLE');
  const [selectedStream, setSelectedStream] = useState(STREAMS[0]);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [modelReady, setModelReady] = useState(false);
  const [lang, setLang] = useState<Language>('EN');

  const t = TRANSLATIONS[lang];

  // Real Stats Accumulator
  const statsRef = useRef<ScanStats>({
    totalVehicles: 0,
    vehicleTypes: {},
    flowHistory: [],
    averageConfidence: 0,
    speeds: []
  });

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    setLogs(prev => [...prev.slice(-15), `[${timestamp}] ${msg}`]);
  };

  // Timer Logic
  useEffect(() => {
    let interval: any;
    if (systemState === 'SCANNING') {
      addLog("INITIATING REAL-TIME AI SCAN...");

      // Reset stats
      statsRef.current = {
        totalVehicles: 0,
        vehicleTypes: { car: 0, bus: 0, truck: 0, motorcycle: 0, person: 0 },
        flowHistory: [],
        averageConfidence: 0,
        speeds: []
      };

      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setSystemState('REPORT');
            addLog("SCAN COMPLETE. COMPILING REAL WORLD DATA...");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [systemState]);

  // Handle Real Detection Data
  const handleDetection = (detections: { type: string; confidence: number; speed?: number }[]) => {
    if (systemState !== 'SCANNING') return;

    // Log occasionally
    if (Math.random() > 0.95) {
      const target = detections[0];
      addLog(`DETECTED: ${target.type.toUpperCase()} (Conf: ${Math.round(target.confidence * 100)}%${target.speed ? `, Speed: ${target.speed}km/h` : ''})`);
    }

    // Accumulate stats
    const currentSecond = 180 - timeLeft;

    // Update history every 5 seconds
    if (currentSecond % 5 === 0 && !statsRef.current.flowHistory.find(h => h.time === currentSecond)) {
      statsRef.current.flowHistory.push({
        time: currentSecond,
        count: detections.length // Current density
      });
    }

    detections.forEach(d => {
      // Just counting occurrences for distribution
      statsRef.current.vehicleTypes[d.type] = (statsRef.current.vehicleTypes[d.type] || 0) + 1;

      // Collect speed data if available
      if (d.speed && d.speed > 0) {
        statsRef.current.speeds.push(d.speed);
      }
    });
  };

  const startScan = () => {
    if (!modelReady) {
      addLog("WAITING FOR NEURAL ENGINE...");
      return;
    }
    setSystemState('SCANNING');
    setTimeLeft(180);
    setLogs([]);
  };

  const skipScan = () => {
    addLog("OVERRIDE CODE ACCEPTED. SKIPPING...");
    setSystemState('REPORT');
    setTimeLeft(0);
  };

  const resetSystem = () => {
    setSystemState('IDLE');
    setLogs([]);
  };

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden">
      <MatrixRain />

      {/* Header */}
      <header className="border-b border-matrix p-4 bg-black/80 backdrop-blur-sm z-10 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Shield className="text-matrix animate-pulse" />
          <div>
            <h1 className="text-xl font-bold tracking-[0.2em] text-matrix drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">
              {t.title}
            </h1>
            <p className="text-[10px] text-matrix-dim tracking-widest">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs font-mono w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center border border-matrix-dim rounded overflow-hidden">
            <div className="bg-black px-2 py-1 text-matrix-dim border-r border-matrix-dim">
              <Radio size={12} />
            </div>
            <select
              value={selectedStream.id}
              onChange={(e) => {
                const stream = STREAMS.find(s => s.id === e.target.id) || STREAMS.find(s => s.id === e.target.value);
                if (stream) setSelectedStream(stream);
                setSystemState('IDLE'); // Reset state on change
              }}
              className="bg-black text-matrix text-[10px] px-2 py-1 outline-none border-none cursor-pointer hover:bg-matrix/10"
            >
              {STREAMS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center border border-matrix-dim rounded overflow-hidden">
            <div className="bg-black px-2 py-1 text-matrix-dim border-r border-matrix-dim">
              <Globe size={12} />
            </div>
            {(['EN', 'ZH', 'JP'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 transition-colors ${lang === l ? 'bg-matrix text-black font-bold' : 'text-matrix hover:bg-matrix/20'}`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${systemState === 'SCANNING' ? 'bg-red-500 animate-ping' : 'bg-matrix'}`}></div>
              {t.status}: {t[systemState] || systemState}
            </div>
            <div>{t.sysTime}: {timeLeft}s</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row p-4 gap-4 z-10 overflow-hidden">

        {/* Left: Video Feed */}
        <div className="flex-[2] relative border border-matrix bg-black/50 flex flex-col">
          <div className="absolute top-0 left-0 bg-matrix text-black px-2 py-0.5 text-xs font-bold z-30">
            CAM_FEED_{selectedStream.id}
          </div>

          <div className="flex-1 relative overflow-hidden">
            <VideoPlayer
              url={selectedStream.url}
              isScanning={systemState === 'SCANNING'}
              onDetection={handleDetection}
              onModelLoaded={() => {
                setModelReady(true);
                addLog("NEURAL ENGINE ONLINE. READY.");
              }}
              lang={lang}
            />

            {/* Overlay UI when IDLE */}
            {systemState === 'IDLE' && modelReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-40 text-matrix-dim gap-4">
                <Radio size={48} className="animate-pulse" />
                <p>{t.systemStandby}</p>
                <button
                  onClick={startScan}
                  className="border border-matrix px-8 py-3 bg-black hover:bg-matrix hover:text-black transition-all hover:scale-105 active:scale-95 font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(0,255,65,0.3)]"
                >
                  {t.initiateScan}
                </button>
              </div>
            )}
          </div>

          <div className="h-8 bg-black border-t border-matrix flex items-center px-4 justify-between text-[10px] text-matrix-dim">
            <span>{t.res}</span>
            <span>{t.aiEngine}</span>
          </div>
        </div>

        {/* Right: Dashboard / Logs */}
        <div className="flex-1 flex flex-col gap-4 min-w-[300px]">

          {/* Terminal Window */}
          <div className="h-48 border border-matrix bg-black/80 p-2 font-mono text-xs flex flex-col shadow-[0_0_15px_rgba(0,255,65,0.1)]">
            <div className="border-b border-matrix-dim mb-2 pb-1 flex items-center gap-2 text-matrix-dim">
              <Terminal size={12} />
              <span>SYSTEM_LOGS</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-matrix scrollbar-track-black">
              {logs.length === 0 && <span className="text-gray-600 animate-pulse">Waiting for input...</span>}
              {logs.map((log, i) => (
                <div key={i} className="text-matrix/80 break-words font-mono">{log}</div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>

          {/* Analysis Area */}
          <div className="flex-1 border border-matrix bg-black/80 relative overflow-hidden flex flex-col">
            {systemState === 'REPORT' ? (
              <TrafficReport stats={statsRef.current} onReset={resetSystem} lang={lang} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                {systemState === 'SCANNING' ? (
                  <>
                    <Zap size={48} className="text-matrix animate-bounce mb-4" />
                    <h2 className="text-xl font-bold text-matrix animate-pulse">SCANNING IN PROGRESS</h2>
                    <p className="text-matrix-dim mt-2 text-sm">PROCESSING LIVE FRAMES...</p>
                    <div className="w-full max-w-[200px] h-2 border border-matrix mt-6 relative">
                      <div
                        className="h-full bg-matrix transition-all duration-1000 ease-linear"
                        style={{ width: `${((180 - timeLeft) / 180) * 100}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 font-mono text-xl">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</div>

                    <button onClick={skipScan} className="mt-8 text-[10px] underline text-gray-500 hover:text-white">
                      [DEV_OVERRIDE]: INSTANT FINISH
                    </button>
                  </>
                ) : (
                  <div className="text-gray-600 text-sm">
                    [WAITING FOR COMMAND]
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
