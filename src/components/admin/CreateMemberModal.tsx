"use client";
import React, { useState, useEffect } from 'react';
import { RoleDto, CreateMemberInput } from '@/hooks/useTeam';

interface CreateMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: RoleDto[];
  onCreate: (input: CreateMemberInput) => Promise<void>;
}

export default function CreateMemberModal({
  isOpen,
  onClose,
  roles,
  onCreate,
}: CreateMemberModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleKey, setRoleKey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selecciona el primer rol disponible por defecto cuando se abre el modal
  useEffect(() => {
    if (isOpen && roles.length > 0 && !roleKey) {
      setRoleKey(roles[0].key);
    }
  }, [isOpen, roles, roleKey]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim() || !roleKey) return;

    setIsSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        email: email.trim(),
        password,
        roleKey,
      });

      // Limpiamos el formulario y cerramos
      setName('');
      setEmail('');
      setPassword('');
      setRoleKey(roles[0]?.key || '');
      onClose();
    } catch (error) {
      console.error("Error al crear miembro:", error);
      alert("No se pudo crear el miembro. Intentá de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xl w-full max-w-lg overflow-hidden">
        {/* Encabezado */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Agregar miembro</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Creá una cuenta nueva y asignale un rol predefinido.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
              Nombre completo <span className="text-brand">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Sofía Martínez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-sm text-gray-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
                Email <span className="text-brand">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="sofia@local.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-sm text-gray-900"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
                Contraseña inicial <span className="text-brand">*</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-sm text-gray-900"
              />
            </div>
          </div>

          {/* Selector de rol */}
          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-2">
              Rol y permisos <span className="text-brand">*</span>
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {roles.map((role) => {
                const isSelected = roleKey === role.key;
                return (
                  <label
                    key={role.key}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-brand bg-brand/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.key}
                      checked={isSelected}
                      onChange={() => setRoleKey(role.key)}
                      className="mt-1 accent-brand"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-900">{role.name}</p>
                      {role.description && (
                        <p className="text-xs text-gray-500 mt-0.5">{role.description}</p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-brand text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:brightness-90 transition-all disabled:opacity-70"
            >
              {isSubmitting ? 'Creando...' : 'Crear cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}