import type {
  AdminCustomer,
  ApiItems,
  AttributeValue,
  BlogPost,
  BlogCategory,
  Category,
  Certificate,
  CmsPage,
  CmsPageTemplate,
  DashboardStats,
  FaqItem,
  IntegrationErrorLog,
  MediaAsset,
  Order,
  Product,
  ProductAttribute,
  ProductGroup,
  ProductGroupDetails,
  ProductGroupMember,
  ProductOzonSkus,
  PromoCode,
  Review,
  Settings,
  Bitrix24IntegrationSettings,
} from '../types';
import { request, requestItems } from './client';

export const dashboardApi = {
  get: () => request<DashboardStats>('/admin/api/dashboard'),
};

export const certificatesApi = {
  list: () => requestItems<Certificate>('/admin/api/certificates'),
  create: (payload: Record<string, unknown>) => request('/admin/api/certificates', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/certificates/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/certificates/${id}`, { method: 'DELETE' }),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);

    return request<MediaAsset>('/admin/api/certificates/upload', {
      method: 'POST',
      body: form,
    });
  },
};

export const faqApi = {
  list: () => requestItems<FaqItem>('/admin/api/faq-items'),
  create: (payload: Record<string, unknown>) => request('/admin/api/faq-items', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/faq-items/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/faq-items/${id}`, { method: 'DELETE' }),
};

export const settingsApi = {
  get: () => request<Settings>('/admin/api/settings'),
  update: (payload: Partial<Settings>) => request<Partial<Settings>>('/admin/api/settings', {
    method: 'PATCH',
    body: payload as Record<string, unknown>,
  }),
  changePassword: (payload: { current_password: string; new_password: string; confirm_password: string }) =>
    request('/admin/api/settings/password', {
      method: 'PATCH',
      body: payload,
    }),
};

export const bitrix24Api = {
  get: () => request<Bitrix24IntegrationSettings>('/admin/api/integrations/bitrix24'),
  update: (payload: { enabled: boolean; webhook_url?: string }) =>
    request<Bitrix24IntegrationSettings>('/admin/api/integrations/bitrix24', {
      method: 'PATCH',
      body: payload,
    }),
  test: () => request<{ ok: boolean }>('/admin/api/integrations/bitrix24/test', { method: 'POST' }),
};

export const integrationErrorsApi = {
  list: () => requestItems<IntegrationErrorLog>('/admin/api/integration-errors'),
  markRead: (id: number) => request(`/admin/api/integration-errors/${id}/read`, { method: 'PATCH', body: {} }),
  markAllRead: () => request('/admin/api/integration-errors/read-all', { method: 'PATCH', body: {} }),
};

export const productsApi = {
  ozonSkus: (id: number) => request<ProductOzonSkus>(`/admin/api/products/${id}/ozon-skus`),
  async list(search = '', includeArchived = false) {
    const path = `/admin/api/products?includeInactive=true&perPage=100${includeArchived ? '&includeArchived=true' : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
    const first = await requestItems<Product>(path);
    const pages = Math.ceil(first.count / 100);
    const remaining = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      requestItems<Product>(`${path}&page=${index + 2}`),
    ));
    return { count: first.count, items: [first, ...remaining].flatMap(({ items }) => items) };
  },
  setAvailability: (id: number, availability: 'in_stock' | 'out_of_stock') =>
    request<{ availability: string }>(`/admin/api/products/${id}/availability`, { method: 'PATCH', body: { availability } }),
  create: (payload: Record<string, unknown>) => request('/v1/products/create', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/v1/products/update/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/v1/products/delete/${id}`, { method: 'DELETE' }),
};

