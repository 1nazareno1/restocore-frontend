"use client";
import React, { useState, useMemo, useEffect } from 'react';
import Modal from '@/components/ui/modal';
import ProductFilters from '@/components/admin/ProductFilters';
import ProductTable, { Product } from '@/components/admin/ProductTable';
import Pagination from '@/components/admin/Pagination';
import ProductForm, { ProductFormData } from '@/components/admin/ProductForm';
import ProductTrashTable from '@/components/admin/ProductTrashTable';
import ProductDeleteConfirm from '@/components/admin/ProductDeleteConfirm';
import { useProducts } from '@/hooks/useProducts';
import { useFeedback } from '@/components/providers/FeedbackProvider';

const ITEMS_PER_PAGE = 3;

const INITIAL_FORM_DATA: ProductFormData = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  isAvailable: true,
  imageUrl: '',
  dietaryLabels: [],
};

const MODAL_TITLES = {
  create: 'Nuevo plato',
  edit: 'Editar plato',
  delete: 'Retirar plato de la carta',
} as const;

export default function ProductsPage() {
  const {
    products,
    archivedProducts,
    categories,
    isLoading,
    toggleProductStatus,
    deleteProduct,
    restoreProduct,
    saveProduct,
  } = useProducts();

  const { showFeedback } = useFeedback();

  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('TODAS LAS CATEGORÍAS');
  const [currentPage, setCurrentPage] = useState(1);

  // Libera la URL temporal del navegador cuando cambia la preview o se desmonta la vista
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return (
      products?.filter((product) => {
        const matchesSearch = (product?.name || '').toLowerCase().includes(query);
        const matchesCategory =
          categoryFilter === 'TODAS LAS CATEGORÍAS' ||
          (product?.categories || []).includes(categoryFilter);
        return matchesSearch && matchesCategory;
      }) || []
    );
  }, [products, searchQuery, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const filterCategories = useMemo(
    () => ['TODAS LAS CATEGORÍAS', ...categories.map((c) => c.name)],
    [categories]
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleOpenCreate = () => {
    setFormData({
      ...INITIAL_FORM_DATA,
      categoryId: categories?.length > 0 ? categories[0].id : '',
    });
    setImagePreview(null);
    setSelectedImageFile(null);
    setSelectedProduct(null);
    setModalMode('create');
  };

  const handleOpenEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      categoryId: product.categoryId || '',
      isAvailable: product.isActive,
      imageUrl: product.image,
      dietaryLabels: product.dietaryLabels || [],
    });
    setImagePreview(product.image);
    setSelectedImageFile(null);
    setSelectedProduct(product);
    setModalMode('edit');
  };

  const handleSaveProduct = async () => {
    if (modalMode !== 'create' && modalMode !== 'edit') return;
    const isCreating = modalMode === 'create';
    const success = await saveProduct(formData, selectedImageFile, modalMode, selectedProduct?.id);

    if (success) {
      setModalMode(null);
      showFeedback({
        type: 'success',
        title: isCreating ? '¡Plato creado!' : '¡Plato actualizado!',
        message: isCreating
          ? `"${formData.name}" ya está disponible en tu carta.`
          : `Los cambios de "${formData.name}" se guardaron correctamente.`,
      });
    } else {
      showFeedback({
        type: 'error',
        title: isCreating ? 'No se pudo crear el plato' : 'No se pudo actualizar',
        message: 'Revisá los datos e intentá nuevamente.',
      });
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    setDeleteError(null);
    const result = await deleteProduct(selectedProduct.id);
    if (result.success) {
      setModalMode(null);
      showFeedback({
        type: 'success',
        title: '¡Plato retirado!',
        message: result.message || `"${selectedProduct.name}" fue movido a la papelera.`,
      });
    } else {
      setDeleteError(result.message);
    }
  };

  const handleRestore = async (product: Product) => {
    const ok = await restoreProduct(product.id);
    if (ok) {
      showFeedback({
        type: 'success',
        title: '¡Plato restaurado!',
        message: `"${product.name}" volvió a estar disponible en tu carta.`,
      });
    } else {
      showFeedback({
        type: 'error',
        title: 'No se pudo restaurar',
        message: `Hubo un problema al restaurar "${product.name}".`,
      });
    }
  };

  return (
    <div className="max-w-6xl py-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Gestionar Platos</h1>
          <p className="text-gray-500 mt-1">Administrar los artículos de su menú y disponibilidad.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-brand text-white px-5 py-2.5 rounded-lg font-bold text-sm tracking-wide hover:brightness-90 transition-all flex items-center gap-2 uppercase shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Agregar Nuevo Plato
        </button>
      </div>

      <div className="flex items-center gap-2 mb-5 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'active'
              ? 'border-brand text-brand'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Platos Activos ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('trash')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'trash'
              ? 'border-brand text-brand'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Papelera ({archivedProducts.length})
        </button>
      </div>

      {activeTab === 'active' ? (
        <>
          <ProductFilters
            searchQuery={searchQuery}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
            categoryFilter={categoryFilter}
            onCategoryChange={(value) => {
              setCategoryFilter(value);
              setCurrentPage(1);
            }}
            categories={filterCategories}
          />

          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[350px] text-gray-400">
                <svg className="w-8 h-8 animate-spin text-brand mb-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <p className="font-medium animate-pulse">Cargando platos...</p>
              </div>
            ) : (
              <>
                <ProductTable
                  products={paginatedProducts}
                  onToggleStatus={toggleProductStatus}
                  onEdit={handleOpenEdit}
                  onDelete={(product) => {
                    setSelectedProduct(product);
                    setDeleteError(null);
                    setModalMode('delete');
                  }}
                />
                <Pagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredProducts.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>
        </>
      ) : (
        <ProductTrashTable products={archivedProducts} onRestore={handleRestore} />
      )}

      {modalMode && (
        <Modal
          isOpen={!!modalMode}
          onClose={() => setModalMode(null)}
          title={MODAL_TITLES[modalMode]}
        >
          {(modalMode === 'create' || modalMode === 'edit') && (
            <ProductForm
              formData={formData}
              onChangeForm={setFormData}
              categories={categories}
              imagePreview={imagePreview}
              isEditMode={modalMode === 'edit'}
              onImageChange={handleImageChange}
              onCancel={() => setModalMode(null)}
              onSubmit={handleSaveProduct}
            />
          )}
          {modalMode === 'delete' && selectedProduct && (
            <ProductDeleteConfirm
              productName={selectedProduct.name}
              error={deleteError}
              onCancel={() => setModalMode(null)}
              onConfirm={handleDeleteProduct}
            />
          )}
        </Modal>
      )}
    </div>
  );
}