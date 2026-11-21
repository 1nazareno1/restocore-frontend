"use client";
import React, { createContext, useState, useEffect } from 'react';
import { settingsApi } from '@/lib/api'; 

export const BrandingContext = createContext<any>(null);

export default function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [brandColor, setBrandColor] = useState('#c64010');
  const [brandLight, setBrandLight] = useState('#fff2ec'); 
  const [logoUrl, setLogoUrl] = useState(''); // 👉 Nuevo estado para el logo

  // 👉 Buscamos los colores y logo reales al inicializar la app
  useEffect(() => {
    const fetchBranding = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) return;

      try {
        const profile = await settingsApi.getProfile(token);
        if (profile) {
          // 👉 Leemos los campos nuevos del backend de la rama dev
          const incomingColor = profile.primary_color || profile.primary_color_rgb || profile.brandColor;
          
          if (incomingColor) {
            setBrandColor(incomingColor);
            setBrandLight(`${incomingColor}15`);
          }

          if (profile.logo_url) {
            setLogoUrl(profile.logo_url);
          }
        }
      } catch (error) {
        console.error("Error al cargar el branding en el Provider:", error);
      }
    };

    fetchBranding();
  }, []);
  
  // Este useEffect aplica el color a las variables CSS de toda la página web
  useEffect(() => {
    document.documentElement.style.setProperty('--brand-color', brandColor);
    document.documentElement.style.setProperty('--brand-light', brandLight);
  }, [brandColor, brandLight]);

  return (
    // 👉 Sumamos logoUrl y setLogoUrl al Provider para que cualquier pantalla lo pueda usar
    <BrandingContext.Provider value={{ brandColor, setBrandColor, brandLight, setBrandLight, logoUrl, setLogoUrl }}>
      {children}
    </BrandingContext.Provider>
  );
}