export const categoriesApi = {
  list: () => requestItems<Category>('/v1/product-categories?perPage=100'),
  create: (payload: Record<string, unknown>) => request('/v1/product-categories/create', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/v1/product-categories/update/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/v1/product-categories/delete/${id}`, { method: 'DELETE' }),
};

export const attributesApi = {
  list: () => requestItems<ProductAttribute>('/admin/api/attributes'),
  create: (payload: Record<string, unknown>) => request('/admin/api/attributes', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/attributes/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/attributes/${id}`, { method: 'DELETE' }),
  createValue: (attributeId: number, payload: Record<string, unknown>) =>
    request<AttributeValue>(`/admin/api/attributes/${attributeId}/values`, { method: 'POST', body: payload }),
  updateValue: (id: number, payload: Record<string, unknown>) =>
    request<AttributeValue>(`/admin/api/attribute-values/${id}`, { method: 'PATCH', body: payload }),
  deleteValue: (id: number) => request(`/admin/api/attribute-values/${id}`, { method: 'DELETE' }),
};

export const productGroupsApi = {
  list: () => requestItems<ProductGroup>('/admin/api/product-groups'),
  details: (id: number) => request<ProductGroupDetails>(`/admin/api/product-groups/${id}`),
  searchProducts: (search: string) => requestItems<ProductGroupMember>(`/admin/api/product-groups/products?search=${encodeURIComponent(search)}`),
  create: (payload: Record<string, unknown>) => request('/admin/api/product-groups', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/product-groups/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/product-groups/${id}`, { method: 'DELETE' }),
};

export const promoCodesApi = {
  list: () => requestItems<PromoCode>('/admin/api/promo-codes'),
  create: (payload: Record<string, unknown>) => request('/admin/api/promo-codes', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/promo-codes/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/promo-codes/${id}`, { method: 'DELETE' }),
};

export const pagesApi = {
  list: () => requestItems<CmsPage>('/admin/api/pages'),
  templates: () => request<CmsPageTemplate[]>('/admin/api/page-templates'),
  create: (payload: Record<string, unknown>) => request('/admin/api/pages', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/pages/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/pages/${id}`, { method: 'DELETE' }),
};

export const blogApi = {
  list: () => requestItems<BlogPost>('/v1/blog?onlyPublished=false&perPage=100'),
  create: (payload: Record<string, unknown>) => request('/v1/blog/create', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/v1/blog/update/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/v1/blog/delete/${id}`, { method: 'DELETE' }),
};

export const reviewsApi = {
  list: () => requestItems<Review>('/v1/reviews?onlyApproved=false'),
  create: (payload: Record<string, unknown>) => request('/v1/reviews/create', { method: 'POST', body: payload }),
  update: (id: string, payload: Record<string, unknown>) => request(`/v1/reviews/update/${id}`, { method: 'PATCH', body: payload }),
  approve: (id: string) => request(`/admin/api/reviews/${id}/approve`, { method: 'PATCH', body: {} }),
  delete: (id: string) => request(`/v1/reviews/delete/${id}`, { method: 'DELETE' }),
};

export const ordersApi = {
  list: () => requestItems<Order>('/v1/orders?perPage=100'),
  update: (id: string, payload: Record<string, unknown>) => request(`/admin/api/orders/${id}`, { method: 'PATCH', body: payload }),
  updateStatus: (id: string, status: string) => request(`/admin/api/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  updatePaymentStatus: (id: string, payment_status: string) =>
    request(`/admin/api/orders/${id}/payment-status`, { method: 'PATCH', body: { payment_status } }),
};

export const usersApi = {
  list: () => requestItems<AdminCustomer>('/admin/api/users?perPage=100'),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/users/${id}`, { method: 'PATCH', body: payload }),
};

export type ResourceResult<T> = ApiItems<T>;

export const blogCategoriesApi = {
  list: () => requestItems<BlogCategory>('/admin/api/blog-categories'),
  create: (payload: Record<string, unknown>) => request('/admin/api/blog-categories', { method: 'POST', body: payload }),
  update: (id: number, payload: Record<string, unknown>) => request(`/admin/api/blog-categories/${id}`, { method: 'PATCH', body: payload }),
  delete: (id: number) => request(`/admin/api/blog-categories/${id}`, { method: 'DELETE' }),
};
