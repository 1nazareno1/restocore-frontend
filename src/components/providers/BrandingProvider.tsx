"use client";
import React, { createContext, useState, useEffect } from 'react';
import { brandingApi } from '@/lib/api';


export const BrandingContext = createContext<any>(null);

export default function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [brandColor, setBrandColor] = useState('#c64010');
  const [brandLight, setBrandLight] = useState('#fff2ec');
  const [logoUrl, setLogoUrl] = useState('');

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
        console.error("Error al cargar el branding en el Provider:", error);
      }
    };

    fetchBranding();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--brand-color', brandColor);
    document.documentElement.style.setProperty('--brand-light', brandLight);
  }, [brandColor, brandLight]);

  return (
    <BrandingContext.Provider
      value={{ brandColor, setBrandColor, brandLight, setBrandLight, logoUrl, setLogoUrl }}
    >
      {children}
    </BrandingContext.Provider>
  );
}