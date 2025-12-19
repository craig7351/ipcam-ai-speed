import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, AlertTriangle, CheckCircle, Activity } from 'lucide-react';

import { TRANSLATIONS } from '../translations';
import type { Language } from '../translations';

// Define interface locally to avoid export issues
interface ScanStats {
    totalVehicles: number;
    vehicleTypes: { [key: string]: number };
    flowHistory: { time: number; count: number }[];
    averageConfidence: number;
    speeds: number[];
}

interface TrafficReportProps {
    stats: ScanStats;
    onReset: () => void;
    lang: Language;
}

export default function TrafficReport({ stats, onReset, lang }: TrafficReportProps) {
    const t = TRANSLATIONS[lang];

    // Transform data for charts
    const vehicleDistribution = Object.entries(stats.vehicleTypes).map(([key, value]) => ({
        name: key.toUpperCase(),
        count: value
    }));

    const flowData = stats.flowHistory.map(h => ({
        name: `${h.time}s`,
        density: h.count
    }));

    // Calculate simple analytics
    const avgDensity = flowData.length > 0 ? flowData.reduce((a, b) => a + b.density, 0) / flowData.length : 0;

    // Calculate speed stats
    const avgSpeed = stats.speeds.length > 0 ? stats.speeds.reduce((a, b) => a + b, 0) / stats.speeds.length : 0;
    const maxSpeed = stats.speeds.length > 0 ? Math.max(...stats.speeds) : 0;
    const overSpeedCount = stats.speeds.filter(s => s > 100).length;
    const overSpeedRate = stats.speeds.length > 0 ? (overSpeedCount / stats.speeds.length) * 100 : 0;

    const congestionLevelKey = avgDensity > 5 ? 'congestionHigh' : (avgDensity > 2 ? 'congestionMod' : 'congestionLow');
    const congestionLevelText = t[congestionLevelKey];
    const congestionColor = avgDensity > 5 ? 'text-red-500' : (avgDensity > 2 ? 'text-yellow-400' : 'text-matrix');

    return (
        <div className="w-full h-full p-6 overflow-y-auto animate-in fade-in slide-in-from-bottom-10 duration-700 scrollbar-thin scrollbar-thumb-matrix scrollbar-track-black">
            <div className="border-b border-matrix mb-6 pb-2 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-matrix glow">{t.analysisComplete}</h2>
                    <p className="text-sm text-matrix-dim">{t.sourceRealTime}</p>
                </div>
                <button
                    onClick={onReset}
                    className="border border-matrix px-4 py-1 hover:bg-matrix hover:text-black transition-colors uppercase text-sm"
                >
                    {t.reInitialize}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* KPI Cards */}
                <div className="border border-matrix-dim bg-black/50 p-4 relative group">
                    <div className="flex items-center gap-2 mb-2 text-matrix-dim">
                        <Activity size={18} />
                        <span className="text-xs uppercase">平均車速</span>
                    </div>
                    <div className={`text-2xl md:text-3xl font-bold ${avgSpeed > 50 ? 'text-yellow-500' : 'text-matrix'}`}>
                        {avgSpeed.toFixed(1)} <span className="text-sm">km/h</span>
                    </div>
                    <div className="text-xs text-gray-400">最高速: {maxSpeed} km/h</div>
                </div>

                <div className="border border-matrix-dim bg-black/50 p-4 relative group">
                    <div className="flex items-center gap-2 mb-2 text-matrix-dim">
                        <AlertTriangle size={18} />
                        <span className="text-xs uppercase">超速比例 ( &gt; 100km/h )</span>
                    </div>
                    <div className={`text-2xl md:text-3xl font-bold ${overSpeedRate > 20 ? 'text-red-500' : 'text-matrix'}`}>
                        {overSpeedRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-400">樣本總數: {stats.speeds.length}</div>
                </div>

                <div className="border border-matrix-dim bg-black/50 p-4">
                    <div className="flex items-center gap-2 mb-2 text-matrix-dim">
                        <CheckCircle size={18} />
                        <span className="text-xs uppercase">交通狀態</span>
                    </div>
                    <div className={`text-2xl md:text-3xl font-bold ${congestionColor}`}>{congestionLevelText}</div>
                    <div className="text-xs text-gray-400">平均密度: {avgDensity.toFixed(1)}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Chart 1: Vehicle Distribution */}
                <div className="border border-matrix-dim p-4 bg-black/30">
                    <h3 className="text-sm mb-4 border-l-2 border-matrix pl-2">{t.objDist}</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={vehicleDistribution}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#003300" />
                                <XAxis dataKey="name" stroke="#008f11" fontSize={10} />
                                <YAxis stroke="#008f11" fontSize={10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#000', borderColor: '#00ff41', color: '#00ff41' }}
                                    itemStyle={{ color: '#00ff41' }}
                                    cursor={{ fill: 'rgba(0, 255, 65, 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#00ff41" opacity={0.8} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 2: Flow History */}
                <div className="border border-matrix-dim p-4 bg-black/30">
                    <h3 className="text-sm mb-4 border-l-2 border-matrix pl-2">{t.trafficDensityTime}</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={flowData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#003300" />
                                <XAxis dataKey="name" stroke="#008f11" fontSize={10} />
                                <YAxis stroke="#008f11" fontSize={10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#000', borderColor: '#00ff41' }}
                                />
                                <Line type="monotone" dataKey="density" stroke="#00ff41" strokeWidth={2} dot={{ fill: '#000', stroke: '#00ff41' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Summary Text */}
            <div className="border border-matrix-dim p-4 bg-black/30">
                <h3 className="text-sm mb-2 text-matrix flex items-center gap-2">
                    <Download size={16} /> {t.aiReport}
                </h3>
                <p className="text-sm text-gray-300 font-mono leading-relaxed">
                    {t.reportText(
                        flowData.length * 5,
                        vehicleDistribution.find(v => v.name === 'CAR')?.count || 0,
                        vehicleDistribution.find(v => v.name === 'BUS')?.count || 0,
                        vehicleDistribution.find(v => v.name === 'PERSON')?.count || 0
                    )}
                    <br />
                    偵測週期內平均車速為 {avgSpeed.toFixed(1)} km/h，超速違規比例為 {overSpeedRate.toFixed(1)}%。
                    <br className="mb-2 block" />
                    <span className="text-matrix font-bold">{t.trafficSummary}: </span>
                    <span className={congestionColor}>{congestionLevelText}</span>.
                    {overSpeedRate > 15 ? "建議啟動測速照相提醒。" : (avgDensity > 5 ? t.recHigh : t.recNormal)}
                </p>
            </div>
        </div>
    );
}
