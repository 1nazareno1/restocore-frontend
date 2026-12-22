"use client";
import React, { useState, useContext, useEffect } from 'react';
import { RestaurantContext } from '@/components/providers/RestaurantProvider';
import { useFeedback } from '@/components/providers/FeedbackProvider';
import { settingsApi } from '@/lib/api';

export default function GeneralSettingsPage() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    restaurantName, setRestaurantName,
    phone, setPhone,
    address, setAddress
  } = useContext(RestaurantContext);
  const { showFeedback } = useFeedback();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) return;

      try {
        const profile = await settingsApi.getProfile(token);
        if (profile) {
          if (profile.name) setRestaurantName(profile.name);

          if (profile.phone_number || profile.phoneNumber || profile.phone) {
            setPhone(profile.phone_number || profile.phoneNumber || profile.phone);
          }

          if (profile.address) setAddress(profile.address);
        }
      } catch (error) {
        console.error("Error al cargar el perfil del restaurante:", error);
      }
    };

    fetchProfile();
  }, [setRestaurantName, setPhone, setAddress]);

  const handleSave = async () => {
    const token = localStorage.getItem('resto_token');
    if (!token) {
      showFeedback({
        type: 'error',
        title: 'Sesión expirada',
        message: 'Por favor, iniciá sesión de nuevo para guardar los cambios.',
      });
      return;
    }

    setIsLoading(true);
    try {
      await settingsApi.updateGeneral(
        {
          name: restaurantName,
          phone_number: phone,
          address: address,
        },
        token
      );

      showFeedback({
        type: 'success',
        title: '¡Datos guardados!',
        message: 'La información del restaurante se actualizó correctamente.',
      });
    } catch (error) {
      console.error("Error al guardar:", error);
      showFeedback({
        type: 'error',
        title: 'No se pudo guardar',
        message: 'Hubo un error al guardar los cambios. Intentá nuevamente.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] p-8">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900">Datos del restaurante</h2>
        <p className="text-sm text-gray-500 mt-1">
          Información básica que se muestra a los comensales en la carta virtual.
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-[12px] font-bold text-gray-700 mb-2">
            Nombre del restaurante <span className="text-brand">*</span>
          </label>
          <input
            type="text"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-gray-700 mb-2">
            Teléfono/WhatsApp <span className="text-brand">*</span>
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-gray-700 mb-2">
            Dirección <span className="text-brand">*</span>
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium"
          />
        </div>
      </div>

      <div className="flex justify-end mt-10 pt-6 border-t border-gray-50">
        <button
          type="button"
          onClick={handleSave}
          disabled={isLoading}
          className="bg-brand text-white px-6 py-3 rounded-xl font-bold text-sm hover:brightness-90 transition-all disabled:opacity-70 flex items-center gap-2"
        >
          {isLoading && (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          Guardar cambios
        </button>
      </div>
    </div>
  );
}