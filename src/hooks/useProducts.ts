import { useState, useEffect } from 'react';
import { Product } from '@/components/admin/ProductTable';
import { productsApi, categoriesApi } from '@/lib/api';
import { formatProduct } from '@/lib/productMapper';
import {  imagesApi } from '@/lib/api';
import { ProductFormData } from '@/components/admin/ProductForm';


export function useProducts() {
  // 1. Mudá acá los 3 useState: products, categories, isLoading
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 2. Mudá acá el useEffect completo que hace fetchInitialData
  // (Ojo: sacá la línea de setFormData que estaba adentro, porque formData se queda en page.tsx)
  useEffect(() => {
    const fetchInitialData = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const [initialProducts, realCategories] = await Promise.all([
          productsApi.getAll(token),
          categoriesApi.getAll(token)
        ]);
        
        const mappedProducts = initialProducts.map((p: any) => formatProduct(p, realCategories));

        setProducts(mappedProducts);
        setCategories(realCategories);

    
      } catch (error) {
        console.error("Error al cargar los datos:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 3. El return: le devolvemos a page.tsx las cosas que necesita usar
  const toggleProductStatus = async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const token = localStorage.getItem('resto_token');
    if (!token) return;

    const newIsActive = !product.isActive;
    setProducts(products.map(p => p.id === productId ? { ...p, isActive: newIsActive } : p));

    try {
      const updateData = {
        name: product.name,
        description: product.description, // Enviamos la descripción para no perderla
        categoryId: product.categoryId, 
        basePrice: product.price,
        isAvailable: newIsActive,
        imageUrl: product.image
      };
      
      await productsApi.update(productId, updateData, token);
    } catch (error) {
      console.error("Error al actualizar la visibilidad del plato:", error);
      setProducts(products.map(p => p.id === productId ? { ...p, isActive: product.isActive } : p));
      alert("Hubo un error al guardar el cambio. Intentá de nuevo.");
    }
  };

  const deleteProduct = async (productId: string) => {
    const token = localStorage.getItem('resto_token');
    if (!token) return false;

    setIsLoading(true);
    try {
      await productsApi.delete(productId, token);
      setProducts(prev => prev.filter(p => p.id !== productId));
      return true; // Le avisamos a la vista que salió bien
    } catch (error) {
      console.error("Error al eliminar el plato:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  const saveProduct = async (
    formData: ProductFormData,
    selectedImageFile: File | null,
    mode: 'create' | 'edit',
    productId?: string
  ) => {
    if (!formData.name.trim()) return false;

    const token = localStorage.getItem('resto_token');
    if (!token) {
      alert("Sesión expirada. Por favor, iniciá sesión de nuevo.");
      return false;
    }

    setIsLoading(true);
    try {
      let finalImageUrl = formData.imageUrl;

      if (selectedImageFile) {
        try {
          const presignedData = await imagesApi.getPresignedUrl({
            fileName: selectedImageFile.name,
            contentType: selectedImageFile.type,
            category: 'dishes'
          }, token);

          const uploadUrl = presignedData.uploadUrl;
          const publicUrl = presignedData.publicUrl || presignedData.url;

          await imagesApi.uploadToStorage(uploadUrl, selectedImageFile);
          finalImageUrl = publicUrl;
        } catch (imageError) {
          console.error("Falló la subida de la imagen:", imageError);
          alert("Hubo un error al subir la foto al servidor. El plato no se guardará.");
          return false;
        }
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
        basePrice: parseFloat(formData.price) || 0,
        isAvailable: formData.isAvailable,
        imageUrl: finalImageUrl || 'https://images.unsplash.com/photo-1544025162-831514bc1113?auto=format&fit=crop&w=150&q=80'
      };

      if (mode === 'create') {
        const newProduct = await productsApi.create(productData, token);
        const mappedNewProduct = formatProduct(newProduct, categories);
        setProducts(prev => [mappedNewProduct, ...prev]);
      } else if (mode === 'edit' && productId) {
        const updatedProduct = await productsApi.update(productId, productData, token);
        const mappedUpdatedProduct = formatProduct(updatedProduct, categories);
        setProducts(prev => prev.map(p => p.id === productId ? mappedUpdatedProduct : p));
      }

      return true;
    } catch (error) {
      console.error("Error al guardar el plato:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  return {
    products,
    categories,
    isLoading,
    toggleProductStatus,
    deleteProduct,
    saveProduct
  };
}