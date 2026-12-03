import { useState, useEffect } from 'react';
import { Product } from '@/components/admin/ProductTable';
import { productsApi, categoriesApi, imagesApi } from '@/lib/api';
import { formatProduct } from '@/lib/productMapper';
import { ProductFormData } from '@/components/admin/ProductForm';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [archivedProducts, setArchivedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInitialData = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const [activeRaw, allWithDeletedRaw, realCategories] = await Promise.all([
          productsApi.getAll(token, false),
          productsApi.getAll(token, true),
          categoriesApi.getAll(token),
        ]);

        const activeIds = new Set(activeRaw.map((p: any) => p.id));
        const mappedActive = activeRaw.map((p: any) => formatProduct(p, realCategories));
        const mappedArchived = allWithDeletedRaw
          .filter((p: any) => !activeIds.has(p.id) || p.isDeleted || p.is_deleted)
          .map((p: any) => ({ ...formatProduct(p, realCategories), isDeleted: true }));

        setProducts(mappedActive);
        setArchivedProducts(mappedArchived);
        setCategories(realCategories);
      } catch (error) {
        console.error('Error al cargar los datos:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const toggleProductStatus = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const token = localStorage.getItem('resto_token');
    if (!token) return;

    const newIsActive = !product.isActive;
    setProducts(products.map((p) => (p.id === productId ? { ...p, isActive: newIsActive } : p)));

    try {
      const updateData = {
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        basePrice: product.price,
        isAvailable: newIsActive,
        imageUrl: product.image,
        dietaryLabels: product.dietaryLabels || [],
      };

      await productsApi.update(productId, updateData, token);
    } catch (error) {
      console.error('Error al actualizar la visibilidad del plato:', error);
      setProducts(products.map((p) => (p.id === productId ? { ...p, isActive: product.isActive } : p)));
      alert('Hubo un error al guardar el cambio. Intentá de nuevo.');
    }
  };

  const deleteProduct = async (
    productId: string
  ): Promise<{ success: boolean; message: string; isConflict?: boolean }> => {
    const token = localStorage.getItem('resto_token');
    if (!token) return { success: false, message: 'Sesión expirada.' };

    const target = products.find((p) => p.id === productId);
    setIsLoading(true);
    try {
      const res = await productsApi.delete(productId, token);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (target) {
        setArchivedProducts((prev) => [
          { ...target, isDeleted: true, deletedAt: new Date().toISOString() },
          ...prev,
        ]);
      }
      return {
        success: true,
        message:
          res?.message ||
          'El plato ha sido retirado de la carta. Los clientes ya no lo verán, pero todas tus ventas anteriores y reportes seguirán intactos.',
      };
    } catch (error: any) {
      console.error('Error al archivar el plato:', error);
      const rawMsg = error?.message || '';
      const isConflict =
        error?.status === 409 || rawMsg.includes('409') || rawMsg.toLowerCase().includes('cocina');
      return {
        success: false,
        isConflict,
        message: isConflict
          ? 'Este plato no puede retirarse en este momento porque la cocina tiene pedidos pendientes o en preparación que lo incluyen.'
          : rawMsg || 'No se pudo retirar el plato. Intentá de nuevo.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const restoreProduct = async (productId: string): Promise<boolean> => {
    const token = localStorage.getItem('resto_token');
    if (!token) return false;

    const target = archivedProducts.find((p) => p.id === productId);
    setIsLoading(true);
    try {
      const res = await productsApi.restore(productId, token);
      setArchivedProducts((prev) => prev.filter((p) => p.id !== productId));
      const restored = res?.id
        ? formatProduct(res, categories)
        : target
        ? { ...target, isDeleted: false, deletedAt: null }
        : null;
      if (restored) {
        setProducts((prev) => [restored, ...prev]);
      }
      return true;
    } catch (error) {
      console.error('Error al restaurar el plato:', error);
      alert('No se pudo restaurar el plato. Intentá de nuevo.');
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
      alert('Sesión expirada. Por favor, iniciá sesión de nuevo.');
      return false;
    }

    setIsLoading(true);
    try {
      let finalImageUrl = formData.imageUrl;

      if (selectedImageFile) {
        try {
          const presignedData = await imagesApi.getPresignedUrl(
            {
              fileName: selectedImageFile.name,
              contentType: selectedImageFile.type,
              category: 'dishes',
            },
            token
          );

          const uploadUrl = presignedData.uploadUrl;
          const publicUrl = presignedData.publicUrl || presignedData.url;

          await imagesApi.uploadToStorage(uploadUrl, selectedImageFile);
          finalImageUrl = publicUrl;
        } catch (imageError) {
          console.error('Falló la subida de la imagen:', imageError);
          alert('Hubo un error al subir la foto al servidor. El plato no se guardará.');
          return false;
        }
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
        basePrice: parseFloat(formData.price) || 0,
        isAvailable: formData.isAvailable,
        imageUrl: finalImageUrl || '',
        dietaryLabels: formData.dietaryLabels || [],
      };

      if (mode === 'create') {
        const newProduct = await productsApi.create(productData, token);
        const mappedNewProduct = formatProduct(newProduct, categories);
        setProducts((prev) => [mappedNewProduct, ...prev]);
      } else if (mode === 'edit' && productId) {
        const updatedProduct = await productsApi.update(productId, productData, token);
        const mappedUpdatedProduct = formatProduct(updatedProduct, categories);
        setProducts((prev) => prev.map((p) => (p.id === productId ? mappedUpdatedProduct : p)));
      }

      return true;
    } catch (error) {
      console.error('Error al guardar el plato:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    products,
    archivedProducts,
    categories,
    isLoading,
    toggleProductStatus,
    deleteProduct,
    restoreProduct,
    saveProduct,
  };
}