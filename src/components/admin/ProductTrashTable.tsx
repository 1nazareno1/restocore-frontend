import ProductTable, { Product } from '@/components/admin/ProductTable';
import React from 'react';

const DEFAULT_DISH_IMAGE = '/DefaultPlato.jpg';

function getDaysRemaining(deletedAt?: string | null): number {
  if (!deletedAt) return 7;
  const elapsedMs = Date.now() - new Date(deletedAt).getTime();
  const elapsedDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  return Math.max(0, 7 - elapsedDays);
}

interface ProductTrashTableProps {
  products: Product[];
  onRestore: (product: Product) => void;
}

export default function ProductTrashTable({ products, onRestore }: ProductTrashTableProps) {
  return (
    // 👇 Acá pegás todo el bloque <div className="bg-white rounded-2xl..."> de la papelera
    // que cortaste de page.tsx.
    //
    // OJO con 2 cambios adentro de ese HTML que pegues:
    // 1. Donde decía "archivedProducts" -> cambialo por "products"
    // 2. Donde decía "onClick={() => handleRestore(product)}" -> cambialo por "onClick={() => onRestore(product)}"
    <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-6 py-4 bg-amber-50/70 border-b border-amber-100 text-xs text-amber-800 font-medium">
            Los platos archivados permanecen en la papelera durante 7 días. Pasado ese plazo se eliminan de forma definitiva, manteniendo intacto tu historial de ventas.
          </div>

          {products.length === 0 ? (
            <div className="px-6 py-16 text-center text-gray-400 font-medium">
              No tenés platos archivados en la papelera.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Plato</th>
                  <th className="px-6 py-4">Precio</th>
                  <th className="px-6 py-4">Retención</th>
                  <th className="px-6 py-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((product) => {
                  const daysLeft = getDaysRemaining(product.deletedAt);
                  return (
                    <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200/50">
                            <img
                              src={product.image || DEFAULT_DISH_IMAGE}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_DISH_IMAGE;
                              }}
                              className="w-full h-full object-cover grayscale opacity-60"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-gray-700">{product.name}</p>
                            <p className="text-xs text-gray-400">{product.categories.join(', ')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-500">
                        ${Number(product.price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                          {daysLeft === 0 ? 'Purga hoy' : `${daysLeft} días restantes`}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => onRestore(product)}
                          className="bg-brand text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider hover:brightness-90 transition-all"
                        >
                          Restaurar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
  );
}