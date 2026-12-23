import { api } from './client'

type MetaResponse = { title: string; description: string }
type DescriptionResponse = { description: string }

async function generate<T>(type: string, params: Record<string, any>): Promise<T> {
  const res = await api.post<{ success: boolean; data: T; error?: string }>(
    '/api/ai/generate',
    { type, params }
  )
  if (!res.success) {
    throw new Error(res.error || 'AI içerik üretilirken bir hata oluştu')
  }
  return res.data
}

export const aiService = {
  generateCategoryMeta: (categoryName: string): Promise<MetaResponse> =>
    generate('category-meta', { categoryName }),

  generateBrandMeta: (brandName: string): Promise<MetaResponse> =>
    generate('brand-meta', { brandName }),

  generateProductMeta: (productName: string, categoryName: string): Promise<MetaResponse> =>
    generate('product-meta', { productName, categoryName }),

  generateProductDescription: (
    productName: string,
    attributes: { name: string; value: string }[],
    minWords?: number,
    maxWords?: number
  ): Promise<DescriptionResponse> =>
    generate('product-description', { productName, attributes, minWords, maxWords }),
}
