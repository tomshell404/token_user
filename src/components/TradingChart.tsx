"use client";

import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import "chartjs-adapter-date-fns";
import { useTheme } from "./ThemeProvider";
import { forexApi } from "@/services/forexApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface CandlestickData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TradingChartProps {
  symbol: string; // e.g. "BTCUSDT" or "EUR/USD"
  timeframe: "1m" | "5m" | "15m" | "1h" | "4h" | "1d";
  chartType: "line" | "candlestick" | "volume";
  height?: number;
}

export default function TradingChart({
  symbol,
  timeframe,
  chartType,
  height = 300,
}: TradingChartProps) {
  const { isDarkMode } = useTheme();
  const [chartData, setChartData] = useState<CandlestickData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isForexSymbol = (sym: string) =>
    sym.includes("/") &&
    (sym.includes("USD") || sym.includes("EUR") || sym.includes("GBP") || sym.includes("JPY"));

  // ---- Load Historical Data ----
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       setIsLoading(true);

  //       if (isForexSymbol(symbol)) {
  //         // ✅ Use your forexApi
  //         const historicalData = await forexApi.getHistoricalData(symbol, timeframe, "compact");
  //         setChartData(historicalData);
  //       } else {
  //         // ✅ Use Binance API for crypto
  //         const res = await fetch(
  //           `https://api.binance.com/api/v3/klines?symbol=${symbol.toUpperCase()}&interval=${timeframe}&limit=50`
  //         );
  //         const data = await res.json();

  //         const formatted = data.map((d: any) => ({
  //           timestamp: d[0],
  //           open: parseFloat(d[1]),
  //           high: parseFloat(d[2]),
  //           low: parseFloat(d[3]),
  //           close: parseFloat(d[4]),
  //           volume: parseFloat(d[5]),
  //         }));
  //         setChartData(formatted);
  //       }
  //     } catch (err) {
  //       console.error("Error fetching chart data:", err);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   fetchData();
  // }, [symbol, timeframe]);
useEffect(() => {
  let interval: NodeJS.Timeout;

  const fetchData = async () => {
    try {
      setIsLoading(true);

      if (isForexSymbol(symbol)) {
        const historicalData = await forexApi.getHistoricalData(symbol, timeframe, 50);
        setChartData(historicalData);
      } else {
        // Binance crypto
        const res = await fetch(
          `https://api.binance.com/api/v3/klines?symbol=${symbol.toUpperCase()}&interval=${timeframe}&limit=50`
        );
        const data = await res.json();

        const formatted = data.map((d: any) => ({
          timestamp: d[0],
          open: parseFloat(d[1]),
          high: parseFloat(d[2]),
          low: parseFloat(d[3]),
          close: parseFloat(d[4]),
          volume: parseFloat(d[5]),
        }));
        setChartData(formatted);
      }
    } catch (err) {
      console.error("Error fetching chart data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  fetchData(); // initial fetch

  if (isForexSymbol(symbol)) {
    interval = setInterval(fetchData, 5000); // 1 second
    // interval = setInterval(fetchData, 20000); // 20 seconds
  }

  return () => {
    if (interval) clearInterval(interval);
  };
}, [symbol, timeframe]);

  // ---- Live WebSocket Updates (Crypto Only) ----
  useEffect(() => {
    if (isForexSymbol(symbol)) return; // Forex no WS

    const ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@kline_${timeframe}`
    );

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.k) {
        const k = msg.k;
        const newPoint: CandlestickData = {
          timestamp: k.t,
          open: parseFloat(k.o),
          high: parseFloat(k.h),
          low: parseFloat(k.l),
          close: parseFloat(k.c),
          volume: parseFloat(k.v),
        };

        setChartData((prev) => {
          const updated = [...prev.slice(-49), newPoint];
          return updated;
        });
      }
    };

    return () => {
      ws.close();
    };
  }, [symbol, timeframe]);

  // ---- Chart Data Builders ----
  const getLineChartData = () => ({
    labels: chartData.map((d) => new Date(d.timestamp)),
    datasets: [
      {
        label: `${symbol} Price`,
        data: chartData.map((d) => d.close),
        borderColor: isDarkMode ? "#f4cb21" : "#3b82f6",
        backgroundColor: isDarkMode
          ? "rgba(244, 203, 33, 0.1)"
          : "rgba(59, 130, 246, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  });

  const getCandlestickChartData = () => ({
    labels: chartData.map((d) => new Date(d.timestamp)),
    datasets: [
      {
        label: "High",
        data: chartData.map((d) => d.high),
        borderColor: "#10b981",
        borderWidth: 1,
        pointRadius: 0,
      },
      {
        label: "Low",
        data: chartData.map((d) => d.low),
        borderColor: "#ef4444",
        borderWidth: 1,
        pointRadius: 0,
      },
      {
        label: "Close",
        data: chartData.map((d) => d.close),
        borderColor: "#3b82f6",
        borderWidth: 2,
        pointRadius: 1,
      },
    ],
  });

  const getVolumeChartData = () => ({
    labels: chartData.map((d) => new Date(d.timestamp)),
    datasets: [
      {
        label: "Volume",
        data: chartData.map((d) => d.volume),
        backgroundColor: chartData.map((d) =>
          d.close > d.open
            ? "rgba(16, 185, 129, 0.6)"
            : "rgba(239, 68, 68, 0.6)"
        ),
      },
    ],
  });

  const getChartOptions = () => {
    const textColor = isDarkMode ? "#f3f4f6" : "#374151";
    const gridColor = isDarkMode ? "#374151" : "#e5e7eb";

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          type: "time" as const,
          grid: { color: gridColor },
          ticks: { color: textColor },
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: textColor },
        },
      },
    };
  };

  if (isLoading) {
    return (
      <div
        className="chart-container flex items-center justify-center"
        style={{ height }}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="chart-container" style={{ height }}>
      {chartType === "line" && (
        <Line data={getLineChartData()} options={getChartOptions()} />
      )}
      {chartType === "candlestick" && (
        <Line data={getCandlestickChartData()} options={getChartOptions()} />
      )}
      {chartType === "volume" && (
        <Bar data={getVolumeChartData()} options={getChartOptions()} />
      )}
    </div>
  );
}
