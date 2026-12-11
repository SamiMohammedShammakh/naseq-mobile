export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = 'ApiError';
  }
}
export const NETWORK_MESSAGE = 'تعذّر الاتصال بالخادم. تحقّق من الإنترنت وحاول مجددًا.';
