export interface ScanStats {
    totalVehicles: number;
    vehicleTypes: { [key: string]: number };
    flowHistory: { time: number; count: number }[];
    averageConfidence: number;
}

export type CctvData = {
  Location: string;
  wgsx: number; // Longitude
  wgsy: number; // Latitude
  url: string;
};

export const MOCK_DATA: CctvData[] = [
  {
    Location: "台北市 - 民權大橋 (Live)",
    wgsx: 121.5705, // Approximate location
    wgsy: 25.0632,
    url: "/stream/046/index.m3u8"
  }
];
