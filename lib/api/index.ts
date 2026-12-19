/**
 * API Services Central Export
 * Tüm API servislerini tek noktadan export eder
 */

// Types
export * from './types';

// API Client
export { api, ApiError } from './client';

// Services
export { categoryService } from './category.service';
export { brandService } from './brand.service';
export { supplierService} from './supplier.service';
export { dealerClassService } from './dealerClass.service';
export { productService } from './product.service';
export { uploadService } from './upload.service';
export { currencyService } from './currency.service';
export type { Currency } from './currency.service';
export { sliderService } from './slider.service';
export { sliderSettingsService } from './slider-settings.service';
export { specificationService } from './specification.service';
export { supplierLogService } from './supplier-log.service';
export { desiService } from './desi.service';
export { priceTierService } from './price-tier.service';
export { aiService } from './ai.service';
export { supplierProductService } from './supplier-product.service';
export { syncApiService, parsXmlService } from './sync.service';
export type { SyncStatusResponse, SyncProgress, SyncTriggerMode, ParsXmlMeta } from './sync.service';
export { workerLogsService } from './worker-logs.service';
export type { WorkerLogFile, WorkerLogContent } from './worker-logs.service';
export { tokenRefreshService } from './token-refresh.service';
export { xmlService } from './xml.service';
export type { XmlLog, XmlLogsResponse } from './xml.service';

// API Modules
export * as productsApi from './products';
export * as brandsApi from './brands';
export * as suppliersApi from './suppliers';
export * as categoriesApi from './categories';
export * as dealerClassesApi from './dealer-classes';
export * as variantOptionsApi from './variant-options';
export * as productVariantsApi from './product-variants';

// Auth (auth.ts'den)
export { authAPI, tokenManager, userManager, ApiError as AuthApiError } from '../auth';
