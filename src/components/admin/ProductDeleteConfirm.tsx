import React from 'react';

interface ProductDeleteConfirmProps {
  productName: string;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ProductDeleteConfirm({
  productName,
  error,
  onCancel,
  onConfirm,
}: ProductDeleteConfirmProps) {
  return (
    <>
              <p className="text-gray-600 text-sm mb-3">
                ¿Querés retirar <span className="font-bold">"{productName}"</span> de la carta?
              </p>
              <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100 mb-6">
                Los clientes dejarán de verlo de inmediato, pero tu historial de ventas seguirá intacto. Vas a tener <strong>7 días</strong> para restaurarlo desde la Papelera.
              </p>

              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => onCancel()}
                  className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => onConfirm()}
                  className="bg-[#da292e] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#b92024] transition-colors shadow-sm"
                >
                  Retirar plato
                </button>
              </div>
            </>
  );
}