import { Product } from '@/components/admin/ProductTable';

export function formatProduct(p: any, categories: any[]): Product {
  const categoryObj = categories.find((c: any) => c.id === p.categoryId);
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? '',
    categoryId: p.categoryId,
    categories: categoryObj ? [categoryObj.name] : [],
    price: p.basePrice ?? p.price ?? 0,
    isActive: p.isAvailable ?? p.isActive ?? false,
    image: p.imageUrl ?? p.image ?? '',
    dietaryLabels: p.dietaryLabels ?? p.dietary_labels ?? [],
    isDeleted: p.isDeleted ?? p.is_deleted ?? false,
    deletedAt: p.deletedAt ?? p.deleted_at ?? null,
  };
}