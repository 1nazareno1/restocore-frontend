"use client";
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { RestaurantContext } from '@/components/providers/RestaurantProvider';
import { useFeedback } from '@/components/providers/FeedbackProvider';
import { qrApi } from '@/lib/api';

export default function QrSettingsPage() {
  const { restaurantName } = useContext(RestaurantContext);
  const { showFeedback } = useFeedback();

  const [qrUrl, setQrUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDownloading, setIsDownloading] = useState<'png' | 'svg' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadQr = useCallback(async () => {
    const token = localStorage.getItem('resto_token');
    if (!token) {
      setError('Sesión expirada. Iniciá sesión de nuevo.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { imageUrl } = await qrApi.getQrImage(token, 'png');
      if (!imageUrl) {
        throw new Error('El servidor no devolvió ninguna imagen para el QR.');
      }
      setQrUrl((prev) => {
        if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return imageUrl;
      });
    } catch (err) {
      console.error('Error al cargar el QR:', err);
      setError('No se pudo cargar el código QR. Verificá la conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQr();
    return () => {
      setQrUrl((prev) => {
        if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return '';
      });
    };
  }, [loadQr]);

  const handleDownload = async (format: 'png' | 'svg') => {
    const token = localStorage.getItem('resto_token');
    if (!token) {
      showFeedback({
        type: 'error',
        title: 'Sesión expirada',
        message: 'Por favor, iniciá sesión de nuevo para descargar el QR.',
      });
      return;
    }

    setIsDownloading(format);
    try {
      const { imageUrl } =
        format === 'png' && qrUrl
          ? { imageUrl: qrUrl }
          : await qrApi.getQrImage(token, format);

      const safeName = (restaurantName || 'restaurante')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `qr-${safeName}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (format !== 'png' && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
    } catch (err) {
      console.error(`Error al descargar QR (${format}):`, err);
      showFeedback({
        type: 'error',
        title: 'Error al descargar',
        message: `No se pudo descargar el QR en formato ${format.toUpperCase()}.`,
      });
    } finally {
      setIsDownloading(null);
    }
  };

  const handlePrint = () => {
    if (!qrUrl) return;

    const printWindow = window.open('', '_blank', 'width=600,height=700');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Código QR - ${restaurantName || 'Carta Virtual'}</title>
          <style>
            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              font-family: system-ui, -apple-system, sans-serif;
              text-align: center;
              padding: 32px;
            }
            h1 { font-size: 24px; margin: 0 0 8px; color: #111827; }
            p { font-size: 14px; margin: 0 0 24px; color: #6b7280; }
            img { width: 280px; height: 280px; object-fit: contain; }
          </style>
        </head>
        <body>
          <h1>${restaurantName || 'Nuestra Carta'}</h1>
          <p>Escaneá el código para ver el menú digital</p>
          <img src="${qrUrl}" alt="Código QR del menú" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] p-8">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900">Código QR público</h2>
        <p className="text-sm text-gray-500 mt-1">
          Descargá o imprimí el código QR para que tus clientes accedan directo a la carta virtual.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        {/* Vista previa del QR */}
        <div className="w-64 h-64 rounded-2xl border border-gray-200 bg-gray-50 flex items-center justify-center p-4 shrink-0">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <svg className="w-7 h-7 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-xs font-medium">Generando QR...</span>
            </div>
          ) : error ? (
            <div className="text-center px-3">
              <p className="text-xs font-medium text-red-600 mb-3">{error}</p>
              <button
                type="button"
                onClick={loadQr}
                className="text-xs font-bold text-brand hover:underline"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <img
              src={qrUrl}
              alt="Código QR del restaurante"
              className="w-full h-full object-contain rounded-lg"
            />
          )}
        </div>

        {/* Acciones */}
        <div className="flex-1 space-y-5 text-center md:text-left">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              {restaurantName || 'Tu restaurante'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Usá el formato <strong>PNG</strong> para redes o impresiones rápidas, y{' '}
              <strong>SVG</strong> si lo vas a mandar a imprenta o diseñar cartelería sin pérdida de calidad.
            </p>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <button
              type="button"
              onClick={() => handleDownload('png')}
              disabled={isLoading || !!error || isDownloading !== null}
              className="bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:brightness-90 transition-all disabled:opacity-60 flex items-center gap-2"
            >
              {isDownloading === 'png' ? 'Descargando...' : 'Descargar PNG'}
            </button>

            <button
              type="button"
              onClick={() => handleDownload('svg')}
              disabled={isLoading || !!error || isDownloading !== null}
              className="bg-gray-100 text-gray-800 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all disabled:opacity-60 flex items-center gap-2"
            >
              {isDownloading === 'svg' ? 'Descargando...' : 'Descargar SVG'}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={isLoading || !!error || !qrUrl}
              className="border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all disabled:opacity-60 flex items-center gap-2"
            >
              Imprimir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}