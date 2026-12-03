"use client";
import React, { useState, useContext, useEffect, useRef } from 'react';
import Link from 'next/link';
import { BrandingContext } from '@/components/providers/BrandingProvider';
import { brandingApi, imagesApi } from '@/lib/api';

export default function BrandingSettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { brandColor, setBrandColor, setBrandLight, logoUrl, setLogoUrl } =
    useContext(BrandingContext);

  useEffect(() => {
    const fetchBranding = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) return;

      try {
        const branding = await brandingApi.get(token);
        if (branding) {
        const incomingColor = branding.primaryColor || branding.primaryColorRgb;
        if (incomingColor) {
          setBrandColor(incomingColor);
          setBrandLight(`${incomingColor}15`);
        }

        if (branding.logoUrl) {
          setLogoUrl(branding.logoUrl);
        }
        }
      } catch (error) {
        console.error("Error al cargar el branding del restaurante:", error);
      }
    };

    fetchBranding();
  }, [setBrandColor, setBrandLight, setLogoUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("La imagen supera el tamaño máximo de 2 MB.");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    const token = localStorage.getItem('resto_token');
    if (!token) {
      alert("Sesión expirada. Por favor, iniciá sesión de nuevo.");
      return;
    }

    setIsLoading(true);
    try {
      let finalLogoUrl = logoUrl;

      if (selectedFile) {
        const presignedData = await imagesApi.getPresignedUrl(
          {
            fileName: selectedFile.name,
            contentType: selectedFile.type,
            category: 'branding',
          },
          token
        );

        const uploadUrl = presignedData.uploadUrl;
        const publicUrl = presignedData.publicUrl || presignedData.url;

        await imagesApi.uploadToStorage(uploadUrl, selectedFile);
        finalLogoUrl = publicUrl;
      }

      await brandingApi.update(
        {
          primaryColor: brandColor,
          logoUrl: finalLogoUrl || null,
        },
        token
      );

      setLogoUrl(finalLogoUrl || '');
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert("¡Branding guardado con éxito!");
    } catch (error) {
      console.error("Error al guardar el branding:", error);
      alert("Hubo un error al guardar el branding.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleColorChange = (newColor: string) => {
    const cleanHex = `#${newColor.replace('#', '')}`;
    setBrandColor(cleanHex);
    setBrandLight(`${cleanHex}15`);
  };

  const displayedLogo = previewUrl || logoUrl;

  return (
    <div className="max-w-4xl py-6 font-sans">
      <div className="mb-8">
        <p className="text-[10px] font-bold text-brand uppercase tracking-wider mb-1">Panel de Administración</p>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Configuración</h1>
        <p className="text-gray-500 mt-1">Administrá la información de tu restaurante, identidad visual y código QR público.</p>
      </div>

      <div className="flex border-b border-gray-100 mb-8">
        <Link
          href="/settings/general"
          className="px-6 py-4 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Datos del restaurante
        </Link>
        <Link
          href="/settings/branding"
          className="px-6 py-4 text-sm font-bold text-brand border-b-2 border-brand flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          Branding
        </Link>
        <Link
          href="/settings/qr"
          className="px-6 py-4 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
          Código QR
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] p-8">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900">Branding</h2>
          <p className="text-sm text-gray-500 mt-1">Personalizá el logo y el color de acento principal que verán tus clientes en el menú digital.</p>
        </div>

        <div className="space-y-8 max-w-2xl">
          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-3">Logo del restaurante</label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/webp, image/svg+xml"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-6 flex items-center gap-6 bg-gray-50/50 hover:bg-gray-50 transition-colors">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm shrink-0 overflow-hidden cursor-pointer"
              >
                {displayedLogo ? (
                  <img src={displayedLogo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold text-xs hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2 mb-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Subir imagen
                </button>
                <p className="text-[11px] text-gray-500 font-medium">Formatos recomendados: PNG, JPG o SVG. Tamaño máximo: 2 MB (proporción 1:1 cuadrada).</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-2">Color principal</label>
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-gray-200 shadow-sm shrink-0 cursor-pointer">
                <input
                  type="color"
                  value={brandColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="absolute -inset-2 w-16 h-16 cursor-pointer"
                />
              </div>

              <div className="relative max-w-[200px]">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">#</span>
                <input
                  type="text"
                  value={brandColor.replace('#', '')}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium uppercase"
                />
              </div>

              <div
                className="w-8 h-8 rounded-full border border-black/10 shadow-sm"
                style={{ backgroundColor: brandColor }}
              />
            </div>
            <p className="text-[11px] text-gray-500 font-medium mt-3">Este color definirá los botones principales, badges y acentos en tu menú digital.</p>
          </div>
        </div>

        <div className="flex justify-end mt-10 pt-6 border-t border-gray-50">
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading}
            className="bg-brand text-white px-6 py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity shadow-sm disabled:opacity-70 flex items-center gap-2"
          >
            {isLoading && (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            Guardar branding
          </button>
        </div>
      </div>
    </div>
  );
}