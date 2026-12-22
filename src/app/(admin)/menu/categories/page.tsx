"use client";
import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/modal';
import CategoryList from '@/components/admin/CategoryList';
import { categoriesApi } from '@/lib/api';
import { useFeedback } from '@/components/providers/FeedbackProvider';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const [categoryName, setCategoryName] = useState('');

  const { showFeedback } = useFeedback();

  useEffect(() => {
    const fetchInitialCategories = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) {
        console.error("No hay token de sesión");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const initialCategories = await categoriesApi.getAll(token);
        setCategories(Array.isArray(initialCategories) ? initialCategories : initialCategories.data || []);
      } catch (error) {
        console.error("Error al cargar las categorías:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialCategories();
  }, []);

  const handleSave = async () => {
    const trimmedName = categoryName.trim();
    if (!trimmedName) return;

    const token = localStorage.getItem('resto_token');
    if (!token) return;

    const isCreating = modalMode === 'create';
    setIsLoading(true);

    try {
      if (isCreating) {
        const newCategory = await categoriesApi.create({ name: trimmedName }, token);
        setCategories([...categories, newCategory]);
      } else if (modalMode === 'edit' && selectedCategory) {
        const updatedCategory = await categoriesApi.update(selectedCategory.id, { name: trimmedName }, token);
        setCategories(categories.map((c) => (c.id === selectedCategory.id ? updatedCategory : c)));
      }

      setModalMode(null);
      showFeedback({
        type: 'success',
        title: isCreating ? '¡Categoría creada!' : '¡Categoría actualizada!',
        message: isCreating
          ? `"${trimmedName}" se agregó correctamente a tu carta.`
          : `Los cambios de "${trimmedName}" se guardaron correctamente.`,
      });
    } catch (error) {
      console.error("Error al guardar la categoría:", error);
      showFeedback({
        type: 'error',
        title: isCreating ? 'No se pudo crear la categoría' : 'No se pudo actualizar',
        message: 'Hubo un problema al guardar los cambios. Intentá nuevamente.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;

    const token = localStorage.getItem('resto_token');
    if (!token) return;

    const deletedName = selectedCategory.name;
    setIsLoading(true);

    try {
      await categoriesApi.delete(selectedCategory.id, token);
      setCategories(categories.filter((c) => c.id !== selectedCategory.id));
      setModalMode(null);
      showFeedback({
        type: 'success',
        title: '¡Categoría eliminada!',
        message: `"${deletedName}" se eliminó de tu carta.`,
      });
    } catch (error) {
      console.error("Error al eliminar la categoría:", error);
      showFeedback({
        type: 'error',
        title: 'No se pudo eliminar',
        message: `Hubo un problema al eliminar "${deletedName}". Intentá nuevamente.`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setCategoryName('');
    setSelectedCategory(null);
    setModalMode('create');
  };

  const handleOpenEdit = (category: any) => {
    setCategoryName(category.name);
    setSelectedCategory(category);
    setModalMode('edit');
  };

  return (
    <div className="max-w-4xl py-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Categorías</h1>
          <p className="text-gray-500 mt-1">Organiza el orden de aparición en tu carta digital.</p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-brand text-white px-5 py-2.5 rounded-lg font-bold text-sm tracking-wide hover:brightness-90 transition-all flex items-center gap-2 uppercase shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Agregar Categoría
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center min-h-[350px] text-gray-400">
          <svg className="w-8 h-8 animate-spin text-brand mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="font-medium animate-pulse">Cargando categorías...</p>
        </div>
      ) : (
        <CategoryList
          categories={categories}
          onEdit={handleOpenEdit}
          onDelete={(cat) => {
            setSelectedCategory(cat);
            setModalMode('delete');
          }}
        />
      )}

      {modalMode && (
        <Modal
          isOpen={!!modalMode}
          onClose={() => setModalMode(null)}
          title={modalMode === 'create' ? 'Nueva categoría' : modalMode === 'edit' ? 'Editar categoría' : 'Eliminar categoría'}
        >
          {(modalMode === 'create' || modalMode === 'edit') && (
            <>
              <div className="mb-8">
                <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Nombre de la categoría *
                </label>
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Ej: Hamburguesas"
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-4 focus:ring-brand/10 focus:border-brand transition-all font-medium text-gray-900 placeholder:text-gray-400"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:brightness-90 transition-all"
                >
                  {modalMode === 'edit' ? 'Guardar Cambios' : 'Crear Categoría'}
                </button>
              </div>
            </>
          )}

          {modalMode === 'delete' && selectedCategory && (
            <>
              <p className="text-gray-600 text-sm mb-8">
                ¿Estás seguro de que querés eliminar la categoría <span className="font-bold">"{selectedCategory.name}"</span>? Esta acción no se puede deshacer.
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-[#da292e] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#b92024] transition-colors shadow-sm"
                >
                  Eliminar
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}