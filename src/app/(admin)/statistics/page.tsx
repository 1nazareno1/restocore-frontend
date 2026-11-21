"use client";
import React, { useState, useEffect } from 'react';
import { analyticsApi } from '@/lib/api';

interface TopDish {
  item_id: string;
  name: string;
  views_count: number;
}

interface PeakHour {
  hour: number;
  visits_count: number;
}

const getDateRange = (range: 'hoy' | '7d' | '30d') => {
  const to = new Date();
  const from = new Date();

  if (range === '7d') from.setDate(to.getDate() - 7);
  if (range === '30d') from.setDate(to.getDate() - 30);

  return {
    from: from.toISOString().split('T')[0],
    to: to.toISOString().split('T')[0],
  };
};

export default function StatisticsPage() {
  const [visitsRange, setVisitsRange] = useState<'hoy' | '7d' | '30d'>('7d');

  const [isLoading, setIsLoading] = useState(true);
  const [totalVisits, setTotalVisits] = useState(0);
  const [topDishes, setTopDishes] = useState<TopDish[]>([]);
  const [peakHours, setPeakHours] = useState<PeakHour[]>([]);

  useEffect(() => {
    const fetchStatistics = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const { from, to } = getDateRange(visitsRange);
        const data = await analyticsApi.getDashboard(token, { from, to });

        setTotalVisits(data.priority_high_metrics?.total_qr_visits ?? 0);
        setTopDishes(data.priority_high_metrics?.top_viewed_items ?? []);

        const sortedHours = [...(data.priority_medium_metrics?.peak_hours ?? [])].sort(
          (a, b) => a.hour - b.hour
        );
        setPeakHours(sortedHours);
      } catch (error) {
        console.error("Error al cargar estadísticas:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatistics();
  }, [visitsRange]);

  // Cálculos para dibujar el gráfico SVG dinámico de horarios pico
  const maxPeakVisits = Math.max(...peakHours.map((h) => h.visits_count), 4);
  const yAxisMax = Math.ceil(maxPeakVisits / 4) * 4;
  const yAxisLabels = [yAxisMax, Math.round(yAxisMax * 0.75), Math.round(yAxisMax * 0.5), Math.round(yAxisMax * 0.25), 0];

  const chartPoints = peakHours.map((item, idx) => {
    const x = peakHours.length === 1 ? 50 : (idx / (peakHours.length - 1)) * 100;
    const y = 100 - (item.visits_count / yAxisMax) * 100;
    return { x, y, hour: item.hour, visits: item.visits_count };
  });

  const linePath = chartPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`)
    .join(' ');

  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L${chartPoints[chartPoints.length - 1].x},100 L${chartPoints[0].x},100 Z`
      : '';

  return (
    <div className="max-w-6xl py-6 font-sans">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Estadísticas</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Total de Visitas */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex flex-col justify-between h-[340px]">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Total de visitas</h2>
              <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-brand">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>

            <div className="flex bg-gray-50 p-1 rounded-xl w-fit border border-gray-100">
              <button
                onClick={() => setVisitsRange('hoy')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${visitsRange === 'hoy' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Hoy
              </button>
              <button
                onClick={() => setVisitsRange('7d')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${visitsRange === '7d' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                7 días
              </button>
              <button
                onClick={() => setVisitsRange('30d')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${visitsRange === '30d' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                30 días
              </button>
            </div>
          </div>

          <div>
            {isLoading ? (
              <p className="text-[40px] font-bold text-gray-300 animate-pulse">Cargando...</p>
            ) : (
              <p className="text-[64px] leading-none font-bold text-gray-900 tracking-tighter">
                {totalVisits.toLocaleString('es-AR')}
              </p>
            )}
            <p className="text-gray-500 font-medium mt-2">
              {visitsRange === 'hoy' ? 'Hoy' : visitsRange === '7d' ? 'Últimos 7 días' : 'Últimos 30 días'}
            </p>
          </div>
        </div>

        {/* Gráfico de Horarios Pico */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] lg:col-span-2 h-[340px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Horarios pico</h2>
            <span className="text-xs font-medium text-gray-400">
              {visitsRange === 'hoy' ? 'Hoy' : visitsRange === '7d' ? 'Últimos 7 días' : 'Últimos 30 días'}
            </span>
          </div>

          {isLoading ? (
            <div className="flex-1 flex items-center justify-center text-gray-300 font-medium animate-pulse">
              Cargando gráfico...
            </div>
          ) : peakHours.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Todavía no hay suficientes visitas para mostrar horarios pico.
            </div>
          ) : (
            <div className="flex-1 relative w-full mt-2">
              <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[10px] text-gray-400 font-medium h-full">
                {yAxisLabels.map((label, i) => (
                  <span key={i}>{label}</span>
                ))}
              </div>
              <div className="absolute left-8 right-0 top-1 bottom-6">
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-full border-b border-gray-100"></div>
                  ))}
                </div>
                <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="gradientOrange" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#c64010" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#c64010" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {chartPoints.length > 1 && <path d={areaPath} fill="url(#gradientOrange)" />}
                  {chartPoints.length > 1 && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#c64010"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {chartPoints.map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="white" stroke="#c64010" strokeWidth="1.5" />
                  ))}
                </svg>
              </div>
              <div className="absolute left-8 right-0 -bottom-2 flex justify-between text-[10px] text-gray-400 font-medium">
                {peakHours.map((item) => (
                  <span key={item.hour}>{String(item.hour).padStart(2, '0')}h</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Platos Más Vistos */}
      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] min-h-[300px]">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Platos más vistos</h2>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-5 bg-gray-100 rounded-md w-3/4"></div>
            ))}
          </div>
        ) : topDishes.length === 0 ? (
          <p className="text-gray-400 text-sm">Todavía no hay vistas registradas en este período.</p>
        ) : (
          <ul className="space-y-4">
            {topDishes.map((dish, index) => (
              <li key={dish.item_id} className="text-gray-700 font-medium text-[15px] flex items-center">
                <span className="w-5 text-gray-400">{index + 1}.</span>
                <span>{dish.name}</span>
                <span className="mx-2 text-gray-300">—</span>
                <span className="text-gray-500">{dish.views_count} vistas</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}