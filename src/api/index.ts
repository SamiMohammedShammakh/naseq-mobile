import { API_URL, USE_MOCK } from '../config';
import { createHttpApi } from './client';
import { createMockApi, type MockData } from './mock/mockApi';
import type { CatalogApi } from './types';

function makeApi(): CatalogApi {
  if (USE_MOCK) {
    // البيانات والصور المضمّنة (≈0.5MB) لا تُقرأ إلا في الوضع التجريبي
    const data = require('./mock/data.json') as MockData;
    const { MOCK_IMAGES } = require('./mock/images') as { MOCK_IMAGES: Record<string, number> };
    return createMockApi(data, MOCK_IMAGES);
  }
  return createHttpApi(API_URL);
}

export const api: CatalogApi = makeApi();
export * from './types';
export { ApiError } from './errors';
