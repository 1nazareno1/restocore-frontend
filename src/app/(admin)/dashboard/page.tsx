'use client';

import { useEffect, useState } from 'react';
import {
  authApi,
  settingsApi,
  analyticsApi,
  productsApi,
  categoriesApi,
  type AnalyticsDashboardResponse,
} from '@/lib/api';

interface ProductItem {
  id: string;
  name: string;
  imageUrl?: string | null;
  image_url?: string | null;
  isAvailable?: boolean;
  is_available?: boolean;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>('');
  const [restaurantName, setRestaurantName] = useState<string>('');
  const [monthlyVisits, setMonthlyVisits] = useState<number>(0);
  const [todayVisits, setTodayVisits] = useState<number>(0);
  const [topDish, setTopDish] = useState<{
    name: string;
    views: number;
    imageUrl: string | null;
  } | null>(null);
  const [activeProductsCount, setActiveProductsCount] = useState<number>(0);
  const [categoriesCount, setCategoriesCount] = useState<number>(0);
  const [peakHours, setPeakHours] = useState<{ hour: number; visits_count: number }[]>([]);

  useEffect(() => {
    const loadDashboard = async () => {
      // Ajustá la key si guardás el JWT con otro nombre en localStorage
      const token = localStorage.getItem('resto_token') || localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const today = new Date().toISOString().split('T')[0];

      const [meRes, profileRes, analyticsRes, todayAnalyticsRes, productsRes, categoriesRes] =
        await Promise.allSettled([
          authApi.me(token),
          settingsApi.getProfile(token),
          analyticsApi.getDashboard(token),
          analyticsApi.getDashboard(token, { from: today, to: today }),
          productsApi.getAll(token),
          categoriesApi.getAll(token),
        ]);

      if (meRes.status === 'fulfilled' && meRes.value?.name) {
        setUserName(meRes.value.name);
      }

      if (profileRes.status === 'fulfilled' && profileRes.value?.name) {
        setRestaurantName(profileRes.value.name);
      }

      const products: ProductItem[] =
        productsRes.status === 'fulfilled'
          ? Array.isArray(productsRes.value)
            ? productsRes.value
            : productsRes.value?.items ?? []
          : [];

      const activeProducts = products.filter(
        (p) => (p.isAvailable ?? p.is_available ?? true) === true
      );
      setActiveProductsCount(activeProducts.length);

      if (categoriesRes.status === 'fulfilled') {
        const cats = Array.isArray(categoriesRes.value)
          ? categoriesRes.value
          : categoriesRes.value?.items ?? [];
        setCategoriesCount(cats.length);
      }

      if (analyticsRes.status === 'fulfilled') {
        const data: AnalyticsDashboardResponse = analyticsRes.value;
        setMonthlyVisits(data.priority_high_metrics?.monthly_qr_visits ?? 0);

        const top = data.priority_high_metrics?.top_viewed_items?.[0];
        if (top) {
          const matchedProduct = products.find((p) => p.id === top.item_id);
          setTopDish({
            name: top.name,
            views: top.views_count,
            imageUrl: matchedProduct?.imageUrl || matchedProduct?.image_url || null,
          });
        }

        setPeakHours(data.priority_medium_metrics?.peak_hours ?? []);
      }

      if (todayAnalyticsRes.status === 'fulfilled') {
        setTodayVisits(todayAnalyticsRes.value?.priority_high_metrics?.total_qr_visits ?? 0);
      }

      setLoading(false);
    };

    loadDashboard();
  }, []);

  const maxHourVisits = Math.max(...peakHours.map((h) => h.visits_count), 1);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-6 space-y-8 font-sans animate-pulse">
        <div>
          <div className="h-9 w-72 bg-gray-200 rounded-lg" />
          <div className="h-4 w-64 bg-gray-100 rounded mt-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 h-36" />
          ))}
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 h-80" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8 font-sans">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          ¡Bienvenido de nuevo{userName ? `, ${userName}` : ''}!
        </h1>
        <p className="text-gray-500 mt-1">
          Esto es lo que está pasando hoy{restaurantName ? ` en ${restaurantName}` : ''}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Visitas Mensuales */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-3xl font-bold text-gray-900">
              {monthlyVisits.toLocaleString('es-AR')}
            </h3>
            <div className="w-10 h-10 rounded-xl bg-orange-50/80 flex items-center justify-center text-brand">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
              Visitas Totales<br />(Mensuales)
            </p>
            <p className="text-sm font-medium text-gray-500 mt-2">Escaneos de menú QR</p>
          </div>
        </div>

        {/* Visitas de Hoy */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-3xl font-bold text-gray-900">
              {todayVisits.toLocaleString('es-AR')}
            </h3>
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
              Visitas de Hoy<br /> 
            </p>
            <p className="text-sm font-medium text-gray-500 mt-2">Actividad del día</p>
          </div>
        </div>

        {/* Plato Más Visto */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex items-center justify-between overflow-hidden relative group">
          <div className="z-10 relative max-w-[65%]">
            <p className="text-[10px] font-bold text-brand uppercase tracking-wider">Más Visto</p>
            {topDish ? (
              <>
                <h3 className="text-lg font-bold text-gray-900 leading-tight mt-1 line-clamp-2">
                  {topDish.name}
                </h3>
                <p className="text-xs font-bold text-gray-500 mt-3 flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-brand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  {topDish.views.toLocaleString('es-AR')} vistas
                </p>
              </>
            ) : (
              <p className="text-sm font-medium text-gray-400 mt-2">Sin vistas registradas aún</p>
            )}
          </div>
          {topDish?.imageUrl && (
            <div className="absolute right-0 top-0 bottom-0 w-28">
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
              <img
                src={topDish.imageUrl}
                alt={topDish.name}
                className="w-full h-full object-cover rounded-l-[2rem] shadow-inner"
              />
            </div>
          )}
        </div>

        {/* Platos / Categorías */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-3xl font-bold text-gray-900">
              {activeProductsCount}{' '}
              <span className="text-gray-300 font-medium">/</span>{' '}
              <span className="text-2xl text-gray-500">{categoriesCount}</span>
            </h3>
            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
              Platos / Categorías<br /> 
            </p>
            <p className="text-sm font-medium text-gray-500 mt-2">Artículos activos en menú</p>
          </div>
        </div>
      </div>

      {/* Horas pico (dato real del backend) */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
        <h3 className="text-lg font-bold text-gray-900">Horas pico</h3>
        <p className="text-sm text-gray-500 mb-6">Distribución de visitas al menú por horario</p>

        {peakHours.length > 0 ? (
          <div className="h-[260px] w-full flex items-end gap-2 pt-6 pb-2 px-2">
            {peakHours.map((item) => {
              const heightPct = Math.max((item.visits_count / maxHourVisits) * 100, 4);
              return (
                <div key={item.hour} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[11px] font-semibold text-gray-500 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.visits_count}
                  </span>
                  <div
                    className="w-full max-w-[36px] bg-brand/85 hover:bg-brand rounded-t-lg transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[11px] text-gray-400 mt-2">
                    {String(item.hour).padStart(2, '0')}h
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-[260px] w-full bg-gray-50/50 rounded-xl flex flex-col items-center justify-center border border-dashed border-gray-200">
            <svg className="w-10 h-10 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-gray-400 font-medium">Todavía no hay suficientes visitas para mostrar horarios pico</p>
          </div>
        )}
      </div>
    </div>
  );
}