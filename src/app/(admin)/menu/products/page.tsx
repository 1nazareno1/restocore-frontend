"use client";
import React, { useState } from 'react';
import Modal from '@/components/ui/modal'; 
import ProductFilters from '@/components/admin/ProductFilters';
import ProductTable, { Product } from '@/components/admin/ProductTable';
import Pagination from '@/components/admin/Pagination';
import ProductForm, { ProductFormData } from '@/components/admin/ProductForm';
import {useProducts} from '@/hooks/useProducts';
const ITEMS_PER_PAGE = 3;
export default function ProductsPage() {
  const { products, categories, isLoading, toggleProductStatus, deleteProduct, saveProduct } = useProducts();
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name:'',
    description: '', // Incluimos la descripción
    price: '',
    categoryId: '',
    isAvailable: true,
    imageUrl: ''
  }); 
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('TODAS LAS CATEGORÍAS');
  const [currentPage, setCurrentPage] = useState(1);
  const filteredProducts = products?.filter(product => {
    const productName = product?.name || '';
    const matchesSearch = productName.toLowerCase().includes(searchQuery.toLowerCase());
    const productCategories = product?.categories || [];
    const matchesCategory = categoryFilter === 'TODAS LAS CATEGORÍAS' || productCategories.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  }) || [];
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImageFile(file); // Guardamos el archivo físico para enviarlo al Storage
      setImagePreview(URL.createObjectURL(file)); // Solo para previsualizar rápido
    }
  };
  const handleOpenCreate = () => {
    setFormData({ 
      name: '', 
      description: '', 
      price: '', 
      categoryId: categories?.length > 0 ? categories[0].id : '', 
      isAvailable: true, 
      imageUrl: '' 
    });
    setImagePreview(null);
    setSelectedImageFile(null); // Limpiamos el archivo pendiente
    setModalMode('create');
    setSelectedProduct(null);
  };
  const handleOpenEdit = (product: Product) => {
    setFormData({ 
      name: product.name, 
      description: product.description || '', 
      price: product.price.toString(), 
      categoryId: product.categoryId || '', 
      isAvailable: product.isActive,
      imageUrl: product.image
    });
    setImagePreview(product.image);
    setSelectedImageFile(null); // Limpiamos por si había algo seleccionado antes
    setSelectedProduct(product);
    setModalMode('edit');
  };
  const handleSaveProduct = async () => {
  if (modalMode !== 'create' && modalMode !== 'edit') return;
  const success = await saveProduct(formData, selectedImageFile, modalMode, selectedProduct?.id);
  if (success) setModalMode(null);
};
  const handleDeleteProduct = async () => {
  if (!selectedProduct) return;
  const success = await deleteProduct(selectedProduct.id);
  if (success) setModalMode(null);
};
  const filterCategories = ['TODAS LAS CATEGORÍAS', ...categories.map(c => c.name)];
  return (
    <div className="max-w-6xl py-6 font-sans">   
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Gestionar Platos</h1>
          <p className="text-gray-500 mt-1">Administrar los artículos de su menú y disponibilidad.</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="bg-brand text-white px-5 py-2.5 rounded-lg font-bold text-sm tracking-wide hover:bg-[#a8360d] transition-colors shadow-sm flex items-center gap-2 uppercase shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          Agregar Nuevo Plato
        </button>
      </div>
      <ProductFilters 
        searchQuery={searchQuery}
        onSearchChange={(value) => { setSearchQuery(value); setCurrentPage(1); }}
        categoryFilter={categoryFilter}
        onCategoryChange={(value) => { setCategoryFilter(value); setCurrentPage(1); }}
        categories={filterCategories}
      />
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[350px] text-gray-400">
            <svg className="w-8 h-8 animate-spin text-brand mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="font-medium animate-pulse">Cargando platos...</p>
          </div>
        ) : (
          <>
            <ProductTable 
              products={paginatedProducts}
              onToggleStatus={toggleProductStatus}
              onEdit={handleOpenEdit}
              onDelete={(product) => { setSelectedProduct(product); setModalMode('delete'); }}
            />
            <Pagination 
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
      {modalMode && (
        <Modal
          isOpen={!!modalMode}
          onClose={() => setModalMode(null)}
          title={modalMode === 'create' ? 'Nuevo plato' : modalMode === 'edit' ? 'Editar plato' : 'Eliminar plato'}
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
            <>
              <p className="text-gray-600 text-sm mb-8">
                ¿Estás seguro de que querés eliminar <span className="font-bold">"{selectedProduct.name}"</span>?
              </p>
              <div className="flex items-center justify-end gap-3">
                <button onClick={() => setModalMode(null)} className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider transition-colors">Cancelar</button>
                <button 
                  onClick={handleDeleteProduct}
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