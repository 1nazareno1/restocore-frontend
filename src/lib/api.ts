const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5221/api/v1';

async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Error HTTP: ${response.status}`);
  }
  
  return response.json();
}

// ==========================================
// 1. MENÚ PÚBLICO
// ==========================================
export const publicApi = {
  getMenu: async (tenantSlug: string) => {
    return fetchApi(`/tenants/${tenantSlug}/menu`, { cache: 'no-store' });
  }
};

// ==========================================
// 2. AUTENTICACIÓN
// ==========================================
export interface UserProfileResponse {
  id: string;
  email: string;
  name: string;
  roles?: string[];
  tenantId?: string;
}

export const authApi = {
  login: async (email: string, password: string) => {
    return fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  me: async (token: string): Promise<UserProfileResponse> => {
    return fetchApi('/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` },
      cache: 'no-store'
    });
  }
};

// ==========================================
// 3. CONFIGURACIÓN (SETTINGS)
// ==========================================
export const settingsApi = {
  getProfile: async (token: string) => {
    return fetchApi('/admin/tenant/profile', {
      headers: { 'Authorization': `Bearer ${token}` },
      cache: 'no-store'
    });
  },

  updateGeneral: async (data: { name: string; phone_number: string; address: string }, token: string) => {
    return fetchApi('/admin/tenant/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
      headers: { 'Authorization': `Bearer ${token}` }
    });
  },
};

export interface BrandingConfig {
  primaryColor?: string | null;
  primaryColorRgb?: string | null;
  secondaryColor?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  logoUrl?: string | null;
  coverBannerUrl?: string | null;
  fontFamily?: string | null;
  layoutMode?: string | null;
}

export const brandingApi = {
  get: async (token: string): Promise<BrandingConfig> => {
    return fetchApi('/admin/branding', {
      headers: { 'Authorization': `Bearer ${token}` },
      cache: 'no-store'
    });
  },

  update: async (data: Partial<BrandingConfig>, token: string): Promise<BrandingConfig> => {
    return fetchApi('/admin/branding', {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data),
    });
  }
};

// ==========================================
// 4. CATEGORÍAS (CRUD)
// ==========================================
export const categoriesApi = {
  getAll: async (token: string) => fetchApi('/admin/categories', { headers: { 'Authorization': `Bearer ${token}` } }),
  create: async (data: { name: string }, token: string) => fetchApi('/admin/categories', { method: 'POST', body: JSON.stringify(data), headers: { 'Authorization': `Bearer ${token}` } }),
  update: async (id: string, data: { name: string }, token: string) => fetchApi(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { 'Authorization': `Bearer ${token}` } }),
  delete: async (id: string, token: string) => fetchApi(`/admin/categories/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } })
};

// ==========================================
// 5. PLATOS (MENU ITEMS CRUD)
// ==========================================
type ProductData = { name: string; categoryId: string; basePrice: number; isAvailable: boolean; imageUrl?: string; };

export const productsApi = {
  getAll: async (token: string, includeDeleted = false) =>
    fetchApi(`/admin/items${includeDeleted ? '?includeDeleted=true' : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  create: async (data: ProductData, token: string) =>
    fetchApi('/admin/items', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { Authorization: `Bearer ${token}` },
    }),
  update: async (id: string, data: ProductData, token: string) =>
    fetchApi(`/admin/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { Authorization: `Bearer ${token}` },
    }),
  delete: async (id: string, token: string) =>
    fetchApi(`/admin/items/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),
  restore: async (id: string, token: string) =>
    fetchApi(`/admin/items/${id}/restore`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),
};

// ==========================================
// 6. STORAGE E IMÁGENES
// ==========================================
export const imagesApi = {
  getPresignedUrl: async (data: { fileName: string; contentType: string; category: string }, token: string) => {
    return fetchApi('/admin/images/presigned-url', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Authorization': `Bearer ${token}` }
    });
  },

  uploadToStorage: async (uploadUrl: string, file: File) => {
    console.log("Intentando subir a URL:", uploadUrl);
    
    const response = await fetch(uploadUrl, {
      method: 'PUT', 
      headers: {
        // Obligatorio: coincidir exactamente con el contentType que pediste en getPresignedUrl
        'Content-Type': file.type, 
      },
      body: file
    });

    if (!response.ok) {
      const errorText = await response.text(); 
      console.error("Detalle del rechazo de SeaweedFS:", errorText);
      throw new Error(`Error al subir imagen: ${response.statusText}`);
    }
  }
};

// ==========================================
// 7. ANALÍTICAS / ESTADÍSTICAS
// ==========================================
export interface AnalyticsDashboardResponse {
  tenant_id: string;
  period_from: string;
  period_to: string;
  priority_high_metrics: {
    total_qr_visits: number;
    monthly_qr_visits: number;
    top_viewed_items: {
      item_id: string;
      name: string;
      views_count: number;
    }[];
    top_categories: {
      category_id: string;
      name: string;
      interactions_count: number;
    }[];
    menu_engineering_matrix: {
      stars: string[];
      plowhorses: string[];
      puzzles: string[];
      dogs: string[];
    };
  };
  priority_medium_metrics: {
    peak_hours: {
      hour: number;
      visits_count: number;
    }[];
    device_breakdown: {
      mobile_percentage: number;
      desktop_percentage: number;
    };
  };
}

export const analyticsApi = {
  getDashboard: async (
    token: string,
    params?: { from?: string; to?: string }
  ): Promise<AnalyticsDashboardResponse> => {
    const query = new URLSearchParams();
    if (params?.from) query.append('from', params.from);
    if (params?.to) query.append('to', params.to);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return fetchApi(`/admin/analytics/dashboard${queryString}`, {
      headers: { 'Authorization': `Bearer ${token}` },
      cache: 'no-store'
    });
  }
};

export const rolesApi = {
  getAll: (token: string) =>
    fetchApi('/admin/roles', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateStaffRoles: (
    userId: string,
    body: { roles: string[]; primaryRole: string },
    token: string
  ) =>
    fetchApi(`/admin/staff/${userId}/roles`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }),
};

export const qrApi = {
  getQrImage: async (token: string, format: 'png' | 'svg' = 'png') => {
    const res = await fetch(`${BASE_URL}/admin/qr?format=${format}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Error al obtener el QR (${res.status})`);
    }

    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('image')) {
      const blob = await res.blob();
      return {
        imageUrl: URL.createObjectURL(blob),
        contentType,
      };
    }

    const data = await res.json();
    return {
      imageUrl: data.qrUrl || data.url || data.image || '',
      contentType,
    };
  },
};